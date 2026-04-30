const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('electronAPI', {
  getVersion: () => ipcRenderer.invoke('get-version'),
  getPort:    () => ipcRenderer.invoke('server-port'),
  isElectron: true,
  platform: process.platform,
});
