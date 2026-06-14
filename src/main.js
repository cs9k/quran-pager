const { app, BrowserWindow, ipcMain, screen, clipboard } = require("electron");
const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const dataPath = path.join(rootDir, "data", "quran_offline.json");
const settingsPath = path.join(app.getPath("userData"), "settings.json");

const defaultSettings = {
  surah: 1,
  ayah: 1,
  fontSize: 34,
  theme: "light",
  alwaysOnTop: true
};

let mainWindow;
let settingsWindow;
let quranData;
let lastBounds = null;
let saveBoundsTimer = null;

const gotSingleInstanceLock = app.requestSingleInstanceLock();

if (!gotSingleInstanceLock) {
  app.quit();
}

app.setName("Quran Pager");

function loadJson(filePath, fallback = null) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(filePath, payload) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), "utf8");
}

function loadSettings() {
  return { ...defaultSettings, ...loadJson(settingsPath, {}) };
}

function constrainBounds(bounds, display) {
  const width = Math.min(Math.max(bounds.width || 780, 420), Math.floor(display.width * 0.82));
  const height = Math.min(Math.max(bounds.height || 320, 210), Math.floor(display.height * 0.86));
  const x = Math.min(Math.max(bounds.x ?? (display.x + display.width - width - 28), display.x), display.x + display.width - width);
  const y = Math.min(Math.max(bounds.y ?? (display.y + 56), display.y), display.y + display.height - height);
  return { x, y, width, height };
}

function saveWindowBoundsSoon() {
  if (!mainWindow) return;
  clearTimeout(saveBoundsTimer);
  saveBoundsTimer = setTimeout(() => {
    if (!mainWindow) return;
    const settings = loadSettings();
    writeJson(settingsPath, { ...settings, windowBounds: mainWindow.getBounds() });
  }, 250);
}

function createWindow() {
  quranData = loadJson(dataPath);
  const settings = loadSettings();
  const display = screen.getPrimaryDisplay().workArea;
  const fallbackWidth = Math.min(780, Math.floor(display.width * 0.7));
  const bounds = constrainBounds(settings.windowBounds || { width: fallbackWidth, height: 320 }, display);

  mainWindow = new BrowserWindow({
    width: bounds.width,
    height: bounds.height,
    minWidth: 420,
    minHeight: 210,
    maxWidth: Math.floor(display.width * 0.82),
    maxHeight: Math.floor(display.height * 0.86),
    x: bounds.x,
    y: bounds.y,
    frame: false,
    transparent: false,
    resizable: true,
    movable: true,
    alwaysOnTop: settings.alwaysOnTop,
    title: "Quran Pager",
    backgroundColor: "#fffdf8",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.setMenuBarVisibility(false);
  mainWindow.loadFile(path.join(__dirname, "renderer", "index.html"));
  mainWindow.on("move", saveWindowBoundsSoon);
  mainWindow.on("resize", saveWindowBoundsSoon);
  mainWindow.on("closed", () => {
    if (settingsWindow && !settingsWindow.isDestroyed()) {
      settingsWindow.close();
    }
    mainWindow = null;
  });
}

function createSettingsWindow() {
  if (settingsWindow && !settingsWindow.isDestroyed()) {
    settingsWindow.focus();
    return;
  }

  const parentBounds = mainWindow?.getBounds();
  const settingsSize = { width: 360, height: 240 };
  const display = screen.getDisplayMatching(parentBounds || screen.getPrimaryDisplay().workArea).workArea;
  const preferredX = parentBounds ? parentBounds.x + parentBounds.width + 12 : display.x + display.width - settingsSize.width - 28;
  const preferredY = parentBounds ? parentBounds.y : display.y + 56;
  const fallbackX = parentBounds ? parentBounds.x - settingsSize.width - 12 : preferredX;
  const x = preferredX + settingsSize.width <= display.x + display.width
    ? preferredX
    : Math.max(display.x, Math.min(fallbackX, display.x + display.width - settingsSize.width));
  const y = Math.max(display.y, Math.min(preferredY, display.y + display.height - settingsSize.height));

  settingsWindow = new BrowserWindow({
    width: settingsSize.width,
    height: settingsSize.height,
    minWidth: 320,
    minHeight: 220,
    x,
    y,
    frame: false,
    resizable: true,
    movable: true,
    alwaysOnTop: mainWindow?.isAlwaysOnTop() ?? true,
    title: "Quran Pager Options",
    backgroundColor: "#fffdf8",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  settingsWindow.setMenuBarVisibility(false);
  settingsWindow.loadFile(path.join(__dirname, "renderer", "settings.html"));
  settingsWindow.on("closed", () => {
    settingsWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("second-instance", () => {
  if (!mainWindow) return;
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.focus();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

ipcMain.handle("app:init", () => ({
  settings: loadSettings(),
  surahs: quranData.surahs,
  source: quranData.source
}));

ipcMain.handle("settings:get", () => loadSettings());

ipcMain.handle("settings:open", () => {
  createSettingsWindow();
});

ipcMain.handle("verse:get", (_event, key) => {
  const verseKey = `${key.surah}:${key.ayah}`;
  return quranData.verses[verseKey];
});

ipcMain.handle("settings:save", (_event, settings) => {
  const nextSettings = { ...loadSettings(), ...settings };
  writeJson(settingsPath, nextSettings);
  if (typeof nextSettings.alwaysOnTop === "boolean") {
    mainWindow?.setAlwaysOnTop(nextSettings.alwaysOnTop);
    settingsWindow?.setAlwaysOnTop(nextSettings.alwaysOnTop);
  }
  mainWindow?.webContents.send("settings:changed", nextSettings);
  settingsWindow?.webContents.send("settings:changed", nextSettings);
  return nextSettings;
});

ipcMain.handle("window:resizeToContent", (_event, size) => {
  if (!mainWindow) return;

  const display = screen.getDisplayMatching(mainWindow.getBounds()).workArea;
  const current = mainWindow.getBounds();
  const nextHeight = Math.min(Math.max(Math.ceil(size.height), 210), Math.floor(display.height * 0.86));
  const nextBounds = {
    x: current.x,
    y: current.y,
    width: current.width,
    height: nextHeight
  };

  if (
    lastBounds &&
    lastBounds.x === nextBounds.x &&
    lastBounds.y === nextBounds.y &&
    lastBounds.width === nextBounds.width &&
    lastBounds.height === nextBounds.height
  ) {
    return;
  }

  lastBounds = nextBounds;
  mainWindow.setBounds(nextBounds, false);
});

ipcMain.handle("window:minimize", (event) => BrowserWindow.fromWebContents(event.sender)?.minimize());
ipcMain.handle("window:close", (event) => BrowserWindow.fromWebContents(event.sender)?.close());
ipcMain.handle("clipboard:copy", (_event, text) => clipboard.writeText(text));
