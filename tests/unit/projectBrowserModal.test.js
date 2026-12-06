import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sortProjectBrowserEntries } from '../../src/ui/ProjectBrowserModal.js';
import {
  listProjectFiles,
  resetProjectFilesForTests
} from '../../src/ui/projectFiles.js';
import {
  hydrateServerStorage,
  upsertCachedProjectFile
} from '../../src/ui/serverStorage.js';

const source = readFileSync(new URL('../../src/ui/ProjectBrowserModal.js', import.meta.url), 'utf8');
const gameCoreSource = readFileSync(new URL('../../src/game/GameCore.js', import.meta.url), 'utf8');
const devServerSource = readFileSync(new URL('../../tools/dev_server.py', import.meta.url), 'utf8');

test('project browser version restore requires confirmation and explains backup behavior', () => {
  assert.equal(source.includes('Restore this version? Current file will be backed up first.'), true);
  assert.equal(source.includes('Confirm Restore'), true);
  assert.equal(source.includes('restoreConfirmTarget = version.id'), true);
});

test('project browser labels saved cars and doodads as first-class folders', () => {
  assert.equal(source.includes("cars: 'Cars'"), true);
  assert.equal(source.includes("doodads: 'Doodads'"), true);
  assert.equal(source.includes("'doodads'"), true);
});

test('project browser refreshes versions after confirmed restore', () => {
  assert.equal(source.includes('versionEntries = await listProjectFileVersions(folder, name);'), true);
  assert.equal(source.includes('before-version-restore'), false);
});

test('project browser open hydrates and does not call onOpen with missing data', () => {
  assert.equal(source.includes('async function openFile(folder, name)'), true);
  assert.equal(source.includes('loading: false'), true);
  assert.equal(source.includes('syncing: true'), true);
  assert.equal(source.includes('await hydrateProjectFilePayload(folder, name);'), true);
  assert.equal(source.includes('await hydrateServerStorage();'), false);
  assert.equal(source.includes('if (!payload?.data)'), true);
  assert.equal(source.includes('openError = openError || `Could not load ${name}`;'), true);
  assert.equal(source.includes('onOpen?.({ folder, name, payload });'), true);
  assert.equal(source.indexOf('if (!payload?.data)') < source.indexOf('onOpen?.({ folder, name, payload });'), true);
  const openStart = source.indexOf('async function openFile(folder, name)');
  const openEnd = source.indexOf('async function openVersions(folder, name)', openStart);
  const openBody = source.slice(openStart, openEnd);
  assert.equal(openBody.indexOf('await hydrateProjectFilePayload(folder, name);') < openBody.indexOf('payload = loadProjectFile(folder, name);'), true);
});

test('project browser defers hydration previews and keeps versions lazy', () => {
  assert.equal(source.includes('function schedulePreview(folder, name, preview)'), true);
  assert.equal(source.includes('const PROJECT_BROWSER_PREVIEW_CONCURRENCY = 2;'), true);
  assert.equal(source.includes('const previewQueue = [];'), true);
  assert.equal(source.includes('function runNextPreview()'), true);
  assert.equal(source.includes('activePreviewLoads >= PROJECT_BROWSER_PREVIEW_CONCURRENCY'), true);
  assert.equal(source.includes("preview.textContent = '...';"), true);
  assert.equal(source.includes('void openVersions(folder, entry.name);'), true);
  assert.equal(source.includes('versionEntries = await listProjectFileVersions(folder, name);'), true);
  assert.equal(source.includes('const payload = loadProjectFile(folder, entry.name);'), false);
  assert.equal(source.includes('const hydrationOptions = fixedFolder ? { folder: fixedFolder } : {};'), true);
});

test('dev server storage index does not scan versions for every listed file', () => {
  const listStart = devServerSource.indexOf('def _list_exported_files');
  const manifestStart = devServerSource.indexOf('def _write_manifest', listStart);
  const listBody = devServerSource.slice(listStart, manifestStart);
  const versionsStart = devServerSource.indexOf('def _list_exported_versions');
  const streamStart = devServerSource.indexOf('def _stream_exported_version', versionsStart);
  const versionsBody = devServerSource.slice(versionsStart, streamStart);

  assert.equal(listBody.includes('_list_exported_versions'), false);
  assert.equal(versionsBody.includes('versions_dir.iterdir()'), true);
});

