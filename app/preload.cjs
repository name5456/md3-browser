const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('browser', {
  run: (name, ...args) => ipcRenderer.send('command', name, ...args),
  onState: f => ipcRenderer.on('state', (_e, s) => f(s)),
  onEvent: f => ipcRenderer.on('event', (_e, ...a) => f(...a)),
});
