const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("quranReader", {
  init: () => ipcRenderer.invoke("app:init"),
  getVerse: (key) => ipcRenderer.invoke("verse:get", key),
  saveSettings: (settings) => ipcRenderer.invoke("settings:save", settings),
  getSettings: () => ipcRenderer.invoke("settings:get"),
  openSettings: () => ipcRenderer.invoke("settings:open"),
  onSettingsChanged: (callback) => ipcRenderer.on("settings:changed", (_event, settings) => callback(settings)),
  resizeToContent: (size) => ipcRenderer.invoke("window:resizeToContent", size),
  minimize: () => ipcRenderer.invoke("window:minimize"),
  close: () => ipcRenderer.invoke("window:close"),
  copy: (text) => ipcRenderer.invoke("clipboard:copy", text)
});
