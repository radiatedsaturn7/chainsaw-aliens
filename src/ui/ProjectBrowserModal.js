import {paintCarThumbnail} from './shared/carPreviewThumbnails.js';
import {importMusicAsset,isAudioMusic} from '../audio/MusicAsset.js';
import {
  PROJECT_FOLDERS,
  deleteProjectFile,
  duplicateProjectFile,
  ensureProjectFileIndex,
  deleteProjectFileVersion,
  projectFileExists,
  hydrateProjectFilePayload,
  listProjectFiles,
  listProjectFileVersions,
  loadProjectFile,
  renameProjectFile,
  restoreProjectFileVersion,
  sanitizeProjectFileName
} from './projectFiles.js';
import { listBuiltInActorBrowserEntries } from '../content/builtinActorOverrides.js';
import { hydrateServerStorage, isProjectStorageReadOnly } from './serverStorage.js';
import { fileTypeBadge } from './uiSuite.js';
import { buildArtPreviewPixels, getArtDocumentFrames } from './shared/artDocumentPixels.js';

const FOLDER_LABELS = { spaceships: 'Spaceships', 'shooter-levels': 'Rail Shooter Levels', items: 'Items', levels: 'Levels', art: 'Art', music: 'Music', actors: 'Actors', sfx: 'SFX', cutscenes: 'Cutscenes', races: 'Races', cars: 'Cars', tires: 'Tires', models: '3D Models', menus: 'Menus', doodads: 'Doodads', fonts: 'Fonts' };
const DEFAULT_FOLDERS = ['levels', 'art', 'music', 'actors', 'sfx', 'cutscenes', 'races', 'cars', 'tires', 'models', 'menus', 'doodads', 'items', 'spaceships', 'shooter-levels', 'fonts'];
const PROJECT_BROWSER_SORTS = {
  modified: { label: 'Modified', direction: 'desc' },
  name: { label: 'Name', direction: 'asc' }
};
const PROJECT_BROWSER_PREVIEW_CONCURRENCY = 2;
const PROJECT_BROWSER_PREVIEW_DELAY_MS = 40;
let activePreviewTrackId = null;

function formatDate(ts) {
  if (!ts) return '—';
  return new Date(ts).toLocaleString();
}

function formatSize(chars = 0) {
  if (!Number.isFinite(chars) || chars <= 0) return '—';
  if (chars < 1024) return `${chars} chars`;
  return `${(chars / 1024).toFixed(1)} KB`;
}

function makeButton(label, className, onClick) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = className;
  btn.textContent = label;
  btn.addEventListener('click', onClick);
  return btn;
}

function makeIconButton(icon, title, className, onClick) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = className;
  btn.title = title;
  btn.setAttribute('aria-label', title);
  btn.textContent = icon;
  btn.addEventListener('click', onClick);
  return btn;
}

function getOverlayRoot() {
  let root = document.getElementById('global-overlay-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'global-overlay-root';
    Object.assign(root.style, {
      position: 'fixed',
      inset: '0',
      zIndex: '2147483647',
      pointerEvents: 'none'
    });
    document.body.appendChild(root);
  }
  root.style.pointerEvents = 'none';
  return root;
}

function isAllowedFile(folder, name) {
  const value = String(name || '').toLowerCase();
  if (!value) return false;
  if (folder === 'levels') return value.endsWith('.json') || !value.includes('.');
  if (folder === 'music') return value.endsWith('.json') || value.endsWith('.mid') || value.endsWith('.midi') || value.endsWith('.mp3') || !value.includes('.');
  if (folder === 'actors') return value.endsWith('.json') || !value.includes('.');
  if (folder === 'sfx') return value.endsWith('.json') || value.endsWith('.wav') || !value.includes('.');
  if (folder === 'cutscenes') return value.endsWith('.json') || !value.includes('.');
  return true;
}

function readAvailableFolders(fixedFolder) {
  if (fixedFolder && DEFAULT_FOLDERS.includes(fixedFolder)) return [fixedFolder];
  return [...DEFAULT_FOLDERS];
}

function listEntries(folder) {
  if (!PROJECT_FOLDERS.includes(folder)) return [];
  const entries = listProjectFiles(folder,{allowSyncFetch:folder!=='cars'}).filter((entry) => isAllowedFile(folder, entry.name));
  if (folder !== 'actors') return entries;
  const builtIns = listBuiltInActorBrowserEntries();
  const seen = new Set(builtIns.map((entry) => entry.name.toLowerCase()));
  return [
    ...builtIns,
    ...entries.filter((entry) => !seen.has(String(entry.name || '').toLowerCase()))
  ];
}

