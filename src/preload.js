const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('tarot', {
  decks: {
    list: () => ipcRenderer.invoke('decks:list'),
    get: (id) => ipcRenderer.invoke('decks:get', id),
    setActive: (id) => ipcRenderer.invoke('decks:setActive', id),
    import: () => ipcRenderer.invoke('decks:import'),
    remove: (id) => ipcRenderer.invoke('decks:delete', id),
    exportTemplate: () => ipcRenderer.invoke('decks:exportTemplate'),
  },
  cards: {
    setMeaning: (d, c, fields) => ipcRenderer.invoke('cards:setMeaning', d, c, fields),
    resetMeaning: (d, c) => ipcRenderer.invoke('cards:resetMeaning', d, c),
    setImage: (d, c) => ipcRenderer.invoke('cards:setImage', d, c),
  },
  history: {
    list: () => ipcRenderer.invoke('history:list'),
    add: (e) => ipcRenderer.invoke('history:add', e),
    update: (id, patch) => ipcRenderer.invoke('history:update', id, patch),
    remove: (id) => ipcRenderer.invoke('history:delete', id),
  },
  version: () => ipcRenderer.invoke('app-version'),
  restartToUpdate: () => ipcRenderer.invoke('restart-to-update'),
  onUpdateStatus: (cb) => ipcRenderer.on('update-status', (_e, msg) => cb(msg)),
});
