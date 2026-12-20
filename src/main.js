import {menu3DLayer} from './menus/Menu3DLayer.js';
import { hasBlockingGlobalOverlay } from './ui/shared/globalOverlayInput.js';
import { FullscreenPrompt } from './ui/FullscreenPrompt.js';
import Game from './game/Game.js';
import { FrameTiming, getActiveRaceEditor } from './game/FrameTiming.js';
import { serviceRacePerformanceWork } from './racing/RacePerformanceUpload.js';
import { addDOMListener, createDisposer } from './input/disposables.js';
import { isLatestChangesOverlayOpen } from './ui/latestChanges.js';
import { getBrowserViewportSize, getCanvasViewportLayout, shouldShowMobileFullscreenButton } from './ui/shared/canvasViewportLayout.js';
import { EDITOR_LAYOUT_MODES } from './ui/shared/editorMenuSpec.js';
import { shouldSuppressEditorContextMenu } from './ui/shared/editorMenuLayout.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const hint = document.querySelector('.hint');

const game = new Game(canvas, ctx);
window.__game = game;
window.__gameReady = true;
let isMobile = false;
let fullscreenPending = false;
let fullscreenPromptShown = Boolean(window.__rtgBoot?.fullscreenPromptShown);
const fullscreenPrompt = window.__rtgBoot?.fullscreenPrompt || new FullscreenPrompt(requestFullscreen);
const hideFullscreenControlsForTesting = new URLSearchParams(window.location.search).has('hideFullscreenForTesting');
const DEFAULT_CANVAS_WIDTH = canvas.width;
const DEFAULT_CANVAS_HEIGHT = canvas.height;

const CANVAS_EDITOR_IDS_BY_STATE = {
  editor: 'level',
  'pixel-editor': 'pixel',
  'midi-editor': 'midi',
  'sfx-editor': 'sfx',
  'actor-editor': 'actor',
  'cutscene-editor': 'cutscene',
  'race-editor': 'race',
  'tire-editor': 'tire',
  'model-editor': 'model3d',
  'character-studio': 'character',
  'car-editor': 'car'
};

const listenerDisposer = createDisposer();

function detectMobile() {
  const uaMobile = navigator.userAgentData?.mobile;
  if (typeof uaMobile === 'boolean') {
    return uaMobile;
  }
  const ua = navigator.userAgent || '';
  const uaHint = /Mobi|Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const noHover = window.matchMedia('(hover: none)').matches;
  const smallScreen = window.matchMedia('(max-width: 900px)').matches;
  return uaHint || (coarsePointer && noHover && smallScreen);
}

function requestFullscreen() {
  if (document.fullscreenElement) return;
  const root = document.documentElement;
  if (!root.requestFullscreen) return;
  if (root.requestFullscreen) {
    root.requestFullscreen().catch(() => {
      fullscreenPending = false;
      updateFullscreenPrompt();
    });
  }
  fullscreenPending = true;
  updateFullscreenPrompt();
}

function updateFullscreenPrompt() {
  const showControls = shouldShowMobileFullscreenButton({
    isMobile,
    hiddenForTesting: hideFullscreenControlsForTesting,
    isFullscreen: Boolean(document.fullscreenElement),
    fullscreenPending,
    gameState: game?.state,
    titleScreen: game?.title?.screen
  });
  if (showControls && !fullscreenPromptShown && document.documentElement.requestFullscreen) {
    fullscreenPromptShown = true;
    fullscreenPrompt.show();
  }
}

function getCanvasPosition(event) {
  const rect = canvas.getBoundingClientRect();
  const logicalWidth = game?.viewport?.width || canvas.width;
  const logicalHeight = game?.viewport?.height || canvas.height;
  const scaleX = logicalWidth / rect.width;
  const scaleY = logicalHeight / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY
  };
}

