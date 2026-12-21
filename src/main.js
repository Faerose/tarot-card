const { app, BrowserWindow, ipcMain, dialog, Menu } = require('electron');
const path = require('path');
const fs = require('fs');
const store = require('./store');
const { autoUpdater } = require('electron-updater');

let win;

function createWindow() {
  win = new BrowserWindow({
    width: 1100,
    height: 760,
    title: 'Tarot Card',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.loadFile(path.join(__dirname, 'index.html'));
}

function send(channel, payload) {
  if (win && !win.isDestroyed()) win.webContents.send(channel, payload);
}

let manualCheck = false;

async function updateNow() {
  if (!app.isPackaged) {
    dialog.showMessageBox(win, { type: 'info', message: 'Updates only work in the installed app.', detail: 'You are running a development copy.' });
    return;
  }
  manualCheck = true;
  send('update-status', 'Checking for updates…');
  try {
    const r = await autoUpdater.checkForUpdates();
    if (!r || !r.isUpdateAvailable) {
      manualCheck = false;
      send('update-status', '');
      dialog.showMessageBox(win, { type: 'info', message: 'You are up to date.', detail: `Tarot Card ${app.getVersion()} is the latest version.` });
    }
  } catch (e) {
    manualCheck = false;
    send('update-status', '');
    dialog.showMessageBox(win, { type: 'error', message: 'Could not check for updates.', detail: e.message });
  }
}

function buildMenu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'File', submenu: [{ role: 'quit' }] },
    { label: 'View', submenu: [{ role: 'reload' }, { role: 'togglefullscreen' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { role: 'resetZoom' }] },
    {
      label: 'Help',
      submenu: [
        { label: 'Update now', click: updateNow },
        { type: 'separator' },
        { label: `Version ${app.getVersion()}`, enabled: false },
      ],
    },
  ]));
}

function setupAutoUpdate() {
  // Only check for updates in the installed app, not in `npm start`.
  if (!app.isPackaged) return;
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('update-available', (i) => send('update-status', `Downloading update ${i.version}…`));
  autoUpdater.on('update-downloaded', async (i) => {
    send('update-status', `Update ${i.version} ready. It installs when you restart.`);
    if (manualCheck) {
      manualCheck = false;
      const r = await dialog.showMessageBox(win, { type: 'question', buttons: ['Restart now', 'Later'], defaultId: 0, message: `Version ${i.version} is ready.`, detail: 'Restart Tarot Card to finish updating.' });
      if (r.response === 0) autoUpdater.quitAndInstall();
    }
  });
  autoUpdater.on('error', (e) => send('update-status', `Update check failed: ${e.message}`));
  autoUpdater.checkForUpdates().catch(() => {});
  setInterval(() => autoUpdater.checkForUpdates().catch(() => {}), 4 * 60 * 60 * 1000);
}

ipcMain.handle('app-version', () => app.getVersion());
ipcMain.handle('restart-to-update', () => autoUpdater.quitAndInstall());

ipcMain.handle('decks:list', () => {
  const data = store.load();
  return { active: data.activeDeck, decks: store.allDecks(data).map((d) => ({ id: d.id, name: d.name, builtIn: !!d.builtIn, count: d.cards.length })) };
});

ipcMain.handle('decks:get', (_e, id) => {
  const data = store.load();
  const deck = store.allDecks(data).find((d) => d.id === id) || store.defaultDeck;
  return store.resolveDeck(data, deck);
});

ipcMain.handle('decks:setActive', (_e, id) => {
  const data = store.load();
  data.activeDeck = id;
  store.save(data);
});

