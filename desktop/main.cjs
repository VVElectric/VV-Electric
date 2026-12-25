const { app, BrowserWindow, shell, Menu, Tray, dialog, ipcMain, Notification } = require("electron");
let autoUpdater = null;
try {
  ({ autoUpdater } = require("electron-updater"));
} catch (error) {
  console.error("VV Electric: updater module unavailable; app will start without auto-updates.", error);
}
const path = require("node:path");

const APP_URL = "https://vvelectric.github.io/VV-Electric/?vvDesktop=1&desktopVersion=1.0.11";
let mainWindow = null;
let tray = null;
let isQuitting = false;

function showMainWindow() {
  if (!mainWindow) createWindow();
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.setSkipTaskbar(false);
  mainWindow.show();
  mainWindow.focus();
}

function sendTestNotification() {
  if (!Notification.isSupported()) {
    dialog.showMessageBox({ type: "warning", title: "VV Electric", message: "Системні сповіщення Windows недоступні." });
    return;
  }
  new Notification({
    title: "VV Electric · Тест",
    body: "Системні сповіщення Windows працюють."
  }).show();
}

function createTray() {
  if (tray || process.platform !== "win32") return;
  tray = new Tray(path.join(__dirname, "..", "assets", "icon.ico"));
  tray.setToolTip("VV Electric");
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: "Відкрити VV Electric", click: showMainWindow },
    { label: "Перевірити сповіщення", click: sendTestNotification },
    { type: "separator" },
    { label: "Повністю вийти", click: () => { isQuitting = true; app.quit(); } }
  ]));
  tray.on("click", showMainWindow);
  tray.on("double-click", showMainWindow);
  tray.on("right-click", () => tray.popUpContextMenu());
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 960,
    minHeight: 640,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: "#151515",
    icon: path.join(__dirname, "..", "assets", "icon.ico"),
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.once("ready-to-show", () => mainWindow.show());
  mainWindow.on("close", (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
      mainWindow.setSkipTaskbar(true);
      if (tray) tray.setToolTip("VV Electric — працює у фоновому режимі");
    }
  });
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://") && !url.startsWith("https://vvelectric.github.io/VV-Electric/")) {
      shell.openExternal(url);
    }
    return { action: "deny" };
  });

  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith(APP_URL) && !url.startsWith("https://")) {
      event.preventDefault();
    }
  });

  mainWindow.loadURL(APP_URL);
  mainWindow.on("closed", () => { mainWindow = null; });
}

function setupUpdates() {
  if (!app.isPackaged || !autoUpdater) return;
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on("update-available", () => {
    if (mainWindow) {
      dialog.showMessageBox(mainWindow, {
        type: "info",
        title: "VV Electric",
        message: "Доступне оновлення",
        detail: "Оновлення завантажується у фоновому режимі. Воно встановиться після закриття програми."
      });
    }
  });
  autoUpdater.on("update-downloaded", () => {
    if (mainWindow) {
      dialog.showMessageBox(mainWindow, {
        type: "info",
        title: "VV Electric",
        message: "Оновлення готове",
        detail: "Перезапустити програму зараз, щоб встановити оновлення?",
        buttons: ["Перезапустити", "Пізніше"],
        defaultId: 0,
        cancelId: 1
      }).then(({ response }) => {
        if (response === 0) autoUpdater.quitAndInstall();
      });
    } else {
      autoUpdater.quitAndInstall();
    }
  });
  autoUpdater.on("error", (error) => {
    console.error("VV Electric updater:", error);
  });
  setTimeout(() => autoUpdater.checkForUpdatesAndNotify().catch(console.error), 5000);
  setInterval(() => autoUpdater.checkForUpdates().catch(console.error), 6 * 60 * 60 * 1000);
}

ipcMain.handle("vv-desktop:notify", async (_event, payload = {}) => {
  if (!Notification.isSupported()) return { supported: false };
  const notification = new Notification({ title: String(payload.title || "VV Electric").slice(0, 120), body: String(payload.body || "").slice(0, 500) });
  notification.on("click", () => { if (mainWindow) { if (mainWindow.isMinimized()) mainWindow.restore(); mainWindow.show(); mainWindow.focus(); } });
  notification.show();
  return { supported: true };
});

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  createTray();
  createWindow();
  setupUpdates();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("before-quit", () => { isQuitting = true; });

app.on("window-all-closed", () => {
  if (process.platform !== "darwin" && process.platform !== "win32") app.quit();
});