function resize() {
  isMobile = detectMobile();
  const { width: viewportWidth, height: viewportHeight } = getBrowserViewportSize(window, {
    defaultWidth: DEFAULT_CANVAS_WIDTH,
    defaultHeight: DEFAULT_CANVAS_HEIGHT
  });
  const layout = getCanvasViewportLayout({
    isMobile,
    viewportWidth,
    viewportHeight,
    defaultCanvasWidth: DEFAULT_CANVAS_WIDTH,
    defaultCanvasHeight: DEFAULT_CANVAS_HEIGHT,
    devicePixelRatio: window.devicePixelRatio || 1
  });
  if (canvas.width !== layout.targetCanvasWidth || canvas.height !== layout.targetCanvasHeight) {
    canvas.width = layout.targetCanvasWidth;
    canvas.height = layout.targetCanvasHeight;
  }
  canvas.style.width = `${layout.styleWidth}px`;
  canvas.style.height = `${layout.styleHeight}px`;
  canvas.style.transform = `scale(${layout.scale})`;
  if (game.setViewport) {
    document.body.classList.toggle('mobile', isMobile);
    document.body.classList.toggle('mobile-portrait', layout.isPortrait);
    document.body.classList.toggle('mobile-landscape', layout.isLandscape);
    if (hint) {
      hint.textContent = isMobile ? 'Tap to continue' : 'Press SPACE for dialog / confirm';
    }
    game.setViewport({
      width: layout.viewportWidth,
      height: layout.viewportHeight,
      scale: layout.scale,
      dpr: layout.dpr,
      isMobile
    });
  }
  updateFullscreenPrompt();
}

function syncViewportSoon() {
  fullscreenPending = false;
  updateFullscreenPrompt();
  resize();
  requestAnimationFrame(() => {
    updateFullscreenPrompt();
    resize();
  });
  window.setTimeout(() => {
    updateFullscreenPrompt();
    resize();
  }, 250);
}

function getTouchGesture(touches) {
  const [first, second] = touches;
  const firstPos = getCanvasPosition(first);
  const secondPos = getCanvasPosition(second);
  const centerX = (firstPos.x + secondPos.x) / 2;
  const centerY = (firstPos.y + secondPos.y) / 2;
  const dx = firstPos.x - secondPos.x;
  const dy = firstPos.y - secondPos.y;
  return {
    x: centerX,
    y: centerY,
    distance: Math.hypot(dx, dy)
  };
}

let gestureActive = false;
const activeTouches = new Map();
let lastTouchInteractionAt = 0;
let suppressNextCanvasClick = false;
fullscreenPrompt.onClose = () => { suppressNextCanvasClick = true; };
const GHOST_MOUSE_BLOCK_MS = 800;

function shouldIgnoreMouseFromRecentTouch() {
  return (Date.now() - lastTouchInteractionAt) < GHOST_MOUSE_BLOCK_MS;
}

function isGlobalOverlayOpen() {
  const root = document.getElementById('global-overlay-root');
  return Boolean(fullscreenPrompt.blocksInput || hasBlockingGlobalOverlay(root) || isLatestChangesOverlayOpen());
}

function resetTouchSession(reason = 'unknown') {
  if (gestureActive && game.handleGestureEnd) {
    game.handleGestureEnd();
  }
  gestureActive = false;
  activeTouches.forEach((position, id) => {
    if (position && game.handlePointerUp) {
      game.handlePointerUp({ ...position, button: 0, id, reason });
    }
  });
  activeTouches.clear();
}

