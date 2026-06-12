const { app, BrowserWindow, Menu, Tray, globalShortcut, ipcMain, nativeImage, nativeTheme, screen } = require("electron");
const fs = require("fs");
const path = require("path");

const normalMinimumSize = [960, 620];
const widgetMinimumSize = [360, 520];

let mainWindow;
let tray;
let desktopMode = false;
let widgetMode = false;
let isQuitting = false;
let boundsBeforeWidgetMode = null;
let config = {
  openAtLogin: false
};

function getWindowMode() {
  if (desktopMode) return "fullscreen";
  if (widgetMode) return "widget";
  return "normal";
}

function sendModeChange() {
  mainWindow?.webContents.send("app:mode-change", getWindowMode());
}

function getConfigPath() {
  return path.join(app.getPath("userData"), "settings.json");
}

function loadConfig() {
  try {
    config = {
      ...config,
      ...JSON.parse(fs.readFileSync(getConfigPath(), "utf8"))
    };
  } catch {
    saveConfig();
  }
}

function saveConfig() {
  fs.mkdirSync(app.getPath("userData"), { recursive: true });
  fs.writeFileSync(getConfigPath(), JSON.stringify(config, null, 2));
}

function applyLoginItemSetting() {
  if (process.platform !== "win32") return;
  app.setLoginItemSettings({
    openAtLogin: config.openAtLogin,
    path: app.getPath("exe")
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 780,
    minWidth: normalMinimumSize[0],
    minHeight: normalMinimumSize[1],
    frame: false,
    transparent: false,
    backgroundColor: "#111827",
    titleBarStyle: "hidden",
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, "renderer", "index.html"));

  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
    sendModeChange();
  });

  mainWindow.on("close", (event) => {
    if (isQuitting) return;
    event.preventDefault();
    mainWindow.hide();
    updateTrayMenu();
  });

  mainWindow.on("resize", () => {
    mainWindow.webContents.send("app:window-resized");
  });
}

function createTray() {
  const icon = nativeImage.createFromDataURL(
    "data:image/svg+xml;base64," +
      Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
          <rect width="32" height="32" rx="8" fill="#0f172a"/>
          <rect x="7" y="9" width="18" height="15" rx="3" fill="#38bdf8"/>
          <rect x="7" y="9" width="18" height="5" rx="3" fill="#f59e0b"/>
          <circle cx="12" cy="17" r="1.5" fill="#0f172a"/>
          <circle cx="17" cy="17" r="1.5" fill="#0f172a"/>
          <circle cx="22" cy="17" r="1.5" fill="#0f172a"/>
        </svg>`
      ).toString("base64")
  );

  tray = new Tray(icon);
  tray.setToolTip("Desktop Calendar");
  tray.on("click", () => {
    toggleWindowVisibility();
  });
  updateTrayMenu();
}

function updateTrayMenu() {
  if (!tray) return;

  const menu = Menu.buildFromTemplate([
    {
      label: mainWindow?.isVisible() ? "隐藏日历" : "显示日历",
      click: () => toggleWindowVisibility()
    },
    {
      label: widgetMode ? "退出小组件模式" : "进入小组件模式",
      click: () => toggleWidgetMode().catch(console.error)
    },
    {
      label: desktopMode ? "退出全屏桌面" : "进入全屏桌面",
      click: () => toggleDesktopMode().catch(console.error)
    },
    { type: "separator" },
    {
      label: "开机自启",
      type: "checkbox",
      checked: config.openAtLogin,
      click: (item) => {
        config.openAtLogin = item.checked;
        saveConfig();
        applyLoginItemSetting();
        updateTrayMenu();
      }
    },
    { type: "separator" },
    {
      label: "退出",
      click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]);

  tray.setContextMenu(menu);
}

function toggleWindowVisibility() {
  if (!mainWindow) return false;

  if (mainWindow.isVisible()) {
    mainWindow.hide();
    updateTrayMenu();
    return false;
  }

  if (widgetMode) {
    mainWindow.showInactive();
  } else {
    mainWindow.show();
    mainWindow.focus();
  }
  updateTrayMenu();
  return true;
}

function getWidgetBounds() {
  const { workArea } = screen.getPrimaryDisplay();
  const width = Math.min(460, Math.max(390, Math.floor(workArea.width * 0.28)));
  const height = Math.min(760, Math.max(580, workArea.height - 80));

  return {
    width,
    height,
    x: workArea.x + workArea.width - width - 24,
    y: workArea.y + 40
  };
}

app.whenReady().then(() => {
  nativeTheme.themeSource = "dark";
  loadConfig();
  applyLoginItemSetting();
  createWindow();
  createTray();

  globalShortcut.register("Control+Alt+D", () => {
    toggleDesktopMode().catch(console.error);
  });
  globalShortcut.register("Control+Alt+C", () => {
    toggleWindowVisibility();
  });

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});

ipcMain.handle("window:minimize", () => {
  mainWindow?.minimize();
});

ipcMain.handle("window:toggle-maximize", () => {
  if (!mainWindow) return;
  if (widgetMode) return;

  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow.maximize();
  }
});

ipcMain.handle("window:close", () => {
  mainWindow?.hide();
  updateTrayMenu();
});

async function toggleDesktopMode() {
  if (!mainWindow) return false;

  if (desktopMode) {
    desktopMode = false;
    mainWindow.setFullScreen(false);
    mainWindow.setMinimumSize(...normalMinimumSize);
    mainWindow.show();
    mainWindow.focus();
    updateTrayMenu();
    sendModeChange();
    return false;
  }

  if (widgetMode) {
    await toggleWidgetMode();
  }

  desktopMode = true;
  mainWindow.setMinimumSize(...normalMinimumSize);
  mainWindow.setFullScreen(true);
  mainWindow.show();
  mainWindow.focus();
  updateTrayMenu();
  sendModeChange();
  return true;
}

async function toggleWidgetMode() {
  if (!mainWindow) return false;

  if (widgetMode) {
    widgetMode = false;
    mainWindow.setSkipTaskbar(false);
    mainWindow.setResizable(true);
    mainWindow.setMovable(true);
    mainWindow.setVisibleOnAllWorkspaces(false);
    mainWindow.setMinimumSize(...normalMinimumSize);
    if (boundsBeforeWidgetMode) {
      mainWindow.setBounds(boundsBeforeWidgetMode);
      boundsBeforeWidgetMode = null;
    }
    mainWindow.show();
    mainWindow.focus();
    updateTrayMenu();
    sendModeChange();
    return false;
  }

  if (desktopMode) {
    await toggleDesktopMode();
  }

  widgetMode = true;
  boundsBeforeWidgetMode = mainWindow.getBounds();
  mainWindow.setFullScreen(false);
  mainWindow.setMinimumSize(...widgetMinimumSize);
  mainWindow.setSkipTaskbar(true);
  mainWindow.setResizable(false);
  mainWindow.setMovable(false);
  mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: false });
  mainWindow.setBounds(getWidgetBounds());
  mainWindow.showInactive();
  updateTrayMenu();
  sendModeChange();
  return true;
}

ipcMain.handle("window:toggle-desktop-mode", () => toggleDesktopMode());
ipcMain.handle("window:toggle-widget-mode", () => toggleWidgetMode());
ipcMain.handle("window:toggle-visibility", () => toggleWindowVisibility());