// Import a deck from a deck.json file. Card images are optional and are
// resolved relative to the JSON file. Format: { name, cards: [{ name, upright, reversed, image? }] }
ipcMain.handle('decks:import', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Import deck (deck.json)', filters: [{ name: 'Deck', extensions: ['json'] }], properties: ['openFile'] });
  if (r.canceled) return null;
  const src = r.filePaths[0];
  const raw = JSON.parse(fs.readFileSync(src, 'utf8'));
  if (!raw.name || !Array.isArray(raw.cards) || !raw.cards.length) throw new Error('deck.json needs a "name" and a non-empty "cards" list.');
  const id = 'deck-' + Date.now();
  const cards = raw.cards.map((c, i) => {
    const cid = `${id}-${i}`;
    let image;
    if (c.image) {
      const imgSrc = path.resolve(path.dirname(src), c.image);
      if (fs.existsSync(imgSrc)) image = store.storeImage(id, cid, imgSrc);
    }
    return { id: cid, name: String(c.name || `Card ${i + 1}`), group: c.group || '', upright: c.upright || '', reversed: c.reversed || '', keywords: c.keywords || '', description: c.description || '', advice: c.advice || '', love: c.love || '', career: c.career || '', image };
  });
  const data = store.load();
  data.decks.push({ id, name: String(raw.name), cards });
  data.activeDeck = id;
  store.save(data);
  return id;
});

ipcMain.handle('decks:delete', (_e, id) => {
  const data = store.load();
  data.decks = data.decks.filter((d) => d.id !== id);
  delete data.overrides[id];
  if (data.activeDeck === id) data.activeDeck = 'default';
  store.save(data);
});

// Save your own meanings for a card (works on the default deck too).
ipcMain.handle('cards:setMeaning', (_e, deckId, cardId, fields) => {
  const data = store.load();
  data.overrides[deckId] = data.overrides[deckId] || {};
  const clean = {};
  for (const k of store.TEXT_FIELDS) if (typeof fields[k] === 'string') clean[k] = fields[k];
  data.overrides[deckId][cardId] = { ...data.overrides[deckId][cardId], ...clean };
  store.save(data);
});

ipcMain.handle('cards:resetMeaning', (_e, deckId, cardId) => {
  const data = store.load();
  const o = (data.overrides[deckId] || {})[cardId];
  if (o) for (const k of store.TEXT_FIELDS) delete o[k];
  store.save(data);
});

ipcMain.handle('cards:setImage', async (_e, deckId, cardId) => {
  const r = await dialog.showOpenDialog(win, { title: 'Choose card picture', filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif'] }], properties: ['openFile'] });
  if (r.canceled) return false;
  const data = store.load();
  data.overrides[deckId] = data.overrides[deckId] || {};
  const rel = store.storeImage(deckId, cardId, r.filePaths[0]);
  data.overrides[deckId][cardId] = { ...data.overrides[deckId][cardId], image: rel };
  store.save(data);
  return true;
});

ipcMain.handle('decks:exportTemplate', async () => {
  const r = await dialog.showSaveDialog(win, { title: 'Save deck template', defaultPath: 'my-deck.json', filters: [{ name: 'Deck', extensions: ['json'] }] });
  if (r.canceled) return false;
  const tpl = { name: 'My Deck', cards: [{ name: 'The Fool', group: 'Major Arcana', upright: 'Your meaning', reversed: 'Your reversed meaning', keywords: 'optional, comma, separated', description: 'optional longer definition', advice: 'optional', love: 'optional', career: 'optional', image: 'images/the-fool.png' }] };
  fs.writeFileSync(r.filePath, JSON.stringify(tpl, null, 2));
  return true;
});

ipcMain.handle('history:list', () => store.load().history || []);

ipcMain.handle('history:add', (_e, entry) => {
  const data = store.load();
  data.history = data.history || [];
  const saved = { ...entry, id: 'pull-' + Date.now(), date: new Date().toISOString() };
  data.history.unshift(saved);
  store.save(data);
  return saved;
});

ipcMain.handle('history:update', (_e, id, patch) => {
  const data = store.load();
  const h = (data.history || []).find((x) => x.id === id);
  if (h) {
    for (const k of ['forWhom', 'question', 'notes']) if (k in patch) h[k] = String(patch[k]);
    store.save(data);
  }
  return h || null;
});

ipcMain.handle('history:delete', (_e, id) => {
  const data = store.load();
  data.history = (data.history || []).filter((x) => x.id !== id);
  store.save(data);
});

app.whenReady().then(() => {
  buildMenu();
  createWindow();
  setupAutoUpdate();
  app.on('activate', () => BrowserWindow.getAllWindows().length === 0 && createWindow());
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