export function sortProjectBrowserEntries(entries = [], sortBy = 'modified') {
  const mode = PROJECT_BROWSER_SORTS[sortBy] ? sortBy : 'modified';
  return [...entries].sort((a, b) => {
    const nameCompare = String(a?.name || '').localeCompare(String(b?.name || ''), undefined, { sensitivity: 'base' });
    const updatedCompare = (Number(b?.updatedAt || 0) - Number(a?.updatedAt || 0));
    if (mode === 'name') return nameCompare || updatedCompare;
    return updatedCompare || nameCompare;
  });
}

export function createArtPreviewDataUrl(data, documentRef = document) {
  const preview = buildArtPreviewPixels(data, { maxDimension: 64 });
  if (!preview) return null;
  const canvas = documentRef.createElement('canvas');
  canvas.width = preview.width;
  canvas.height = preview.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const imageData = ctx.createImageData(preview.width, preview.height);
  imageData.data.set(preview.rgba);
  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
}

function getArtFrames(data) {
  return getArtDocumentFrames(data);
}

function createArtAnimationPreviewUrls(data, maxFrames = 24) {
  const { frames: allFrames, source } = getArtFrames(data);
  let frames = allFrames;
  if (Number.isFinite(maxFrames) && maxFrames > 0 && allFrames.length > maxFrames) {
    const step = allFrames.length / maxFrames;
    frames = Array.from({ length: maxFrames }, (_, i) => allFrames[Math.floor(i * step)]).filter(Boolean);
  }
  if (!frames.length) return [];
  const firstFrame = frames[0];
  if (Array.isArray(firstFrame) && firstFrame.length > 4096) {
    const single = createArtPreviewDataUrl({ ...(source || data), frames: [firstFrame] });
    return single ? [single] : [];
  }
  return frames.map((frame) => createArtPreviewDataUrl({ ...(source || data), frames: [frame] })).filter(Boolean);
}

function createActorPreviewDataUrl(actorData) {
  const states = Array.isArray(actorData?.states) ? actorData.states : [];
  for (const state of states) {
    const artRef = String(state?.animation?.artRef || '').trim();
    if (!artRef) continue;
    const artPayload = loadProjectFile('art', artRef);
    const preview = createArtPreviewDataUrl(artPayload?.data || null);
    if (preview) return preview;
  }
  for (const state of states) {
    const frameUrl = state?.animation?.frames?.find?.((frame) => typeof frame?.imageDataUrl === 'string' && frame.imageDataUrl)?.imageDataUrl;
    if (frameUrl) return frameUrl;
    if (typeof state?.animation?.imageDataUrl === 'string' && state.animation.imageDataUrl) return state.animation.imageDataUrl;
  }
  return null;
}