function bindInputListeners() {
  listenerDisposer.add(addDOMListener(window, 'resize', resize));
  listenerDisposer.add(addDOMListener(window, 'load', syncViewportSoon));
  listenerDisposer.add(addDOMListener(window, 'pageshow', syncViewportSoon));
  listenerDisposer.add(addDOMListener(window, 'orientationchange', syncViewportSoon));
  if (window.visualViewport) {
    listenerDisposer.add(addDOMListener(window.visualViewport, 'resize', syncViewportSoon));
    listenerDisposer.add(addDOMListener(window.visualViewport, 'scroll', syncViewportSoon));
  }
  listenerDisposer.add(addDOMListener(window, 'chainsaw-download-start', () => {
    fullscreenPending = false;
    resetTouchSession('download-start');
    syncViewportSoon();
  }));
  listenerDisposer.add(addDOMListener(window, 'chainsaw-download-complete', syncViewportSoon));
  listenerDisposer.add(addDOMListener(document, 'visibilitychange', syncViewportSoon));
  listenerDisposer.add(addDOMListener(document, 'fullscreenchange', () => {
    fullscreenPending = false;
    syncViewportSoon();
  }));

  listenerDisposer.add(addDOMListener(canvas, 'click', (event) => {
    if (shouldIgnoreMouseFromRecentTouch()) return;
    if (isGlobalOverlayOpen()) {
      event.preventDefault();
      return;
    }
    if (suppressNextCanvasClick) {
      suppressNextCanvasClick = false;
      event.preventDefault();
      return;
    }
    const { x, y } = getCanvasPosition(event);
    game.handleClick?.(x, y);
  }));

  listenerDisposer.add(addDOMListener(canvas, 'mousedown', (event) => {
    if (shouldIgnoreMouseFromRecentTouch()) return;
    if (isGlobalOverlayOpen()) {
      event.preventDefault();
      return;
    }
    const { x, y } = getCanvasPosition(event);
    const stateBefore = game.state;
    const titleScreenBefore = game.title?.screen;
    const overlayOpenBefore = isGlobalOverlayOpen();
    game.handlePointerDown?.({ x, y, button: event.button, buttons: event.buttons });
    suppressNextCanvasClick = (
      game.state !== stateBefore
      || game.title?.screen !== titleScreenBefore
      || isGlobalOverlayOpen() !== overlayOpenBefore
    );
  }));

  listenerDisposer.add(addDOMListener(canvas, 'mousemove', (event) => {
    if (shouldIgnoreMouseFromRecentTouch()) return;
    if (isGlobalOverlayOpen()) return;
    const { x, y } = getCanvasPosition(event);
    game.handlePointerMove?.({ x, y, buttons: event.buttons });
  }));

  listenerDisposer.add(addDOMListener(window, 'mouseup', (event) => {
    if (shouldIgnoreMouseFromRecentTouch()) return;
    if (isGlobalOverlayOpen()) return;
    const { x, y } = getCanvasPosition(event);
    game.handlePointerUp?.({ x, y, button: event.button });
  }));

  listenerDisposer.add(addDOMListener(canvas, 'wheel', (event) => {
    event.preventDefault();
    if (isGlobalOverlayOpen()) return;
    const { x, y } = getCanvasPosition(event);
    game.handleWheel?.({
      x,
      y,
      deltaX: event.deltaX,
      deltaY: event.deltaY,
      ctrlKey: event.ctrlKey,
      metaKey: event.metaKey,
      shiftKey: event.shiftKey
    });
  }, { passive: false }));

  listenerDisposer.add(addDOMListener(canvas, 'touchstart', (event) => {
    lastTouchInteractionAt = Date.now();
    if (isGlobalOverlayOpen()) {
      event.preventDefault();
      return;
    }
    const gesturesAllowed = !(game.state === 'midi-editor' && game.midiComposer?.recordModeActive);
    const shouldStartGesture = () => {
      if (!game.handleGestureStart) return false;
      if (typeof game.shouldHandleGestureStart !== 'function') return true;
      const touches = Array.from(event.touches).map((touch) => ({
        id: touch.identifier,
        ...getCanvasPosition(touch)
      }));
      return game.shouldHandleGestureStart({ touches });
    };
    if (['editor', 'pixel-editor', 'midi-editor'].includes(game.state)
      && event.touches.length >= 2
      && gesturesAllowed
      && shouldStartGesture()) {
      event.preventDefault();
      const gesture = getTouchGesture(event.touches);
      gestureActive = true;
      game.handleGestureStart?.(gesture);
      return;
    }
    event.preventDefault();
    Array.from(event.changedTouches).forEach((touch) => {
      const position = getCanvasPosition(touch);
      activeTouches.set(touch.identifier, position);
      game.handlePointerDown?.({
        ...position,
        button: 0,
        buttons: 1,
        id: touch.identifier,
        touchCount: event.touches.length
      });
    });
  }, { passive: false }));

  listenerDisposer.add(addDOMListener(canvas, 'touchmove', (event) => {
    lastTouchInteractionAt = Date.now();
    if (isGlobalOverlayOpen()) {
      event.preventDefault();
      return;
    }
    if (game.state === 'midi-editor' && game.midiComposer?.recordModeActive) {
      gestureActive = false;
    }
    if (gestureActive && event.touches.length >= 2) {
      event.preventDefault();
      const gesture = getTouchGesture(event.touches);
      game.handleGestureMove?.(gesture);
      return;
    }
    event.preventDefault();
    Array.from(event.changedTouches).forEach((touch) => {
      const position = getCanvasPosition(touch);
      activeTouches.set(touch.identifier, position);
      game.handlePointerMove?.({ ...position, buttons: 1, id: touch.identifier, touchCount: event.touches.length });
    });
  }, { passive: false }));

  const endGesture = () => {
    if (!gestureActive) return;
    gestureActive = false;
    game.handleGestureEnd?.();
  };

  listenerDisposer.add(addDOMListener(canvas, 'touchend', (event) => {
    lastTouchInteractionAt = Date.now();
    if (isGlobalOverlayOpen()) {
      event.preventDefault();
      return;
    }
    if (gestureActive && event.touches.length < 2) {
      endGesture();
    }
    Array.from(event.changedTouches).forEach((touch) => {
      const position = activeTouches.get(touch.identifier) || getCanvasPosition(touch);
      if (position && game.handlePointerUp) {
        game.handlePointerUp({ ...position, button: 0, id: touch.identifier, touchCount: event.touches.length });
      }
      activeTouches.delete(touch.identifier);
    });
  }));

  listenerDisposer.add(addDOMListener(canvas, 'touchcancel', (event) => {
    lastTouchInteractionAt = Date.now();
    if (isGlobalOverlayOpen()) {
      event.preventDefault();
      return;
    }
    endGesture();
    Array.from(event.changedTouches).forEach((touch) => {
      const position = activeTouches.get(touch.identifier) || getCanvasPosition(touch);
      if (position && game.handlePointerUp) {
        game.handlePointerUp({ ...position, button: 0, id: touch.identifier, touchCount: event.touches.length });
      }
      activeTouches.delete(touch.identifier);
    });
  }));

  listenerDisposer.add(addDOMListener(canvas, 'contextmenu', (event) => {
    const editorId = CANVAS_EDITOR_IDS_BY_STATE[game?.state] || 'level';
    const mode = isMobile ? EDITOR_LAYOUT_MODES.LANDSCAPE_TOUCH : EDITOR_LAYOUT_MODES.DESKTOP;
    if (shouldSuppressEditorContextMenu({ editorId, mode, pointerType: 'mouse' })) {
      event.preventDefault();
    }
  }));


}

