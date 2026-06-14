const elements = {
  shell: document.querySelector(".settings-window"),
  fontSize: document.querySelector("#fontSize"),
  alwaysOnTop: document.querySelector("#alwaysOnTop"),
  darkMode: document.querySelector("#darkMode"),
  minimizeButton: document.querySelector("#settingsMinimizeButton"),
  closeButton: document.querySelector("#settingsCloseButton")
};

let settings = {};

function applyTheme() {
  const theme = settings.theme === "dark" ? "dark" : "light";
  elements.shell.dataset.theme = theme;
  document.documentElement.style.background = theme === "dark" ? "#151719" : "#f8f5ee";
  document.body.style.background = theme === "dark" ? "#151719" : "#f8f5ee";
}

function syncControls() {
  elements.fontSize.value = String(settings.fontSize);
  elements.alwaysOnTop.checked = Boolean(settings.alwaysOnTop);
  elements.darkMode.checked = settings.theme === "dark";
  applyTheme();
}

async function saveSettings(patch) {
  settings = await window.quranReader.saveSettings({ ...settings, ...patch });
  syncControls();
}

function bindEvents() {
  elements.fontSize.addEventListener("input", () => {
    settings.fontSize = Number(elements.fontSize.value);
    window.quranReader.saveSettings({ ...settings, fontSize: settings.fontSize });
  });

  elements.alwaysOnTop.addEventListener("change", () => {
    saveSettings({ alwaysOnTop: elements.alwaysOnTop.checked });
  });

  elements.darkMode.addEventListener("change", () => {
    saveSettings({ theme: elements.darkMode.checked ? "dark" : "light" });
  });

  elements.minimizeButton.addEventListener("click", () => window.quranReader.minimize());
  elements.closeButton.addEventListener("click", () => window.quranReader.close());

  window.quranReader.onSettingsChanged((nextSettings) => {
    settings = nextSettings;
    syncControls();
  });
}

async function init() {
  settings = await window.quranReader.getSettings();
  syncControls();
  bindEvents();
}

init();
