const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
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
  win.setMenuBarVisibility(false);
  win.loadFile(path.join(__dirname, 'index.html'));
}

function send(channel, payload) {
  if (win && !win.isDestroyed()) win.webContents.send(channel, payload);
}

function setupAutoUpdate() {
  // Only check for updates in the installed app, not in `npm start`.
  if (!app.isPackaged) return;
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('update-available', (i) => send('update-status', `Downloading update ${i.version}…`));
  autoUpdater.on('update-downloaded', (i) => send('update-status', `Update ${i.version} ready. It installs when you restart.`));
  autoUpdater.on('error', (e) => send('update-status', `Update check failed: ${e.message}`));
  autoUpdater.checkForUpdates().catch(() => {});
  setInterval(() => autoUpdater.checkForUpdates().catch(() => {}), 4 * 60 * 60 * 1000);
}

ipcMain.handle('app-version', () => app.getVersion());
ipcMain.handle('restart-to-update', () => autoUpdater.quitAndInstall());

app.whenReady().then(() => {
  createWindow();
  setupAutoUpdate();
  app.on('activate', () => BrowserWindow.getAllWindows().length === 0 && createWindow());
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