bindInputListeners();
syncViewportSoon();

const frameTiming = game.frameTiming = new FrameTiming(performance.now());
listenerDisposer.add(addDOMListener(document, 'visibilitychange', () => frameTiming.invalidateRaceElapsed()));
let lastState = game.state;
let lastTitleScreen = game.title?.screen;
function loop(now) {
  const titleScreen = game.title?.screen;
  if (game.state !== lastState) {
    resetTouchSession(`state:${lastState}->${game.state}`);
    lastState = game.state;
    updateFullscreenPrompt();
  }
  if (titleScreen !== lastTitleScreen) {
    lastTitleScreen = titleScreen;
    updateFullscreenPrompt();
  }
  const raceEditor = getActiveRaceEditor(game);
  // Wait until the authored loading screen is visible, then reuse the same
  // gesture-driven dialog and input barrier as the initial fullscreen offer.
  fullscreenPrompt.showForLoading(raceEditor?.raceLoadingPresentation?.ready
    ? raceEditor.raceLoadingEntry : null, {
    fullscreen: Boolean(document.fullscreenElement),
    supported: Boolean(document.documentElement.requestFullscreen),
    hidden: hideFullscreenControlsForTesting
  });
  const raceSession = raceEditor?.playtestSession;
  const raceActive = raceSession?.running
    && !raceSession.preparing && !raceSession.startupFramePending
    && !raceSession.finishing && !raceSession.raceResults
    && !raceSession.incrementalRoadReset
    && !(raceSession.raceMusicPending && Number(raceSession.countdownRemainingMs || 0) > 1000)
    && !raceSession.raceIntro?.active && !raceEditor.raceInput?.paused;
  frameTiming.sample(now, raceSession, raceActive, document.hidden, fullscreenPrompt.blocksInput);
  const dt = frameTiming.updateSeconds;
  if (fullscreenPrompt.blocksInput) {
    game.input.updateGamepad();
    fullscreenPrompt.update(game.input);
    game.input.flush();
  } else {
    frameTiming.inUpdate = true;
    try { game.update(dt); } finally { frameTiming.inUpdate = false; }
  }
  menu3DLayer.beginFrame();
  try { game.draw(); } finally { menu3DLayer.endFrame(); }
  window.__rtgBoot?.ready(game);
  serviceRacePerformanceWork(game.raceEditor);
  serviceRacePerformanceWork(game.carEditor);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