test('title project browser opens animation art through Pixel Studio animation loader', () => {
  const openStart = gameCoreSource.indexOf('openProjectBrowserFromTitle()');
  const openEnd = gameCoreSource.indexOf('stopProjectBrowserMusicPreview()', openStart);
  const openSource = gameCoreSource.slice(openStart, openEnd);
  assert.equal(openSource.includes("folder === 'art'"), true);
  assert.equal(openSource.includes('this.pixelStudio.shouldLoadArtAsAnimationDocument(payload.data)'), true);
  assert.equal(openSource.includes('this.pixelStudio.loadAnimationArtDocument(payload.data);'), true);
  assert.equal(openSource.includes('this.pixelStudio.loadTileData({ skipRestore: true });'), true);
});

test('project browser overlay remains interactive under shared non-interactive root', () => {
  assert.equal(source.includes("root.style.pointerEvents = 'none';"), true);
  assert.equal(source.includes("overlay.style.pointerEvents = 'auto';"), true);
  assert.equal(source.includes("isOpening ? 'Opening...' : 'Open'"), true);
});

test('project browser save-as typing uses cached folder names instead of rebuilding the index', () => {
  assert.equal(source.includes('const folderNameCache = new Map();'), true);
  assert.equal(source.includes('function cachedProjectFileExists(folder, name)'), true);
  const inputStart = source.indexOf("saveInput.addEventListener('input'");
  const inputEnd = source.indexOf("overlay.addEventListener('click'", inputStart);
  const inputBody = source.slice(inputStart, inputEnd);
  assert.equal(inputBody.includes('cachedProjectFileExists(state.folder, saveName)'), true);
  assert.equal(inputBody.includes('projectFileExists('), false);
});

test('project browser cleanup restores page interaction even if overlay cleanup or focus fails', () => {
  assert.equal(source.includes('function cleanup(result) {'), true);
  assert.equal(source.includes('} finally {\n        body.style.overflow = previousOverflow;\n        body.style.touchAction = previousTouchAction;\n      }'), true);
  assert.equal(source.includes("previousActive?.focus?.({ preventScroll: true });"), true);
  assert.equal(source.includes('ignore focus restore failures'), true);
});

test('global saved status auto-hides even if a caller forgets to clear it', () => {
  assert.equal(gameCoreSource.includes("if (/^Saved\\b/i.test(String(message)))"), true);
  assert.equal(gameCoreSource.includes('this._saveStatusModalTimer = setTimeout(() => {'), true);
  assert.equal(gameCoreSource.includes('clearTimeout(this._saveStatusModalTimer);'), true);
});

test('project browser sorts files by recently modified and name', () => {
  const entries = [
    { name: 'zeta', updatedAt: 200 },
    { name: 'Alpha', updatedAt: 100 },
    { name: 'beta', updatedAt: 300 },
    { name: 'aardvark', updatedAt: 300 }
  ];

  assert.deepEqual(
    sortProjectBrowserEntries(entries, 'modified').map((entry) => entry.name),
    ['aardvark', 'beta', 'zeta', 'Alpha']
  );
  assert.deepEqual(
    sortProjectBrowserEntries(entries, 'name').map((entry) => entry.name),
    ['aardvark', 'Alpha', 'beta', 'zeta']
  );
});

test('project file listing preserves server modified date over cached payload time', async () => {
  resetProjectFilesForTests();
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    assert.equal(url, '/__storage/index?folder=art');
    return {
      ok: true,
      async json() {
        return {
          ok: true,
          index: {
            art: {
              Player: { updatedAt: 1000, size: 25 }
            }
          }
        };
      }
    };
  };
  try {
    await hydrateServerStorage({ folder: 'art' });
    upsertCachedProjectFile('art', 'Player', JSON.stringify({
      version: 1,
      folder: 'art',
      name: 'Player',
      savedAt: 999999,
      data: { frames: [] }
    }));

    const entry = listProjectFiles('art').find((item) => item.name === 'Player');
    assert.equal(entry.updatedAt, 1000);
    assert.equal(entry.size > 25, true);
  } finally {
    globalThis.fetch = originalFetch;
    resetProjectFilesForTests();
  }
});

test('project file listing uses cached savedAt only for cache-only files', () => {
  resetProjectFilesForTests();
  try {
    upsertCachedProjectFile('music', 'Local Song', JSON.stringify({
      version: 1,
      folder: 'music',
      name: 'Local Song',
      savedAt: 4321,
      data: { tracks: [] }
    }));

    const entry = listProjectFiles('music').find((item) => item.name === 'Local Song');
    assert.equal(entry.updatedAt, 4321);
  } finally {
    resetProjectFilesForTests();
  }
});

