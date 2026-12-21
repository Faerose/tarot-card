const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('tarot', {
  version: () => ipcRenderer.invoke('app-version'),
  restartToUpdate: () => ipcRenderer.invoke('restart-to-update'),
  onUpdateStatus: (cb) => ipcRenderer.on('update-status', (_e, msg) => cb(msg)),
});