export function openProjectBrowser({
  initialFolder = 'levels',
  mode = 'open',
  fixedFolder = null,
  title = 'Project Browser',
  initialName = '',
  focusNameOnOpen = true,
  onOpen = null,
  onNew = null,
  onImport = null,
  onExportZip = null,
  onCancel = null,
  onPick = null,
  filterEntries = null
} = {}) {
  activePreviewTrackId = null;
  ensureProjectFileIndex();
  const previousActive = document.activeElement;

  return new Promise((resolve) => {
    const availableFolders = readAvailableFolders(fixedFolder);
    const defaultFolder = availableFolders.includes(initialFolder) ? initialFolder : availableFolders[0] || 'levels';
    const state = {
      view: fixedFolder ? 'folder' : (mode === 'saveAs' ? 'folder' : (initialFolder ? 'folder' : 'home')),
      folder: fixedFolder || defaultFolder,
      searchOpen: false,
      query: '',
      loading: true,
      syncing: true,
      loadError: '',
      sortBy: 'modified'
    };
    if (!fixedFolder && mode === 'open') state.view = 'home';

    let closed=false,musicPreviewGeneration=0;
    let pendingDelete = null;
    let renameTarget = null;
    let versionsTarget = null;
    let versionEntries = [];
    let versionLoading = false;
    let versionError = '';
    let restoreConfirmTarget = null;
    let openingFileName = null;
    let openError = '';
    const folderNameCache = new Map();
    const artPreviewCache = new Map();
    const actorPreviewCache = new Map();
    const previewTimers = new Set();
    const previewPending = new Map();
    const previewQueue = [];
    let activePreviewLoads = 0;

    const overlay = document.createElement('div');
    overlay.className = 'project-browser-overlay';
    overlay.style.pointerEvents = 'auto';
    overlay.tabIndex = -1;

    const panel = document.createElement('div');
    panel.className = 'project-browser-panel';
    overlay.appendChild(panel);

    const topBar = document.createElement('div');
    topBar.className = 'project-browser-topbar';
    panel.appendChild(topBar);

    const breadcrumb = document.createElement('div');
    breadcrumb.className = 'project-browser-breadcrumb';
    topBar.appendChild(breadcrumb);

    const topBarActions = document.createElement('div');
    topBarActions.className = 'project-browser-topbar-actions';
    topBar.appendChild(topBarActions);

    const searchToggle = makeIconButton('⌕', 'Search', 'project-browser-icon-btn', () => {
      state.searchOpen = !state.searchOpen;
      if (!state.searchOpen) state.query = '';
      refresh();
      if (state.searchOpen) searchInput.focus();
    });
    topBarActions.appendChild(searchToggle);

    const sortModifiedBtn = makeButton('Modified', 'project-browser-btn project-browser-sort-btn', () => {
      state.sortBy = 'modified';
      refresh();
    });
    sortModifiedBtn.title = 'Sort by recently modified';
    sortModifiedBtn.setAttribute('aria-label', 'Sort by recently modified');
    topBarActions.appendChild(sortModifiedBtn);

    const sortNameBtn = makeButton('Name', 'project-browser-btn project-browser-sort-btn', () => {
      state.sortBy = 'name';
      refresh();
    });
    sortNameBtn.title = 'Sort by name';
    sortNameBtn.setAttribute('aria-label', 'Sort by name');
    topBarActions.appendChild(sortNameBtn);

    const close = makeIconButton('✕', 'Close', 'project-browser-close', () => cleanup(null));
    topBarActions.appendChild(close);

    const titleEl = document.createElement('h2');
    titleEl.className = 'project-browser-title';
    panel.appendChild(titleEl);

    const saveBox = document.createElement('div');
    saveBox.className = 'project-browser-savebox';
    if (mode !== 'saveAs') saveBox.style.display = 'none';
    panel.appendChild(saveBox);

    const searchWrap = document.createElement('div');
    searchWrap.className = 'project-browser-search-wrap';
    panel.appendChild(searchWrap);

    const searchInput = document.createElement('input');
    searchInput.className = 'project-browser-search';
    searchInput.placeholder = 'Search in folder...';
    searchWrap.appendChild(searchInput);

    const info = document.createElement('div');
    info.className = 'project-browser-info';
    panel.appendChild(info);

    const content = document.createElement('div');
    content.className = 'project-browser-content';
    panel.appendChild(content);

    const fileList = document.createElement('div');
    fileList.className = 'project-browser-file-list-scroll';
    content.appendChild(fileList);

    const previewVisibility=new WeakMap(),visibleCarPreviews=new Set();
    const carPreviewRefresh=setInterval(()=>{for(const paint of visibleCarPreviews)paint();},1000);
    const carPreviewObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(events=>{
      for(const event of events){
        const draw=previewVisibility.get(event.target);
        if(draw)draw(event.isIntersecting);
      }
    },{root:fileList,rootMargin:'32px'}):null;
    function carRowPreview(entry){
      const shell=document.createElement('div');
      shell.className='project-browser-art-preview';
      shell.setAttribute('aria-hidden','true');
      shell.style.cssText='width:72px;height:40px;min-width:72px;display:grid;place-items:center';
      let visible=false,canvas;
      const usable=()=>visible&&!closed&&shell.isConnected;
      const paint=()=>{
        if(!usable())return;
        const ctx=canvas.getContext('2d');
        if(!ctx)return;
        ctx.clearRect(0,0,144,80);
        const box={x:0,y:0,w:144,h:80};
        paintCarThumbnail(ctx,box,entry.name,135,paint,usable);
      };
      previewVisibility.set(shell,show=>{
        if(show===visible)return;
        visible=show;
        if(!visible){visibleCarPreviews.delete(paint);shell.replaceChildren();canvas=null;return;}
        canvas=document.createElement('canvas');
        canvas.width=144;canvas.height=80;canvas.style.cssText='width:72px;height:40px';
        shell.replaceChildren(canvas);visibleCarPreviews.add(paint);paint();
      });
      if(carPreviewObserver&&!entry.deleted)carPreviewObserver.observe(shell);
      return shell;
    }

    const footer = document.createElement('div');
    footer.className = 'project-browser-footer';
    panel.appendChild(footer);

    const saveInput = document.createElement('input');
    saveInput.className = 'project-browser-search';
    saveInput.placeholder = 'Filename';
    saveInput.value = sanitizeProjectFileName(initialName) || '';
    saveBox.appendChild(saveInput);

    const message = document.createElement('div');
    message.className = 'project-browser-message';
    saveBox.appendChild(message);

    const actionRow = document.createElement('div');
    actionRow.className = 'project-browser-actions';
    footer.appendChild(actionRow);

    const body = document.body;
    const previousOverflow = body.style.overflow;
    const previousTouchAction = body.style.touchAction;
    body.style.overflow = 'hidden';
    body.style.touchAction = 'none';

    function cleanup(result) {
      closed=true;musicPreviewGeneration++;
      carPreviewObserver?.disconnect();visibleCarPreviews.clear();clearInterval(carPreviewRefresh);
      window.__game?.stopProjectBrowserMusicPreview?.();activePreviewTrackId=null;
      try {
        previewTimers.forEach((timer) => clearInterval(timer));
        previewTimers.clear();
        previewPending.clear();
        previewQueue.length = 0;
        overlay.remove();
      } finally {
        body.style.overflow = previousOverflow;
        body.style.touchAction = previousTouchAction;
      }
      try {
        previousActive?.focus?.({ preventScroll: true });
      } catch (error) {
        try { previousActive?.focus?.(); } catch (focusError) { /* ignore focus restore failures */ }
      }
      if (!result) onCancel?.();
      resolve(result);
    }

    function getCachedFolderNameSet(folder) {
      if (!folderNameCache.has(folder)) {
        folderNameCache.set(folder, new Set(listEntries(folder).map((entry) => String(entry.name || '').toLowerCase())));
      }
      return folderNameCache.get(folder);
    }

    function cachedProjectFileExists(folder, name) {
      const clean = sanitizeProjectFileName(name);
      if (!clean) return false;
      return getCachedFolderNameSet(folder).has(clean.toLowerCase());
    }

    function invalidateFolderNameCache(folder = state.folder) {
      folderNameCache.delete(folder);
    }

    function renderBreadcrumb() {
      breadcrumb.innerHTML = '';
      const homeBtn = makeButton('Home', 'project-browser-crumb', () => {
        if (fixedFolder || mode === 'saveAs') return;
        state.view = 'home';
        state.query = '';
        state.searchOpen = false;
        refresh();
      });
      homeBtn.disabled = fixedFolder || mode === 'saveAs' || state.view === 'home';
      breadcrumb.appendChild(homeBtn);

      const current = document.createElement('span');
      current.className = 'project-browser-crumb-current';
      if (state.view === 'folder' && state.folder) {
        current.textContent = `/ ${FOLDER_LABELS[state.folder] || state.folder}`;
      } else {
        current.textContent = '';
      }
      breadcrumb.appendChild(current);
    }

    async function openFile(folder, name) {
      if (!PROJECT_FOLDERS.includes(folder)) return;
      openingFileName = name;
      openError = '';
      refresh();
      let payload = null;
      try {
        payload = await hydrateProjectFilePayload(folder, name);
      } catch (error) {
        openError = String(error?.message || error || 'Could not load file');
      }
      if (!payload?.data) {
        payload = loadProjectFile(folder, name);
      }
      if(closed)return;
      openingFileName = null;
      if (!payload?.data) {
        openError = openError || `Could not load ${name}`;
        refresh();
        return;
      }
      if(folder==='music'&&isAudioMusic(payload.data)){window.__game?.playProjectBrowserMusicPreview?.(name,payload.data);activePreviewTrackId=name;refresh();return;}
      try { await onOpen?.({ folder, name, payload }); } catch(error) { openError=String(error?.message||error);refresh();return; }
      if(closed)return;
      onPick?.({ action: 'open', folder, name, payload });
      cleanup({ action: 'open', folder, name, payload });
    }

    async function openVersions(folder, name) {
      versionsTarget = name;
      pendingDelete = null;
      renameTarget = null;
      versionEntries = [];
      versionError = '';
      restoreConfirmTarget = null;
      versionLoading = true;
      refresh();
      try {
        versionEntries = await listProjectFileVersions(folder, name);
      } catch (error) {
        versionError = String(error?.message || error || 'Could not load versions');
      } finally {
        versionLoading = false;
        refresh();
      }
    }

    async function restoreVersion(folder, name, versionId) {
      versionLoading = true;
      versionError = '';
      refresh();
      try {
        const restored = await restoreProjectFileVersion(folder, name, versionId);
        if (restored?.data === undefined) throw new Error('Version restore failed');
        restoreConfirmTarget = null;
        versionEntries = await listProjectFileVersions(folder, name);
      } catch (error) {
        versionError = String(error?.message || error || 'Could not restore version');
      } finally {
        versionLoading = false;
        refresh();
      }
    }

    async function deleteVersion(folder, name, versionId) {
      versionLoading = true;
      versionError = '';
      refresh();
      try {
        await deleteProjectFileVersion(folder, name, versionId);
        versionEntries = await listProjectFileVersions(folder, name);
        if (restoreConfirmTarget === versionId) restoreConfirmTarget = null;
      } catch (error) {
        versionError = String(error?.message || error || 'Could not delete version');
      } finally {
        versionLoading = false;
        refresh();
      }
    }

    function renderHome() {
      carPreviewObserver?.disconnect();visibleCarPreviews.clear();
      fileList.innerHTML = '';
      const grid = document.createElement('div');
      grid.className = 'project-browser-folder-grid';
      availableFolders.forEach((folder) => {
        const card = makeButton(FOLDER_LABELS[folder] || folder, 'project-browser-folder-card', () => {
          state.view = 'folder';
          state.folder = folder;
          state.query = '';
          refresh();
        });
        grid.appendChild(card);
      });
      fileList.appendChild(grid);
      info.textContent = state.loading ? 'Loading project files...' : state.loadError ? `Could not load project files: ${state.loadError}` : 'Choose a folder';
    }

    function renderFolder() {
      const folder = state.folder;
      const query = state.query.trim().toLowerCase();
      const allEntries = filterEntries ? filterEntries(folder,listEntries(folder)) : listEntries(folder);
      folderNameCache.set(folder, new Set(allEntries.map((entry) => String(entry.name || '').toLowerCase())));
      const entries = sortProjectBrowserEntries(
        allEntries.filter((entry) => !query || entry.name.toLowerCase().includes(query)),
        state.sortBy
      );
      info.textContent = state.loading
        ? `Loading ${FOLDER_LABELS[folder] || folder}...`
        : state.loadError
          ? `Could not load project files: ${state.loadError}`
          : openError
          ? openError
          : `${entries.length} file${entries.length === 1 ? '' : 's'} in ${FOLDER_LABELS[folder] || folder}${state.syncing ? ' · syncing...' : ''}`;
      carPreviewObserver?.disconnect();visibleCarPreviews.clear();
      fileList.innerHTML = '';
      if (state.loadError && !entries.length) {
        const row = document.createElement('div');
        row.className = 'project-browser-empty';
        row.textContent = `Could not load server files: ${state.loadError}`;
        fileList.appendChild(row);
        return;
      }

      entries.forEach((entry) => {
        const row = document.createElement('div');
        row.className = 'project-browser-row';
        row.dataset.name = entry.name;

        if(folder==='cars')row.appendChild(carRowPreview(entry));
        if (folder === 'art' || folder === 'actors') {
          const preview = document.createElement('div');
          preview.className = 'project-browser-art-preview';
          const cachedPreview = folder === 'art' ? artPreviewCache.get(entry.name) : actorPreviewCache.get(entry.name);
          const previewUrls = Array.isArray(cachedPreview) ? cachedPreview : (cachedPreview ? [cachedPreview] : []);
          if (previewUrls.length) {
            renderPreviewUrls(preview, previewUrls, entry.name);
          } else {
            preview.textContent = '...';
            schedulePreview(folder, entry.name, preview);
          }
          row.appendChild(preview);
        }

        const meta = document.createElement('div');
        meta.className = 'project-browser-meta';
        const nameRow = document.createElement('div');
        nameRow.className = 'project-browser-name-row';
        const typeBadge = document.createElement('span');
        typeBadge.className = 'project-browser-type-badge';
        typeBadge.textContent = fileTypeBadge(entry.name);
        nameRow.innerHTML = `<strong>📄 ${entry.name}</strong>`;
        nameRow.appendChild(typeBadge);
        const detail = document.createElement('span');
        detail.textContent = entry.deleted
          ? `Deleted · ${entry.versionCount || 0} version${entry.versionCount === 1 ? '' : 's'} available`
          : `Updated ${formatDate(entry.updatedAt)} · ${formatSize(entry.size)}`;
        meta.appendChild(nameRow);
        meta.appendChild(detail);
        row.appendChild(meta);

        const actions = document.createElement('div');
        actions.className = 'project-browser-row-actions';

        if (mode === 'saveAs') {
          actions.appendChild(makeButton('Overwrite', 'project-browser-btn primary', () => {
            onPick?.({ action: 'saveAs', folder, name: entry.name, overwrite: true });
            cleanup({ action: 'saveAs', folder, name: entry.name, overwrite: true });
          }));
        } else {
          const isOpening = openingFileName === entry.name;
          const openBtn = makeButton(isOpening ? 'Opening...' : 'Open', 'project-browser-btn primary', () => {
            void openFile(folder, entry.name);
          });
          openBtn.disabled = isOpening || !PROJECT_FOLDERS.includes(folder) || entry.deleted;
          actions.appendChild(openBtn);
          if (folder === 'music' && !entry.deleted) {
            const toggleBtn = makeButton(activePreviewTrackId === entry.name ? 'Pause' : 'Play', 'project-browser-btn', async () => {
              const game = window.__game,token=++musicPreviewGeneration;
              if (activePreviewTrackId === entry.name) {
                game?.stopProjectBrowserMusicPreview?.();
                activePreviewTrackId = null;
              } else {
                let payload;try{payload=await hydrateProjectFilePayload('music',entry.name);}catch(error){if(!closed&&token===musicPreviewGeneration)message.textContent=error.message;return;}
                if(closed||token!==musicPreviewGeneration)return;
                game?.playProjectBrowserMusicPreview?.(entry.name, payload?.data || null);
                activePreviewTrackId = entry.name;
              }
              refresh();
            });
            actions.appendChild(toggleBtn);
          }

          const renameBtn = makeButton('Rename', 'project-browser-btn', () => {
            if (!PROJECT_FOLDERS.includes(folder)) return;
            renameTarget = entry.name;
            pendingDelete = null;
            versionsTarget = null;
            restoreConfirmTarget = null;
            refresh();
          });
          renameBtn.disabled = Boolean(entry.deleted);
          actions.appendChild(renameBtn);

          const duplicateBtn = makeButton('Duplicate', 'project-browser-btn', () => {
            if (!PROJECT_FOLDERS.includes(folder)) return;
            const candidate = sanitizeProjectFileName(`${entry.name} Copy`);
            if (!candidate || cachedProjectFileExists(folder, candidate)) return;
            duplicateProjectFile(folder, entry.name, candidate);
            invalidateFolderNameCache(folder);
            refresh();
          });
          duplicateBtn.disabled = Boolean(entry.deleted);
          actions.appendChild(duplicateBtn);

          actions.appendChild(makeButton('Versions', 'project-browser-btn', () => {
            if (!PROJECT_FOLDERS.includes(folder)) return;
            restoreConfirmTarget = null;
            void openVersions(folder, entry.name);
          }));
          actions.appendChild(makeButton('Delete', 'project-browser-btn danger', () => {
            if (!PROJECT_FOLDERS.includes(folder)) return;
            pendingDelete = entry.name;
            renameTarget = null;
            versionsTarget = null;
            restoreConfirmTarget = null;
            refresh();
          }));
        }
        if(entry.bundled)for(const button of actions.querySelectorAll('button'))if(button.textContent!=='Open'){button.disabled=true;button.title='Bundled asset: open and save an editable copy';}
        row.appendChild(actions);

        if (mode !== 'saveAs' && renameTarget === entry.name) {
          const renameRow = document.createElement('div');
          renameRow.className = 'project-browser-inline';
          const input = document.createElement('input');
          input.className = 'project-browser-search';
          input.value = entry.name;
          renameRow.appendChild(input);
          renameRow.appendChild(makeButton('Apply', 'project-browser-btn', () => {
            const next = sanitizeProjectFileName(input.value);
            if (!next || cachedProjectFileExists(folder, next)) return;
            renameProjectFile(folder, entry.name, next);
            invalidateFolderNameCache(folder);
            renameTarget = null;
            refresh();
          }));
          renameRow.appendChild(makeButton('Cancel', 'project-browser-btn', () => {
            renameTarget = null;
            refresh();
          }));
          row.appendChild(renameRow);
        }

        if (mode !== 'saveAs' && versionsTarget === entry.name) {
          const versionsRow = document.createElement('div');
          versionsRow.className = 'project-browser-inline';
          if (versionLoading) {
            const loading = document.createElement('span');
            loading.textContent = 'Loading versions...';
            versionsRow.appendChild(loading);
          } else if (versionError) {
            const error = document.createElement('span');
            error.textContent = versionError;
            versionsRow.appendChild(error);
          } else if (!versionEntries.length) {
            const empty = document.createElement('span');
            empty.textContent = 'No saved versions yet';
            versionsRow.appendChild(empty);
          } else {
            const list = document.createElement('div');
            list.className = 'project-browser-version-list';
            versionEntries.slice(0, 24).forEach((version) => {
              const versionItem = document.createElement('div');
              versionItem.className = 'project-browser-version-row';
              const label = document.createElement('span');
              const summary = version.summary && typeof version.summary === 'object'
                ? [
                    Number.isFinite(version.summary.notes) ? `${version.summary.notes} notes` : '',
                    Number.isFinite(version.summary.maxMeasure) ? `m${version.summary.maxMeasure}` : '',
                    Number.isFinite(version.summary.lastContraBassPitch) ? `Contra ${version.summary.lastContraBassPitch}@m${version.summary.lastContraBassMeasure}` : '',
                    Number.isFinite(version.summary.lastCelloPitch) ? `Cello ${version.summary.lastCelloPitch}@m${version.summary.lastCelloMeasure}` : ''
                  ].filter(Boolean).join(' · ')
                : '';
              label.textContent = `${formatDate(version.savedAt)} · ${formatSize(version.size)}${version.reason ? ` · ${version.reason}` : ''}${summary ? ` · ${summary}` : ''}`;
              versionItem.appendChild(label);
              versionItem.appendChild(makeButton('Restore', 'project-browser-btn primary', () => {
                restoreConfirmTarget = version.id;
                versionError = '';
                refresh();
              }));
              versionItem.appendChild(makeButton('Delete', 'project-browser-btn danger', () => {
                void deleteVersion(folder, entry.name, version.id);
              }));
              list.appendChild(versionItem);
              if (restoreConfirmTarget === version.id) {
                const confirmItem = document.createElement('div');
                confirmItem.className = 'project-browser-version-confirm';
                const confirmText = document.createElement('span');
                confirmText.textContent = 'Restore this version? Current file will be backed up first.';
                confirmItem.appendChild(confirmText);
                confirmItem.appendChild(makeButton('Confirm Restore', 'project-browser-btn primary', () => {
                  void restoreVersion(folder, entry.name, version.id);
                }));
                confirmItem.appendChild(makeButton('Cancel', 'project-browser-btn', () => {
                  restoreConfirmTarget = null;
                  refresh();
                }));
                list.appendChild(confirmItem);
              }
            });
            versionsRow.appendChild(list);
          }
          versionsRow.appendChild(makeButton('Close', 'project-browser-btn', () => {
            versionsTarget = null;
            versionEntries = [];
            versionError = '';
            restoreConfirmTarget = null;
            refresh();
          }));
          row.appendChild(versionsRow);
        }

        if (mode !== 'saveAs' && pendingDelete === entry.name) {
          const delRow = document.createElement('div');
          delRow.className = 'project-browser-inline';
          delRow.appendChild(makeButton('Confirm Delete', 'project-browser-btn danger', () => {
            deleteProjectFile(folder, entry.name);
            pendingDelete = null;
            refresh();
          }));
          delRow.appendChild(makeButton('Cancel', 'project-browser-btn', () => {
            pendingDelete = null;
            refresh();
          }));
          row.appendChild(delRow);
        }

        fileList.appendChild(row);
      });
    }

    function renderPreviewUrls(preview, previewUrls, name) {
      preview.innerHTML = '';
      if (!previewUrls.length) {
        preview.textContent = '∅';
        return;
      }
      const img = document.createElement('img');
      img.className = 'project-browser-art-preview-image';
      img.src = previewUrls[0];
      img.alt = `${name} preview`;
      preview.appendChild(img);
      if (previewUrls.length > 1) {
        let frameIndex = 0;
        const timer = setInterval(() => {
          if (!preview.isConnected) {
            clearInterval(timer);
            previewTimers.delete(timer);
            return;
          }
          frameIndex = (frameIndex + 1) % previewUrls.length;
          img.src = previewUrls[frameIndex];
        }, 180);
        previewTimers.add(timer);
      }
    }

    function runNextPreview() {
      if (activePreviewLoads >= PROJECT_BROWSER_PREVIEW_CONCURRENCY) return;
      const job = previewQueue.shift();
      if (!job) return;
      activePreviewLoads += 1;
      const { folder, name, key } = job;
      void (async () => {
        try {
          if (!job.preview.isConnected) return;
          const payload = await hydrateProjectFilePayload(folder, name);
          const preview = job.preview;
          if (!preview.isConnected) return;
          if (folder === 'art') {
            const urls = createArtAnimationPreviewUrls(payload?.data);
            if (urls.length) artPreviewCache.set(name, urls);
            renderPreviewUrls(preview, urls, name);
          } else {
            const url = createActorPreviewDataUrl(payload?.data);
            if (url) actorPreviewCache.set(name, url);
            renderPreviewUrls(preview, url ? [url] : [], name);
          }
        } catch (error) {
          if (job.preview.isConnected) job.preview.textContent = '∅';
        } finally {
          previewPending.delete(key);
          activePreviewLoads = Math.max(0, activePreviewLoads - 1);
          runNextPreview();
        }
      })();
      runNextPreview();
    }

    function schedulePreview(folder, name, preview) {
      const key = `${folder}:${name}`;
      const pending = previewPending.get(key);
      if (pending) {
        // Refreshes replace the rows while a thumbnail may still be loading.
        pending.preview = preview;
        return;
      }
      const job = { folder, name, preview, key };
      previewPending.set(key, job);
      const timer = setTimeout(() => {
        previewTimers.delete(timer);
        if (!job.preview.isConnected) {
          previewPending.delete(key);
          return;
        }
        previewQueue.push(job);
        runNextPreview();
      }, PROJECT_BROWSER_PREVIEW_DELAY_MS);
      previewTimers.add(timer);
    }

    function refresh() {
      const folderLabel = FOLDER_LABELS[state.folder] || state.folder;
      titleEl.textContent = mode === 'saveAs' ? `Save ${folderLabel} as...` : title;
      renderBreadcrumb();
      sortModifiedBtn.classList.toggle('is-active', state.sortBy === 'modified' && state.view === 'folder');
      sortNameBtn.classList.toggle('is-active', state.sortBy === 'name' && state.view === 'folder');
      sortModifiedBtn.disabled = state.view !== 'folder';
      sortNameBtn.disabled = state.view !== 'folder';
      searchWrap.classList.toggle('is-open', state.searchOpen && state.view === 'folder');
      searchToggle.classList.toggle('is-active', state.searchOpen && state.view === 'folder');
      if (!(state.searchOpen && state.view === 'folder')) searchInput.value = '';

      if (state.view === 'home') {
        renderHome();
      } else {
        renderFolder();
      }

      actionRow.innerHTML = '';
      actionRow.appendChild(makeButton('Close', 'project-browser-btn', () => cleanup(null)));
      if (state.loadError && !state.loading) {
        actionRow.appendChild(makeButton('Retry', 'project-browser-btn', () => { void reloadFiles(); }));
      }
      if (mode === 'saveAs' && state.view === 'folder') {
        actionRow.appendChild(makeButton('Save', 'project-browser-btn primary', () => {
          const name = sanitizeProjectFileName(saveInput.value) || sanitizeProjectFileName(initialName) || 'untitled';
          const overwrite = cachedProjectFileExists(state.folder, name);
          onPick?.({ action: 'saveAs', folder: state.folder, name, overwrite });
          cleanup({ action: 'saveAs', folder: state.folder, name, overwrite });
        }));
      }
      if (mode !== 'saveAs' && state.view === 'folder') {
        actionRow.appendChild(makeButton('New', 'project-browser-btn', () => {
          onNew?.(state.folder);
          cleanup({ action: 'new', folder: state.folder });
        }));
        actionRow.appendChild(makeButton(state.folder==='music'?'Upload MP3 / MIDI':'Import', 'project-browser-btn', async () => {
          if(state.folder!=='music'){onImport?.(state.folder);return;}
          try{await importMusicAsset();invalidateFolderNameCache('music');refresh();}catch(error){message.textContent=error.message;}
        }));
        actionRow.appendChild(makeButton('Export ZIP', 'project-browser-btn', () => onExportZip?.(state.folder)));
      }

      if (isProjectStorageReadOnly()) {
        titleEl.textContent += ' — Read-only';
        info.textContent += ' · Open and playtest; saving requires the storage server.';
        const mutations = new Set(['Rename', 'Delete', 'Confirm Delete', 'Duplicate', 'Versions', 'Save', 'Overwrite']);
        panel.querySelectorAll('button').forEach(button => {
          if (mutations.has(button.textContent.trim())) button.disabled = true;
        });
        message.textContent = 'Published files can be opened and playtested. Saving requires the storage server; export edits to keep them.';
      } else if (mode === 'saveAs') message.textContent = '';
    }

    searchInput.addEventListener('input', () => {
      state.query = searchInput.value.trim().toLowerCase();
      refresh();
    });

    saveInput.addEventListener('input', () => {
      const saveName = sanitizeProjectFileName(saveInput.value);
      const exists = saveName && cachedProjectFileExists(state.folder, saveName);
      message.textContent = exists ? 'Name already exists. Use Overwrite on that file row, or choose a different name.' : '';
    });

    overlay.addEventListener('click', (event) => {
      if (event.target === overlay) cleanup(null);
    });

    overlay.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        cleanup(null);
      }
      if (mode === 'saveAs' && event.key === 'Enter' && !isProjectStorageReadOnly()) {
        event.preventDefault();
        const name = sanitizeProjectFileName(saveInput.value) || sanitizeProjectFileName(initialName) || 'untitled';
        cleanup({ action: 'saveAs', folder: state.folder, name, overwrite: cachedProjectFileExists(state.folder, name) });
      }
    });

    async function reloadFiles() {
      state.loading = true;
      state.syncing = true;
      state.loadError = '';
      refresh();
      try {
        const result = await hydrateServerStorage(fixedFolder ? { folder: fixedFolder } : {});
        state.loadError = result?.ok ? '' : (result?.reason || 'unknown error');
      } catch (error) {
        state.loadError = String(error?.message || error || 'unknown error');
      } finally {
        state.loading = false;
        state.syncing = false;
        folderNameCache.clear();
        if (!closed) refresh();
      }
    }

    getOverlayRoot().appendChild(overlay);
    void reloadFiles();
    overlay.focus({ preventScroll: true });
    if (mode === 'saveAs' && focusNameOnOpen) {
      saveInput.focus({ preventScroll: true });
    }
  });
}