test('project browser folder view exposes shared sort controls', () => {
  assert.equal(source.includes("sortBy: 'modified'"), true);
  assert.equal(source.includes("sortProjectBrowserEntries("), true);
  assert.equal(source.includes("makeButton('Modified', 'project-browser-btn project-browser-sort-btn'"), true);
  assert.equal(source.includes("makeButton('Name', 'project-browser-btn project-browser-sort-btn'"), true);
  assert.equal(source.includes("state.sortBy = 'modified';"), true);
  assert.equal(source.includes("state.sortBy = 'name';"), true);
});

function createBrowserDocument() {
  class Element {
    constructor(tag) {
      this.tagName = tag;
      this.children = [];
      this.style = {};
      this.dataset = {};
      this.listeners = {};
      this.classList = { toggle() {} };
    }
    get isConnected() { return this === documentRef.body || Boolean(this.parent?.isConnected); }
    set innerHTML(value) {
      this.children.forEach((child) => { child.parent = null; });
      this.children = [];
    }
    appendChild(child) { child.parent = this; this.children.push(child); return child; }
    remove() {
      this.parent.children = this.parent.children.filter((child) => child !== this);
      this.parent = null;
    }
    addEventListener(event, callback) { this.listeners[event] = callback; }
    setAttribute() {}
    focus() {}
    getContext() {
      return {
        createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
        putImageData() {}
      };
    }
    toDataURL() { return 'data:image/png;base64,thumbnail'; }
  }
  const documentRef = {
    body: new Element('body'),
    createElement: (tag) => new Element(tag),
    getElementById: (id) => all().find((element) => element.id === id)
  };
  function all(node = documentRef.body) { return [node, ...node.children.flatMap((child) => all(child))]; }
  return { documentRef, all };
}

for (const refreshDuring of ['delay', 'request']) {
  test(`Open dialog thumbnails survive row refresh during preview ${refreshDuring}`, { timeout: 3000 }, async () => {
    const { openProjectBrowser } = await import('../../src/ui/ProjectBrowserModal.js');
    resetProjectFilesForTests();
    const originalDocument = globalThis.document;
    const originalFetch = globalThis.fetch;
    const { documentRef, all } = createBrowserDocument();
    globalThis.document = documentRef;
    let releaseIndex;
    let releaseArt;
    let markRequested;
    const requested = new Promise((resolve) => { markRequested = resolve; });
    const index = new Promise((resolve) => { releaseIndex = resolve; });
    const art = new Promise((resolve) => { releaseArt = resolve; });
    let requests = 0;
    globalThis.fetch = async (url) => {
      if (String(url).includes('/__storage/index')) {
        await index;
        return { ok: true, json: async () => ({ ok: true, index: { art: { Tree: { updatedAt: 1, size: 1 } } } }) };
      }
      requests += 1;
      markRequested();
      await art;
      return { ok: true, json: async () => ({ ok: true, file: {
        version: 1, folder: 'art', name: 'Tree', savedAt: 2,
        data: { width: 1, height: 1, frames: [['#00ff00ff']] }
      } }) };
    };
    // Prime only the index, so the dialog must hydrate the thumbnail itself.
    releaseIndex();
    await hydrateServerStorage({ folder: 'art' });
    try {
      const opened = openProjectBrowser({ fixedFolder: 'art' });
      const firstPreview = all().find((element) => element.className === 'project-browser-art-preview');
      if (refreshDuring === 'request') await requested;
      all().find((element) => element.textContent === 'Name').listeners.click();
      const currentPreview = all().find((element) => element.className === 'project-browser-art-preview');
      assert.notEqual(currentPreview, firstPreview);
      assert.equal(firstPreview.isConnected, false);
      releaseArt();
      // Allow the deferred preview and its fetch continuation to finish.
      await new Promise((resolve) => setTimeout(resolve, 100));
      const images = all().filter((element) => element.className === 'project-browser-art-preview-image');
      assert.equal(images.length, 1);
      assert.equal(images[0].src, 'data:image/png;base64,thumbnail');
      assert.equal(requests, 1, 'refresh reuses the pending hydration');
      all().find((element) => element.className === 'project-browser-close').listeners.click();
      await opened;
    } finally {
      all().find((element) => element.className === 'project-browser-close')?.listeners.click();
      releaseArt();
      globalThis.document = originalDocument;
      globalThis.fetch = originalFetch;
      resetProjectFilesForTests();
    }
  });
}

test('bundled characters are discoverable in the shared model folder without loading meshes',()=>{
 resetProjectFilesForTests();
 const entries=listProjectFiles('models',{allowSyncFetch:false});
 for(const name of ['Cait','Rob']){
  const entry=entries.find(e=>e.name===name);assert(entry);assert.equal(entry.bundled,true);assert(entry.size>0);
 }
});
