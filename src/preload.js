const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("desktopCalendar", {
  minimize: () => ipcRenderer.invoke("window:minimize"),
  toggleMaximize: () => ipcRenderer.invoke("window:toggle-maximize"),
  close: () => ipcRenderer.invoke("window:close"),
  toggleDesktopMode: () => ipcRenderer.invoke("window:toggle-desktop-mode"),
  toggleWidgetMode: () => ipcRenderer.invoke("window:toggle-widget-mode"),
  toggleVisibility: () => ipcRenderer.invoke("window:toggle-visibility"),
  onModeChange: (callback) => {
    ipcRenderer.on("app:mode-change", (_event, mode) => callback(mode));
  },
  onWindowResized: (callback) => {
    ipcRenderer.on("app:window-resized", callback);
  }
});
