const state = {
  surahs: [],
  settings: {},
  surah: 1,
  ayah: 1,
  currentVerse: null,
  resizeFrame: 0,
  contentObserver: null
};

const DISPLAY_LINE_HEIGHT = 1.55;

const elements = {
  shell: document.querySelector(".app-shell"),
  surahSelect: document.querySelector("#surahSelect"),
  ayahSelect: document.querySelector("#ayahSelect"),
  firstAyahButton: document.querySelector("#firstAyahButton"),
  previousButton: document.querySelector("#previousButton"),
  nextButton: document.querySelector("#nextButton"),
  ayahText: document.querySelector("#ayahText"),
  ayahContent: document.querySelector("#ayahContent"),
  nextPreview: document.querySelector("#nextPreview"),
  metadata: document.querySelector("#metadata"),
  ayahCount: document.querySelector("#ayahCount"),
  surahProgress: document.querySelector("#surahProgress"),
  readerCard: document.querySelector("#readerCard"),
  copyButton: document.querySelector("#copyButton"),
  settingsDrawer: document.querySelector(".settings-drawer"),
  settingsToggle: document.querySelector("#settingsToggle"),
  minimizeButton: document.querySelector("#minimizeButton"),
  closeButton: document.querySelector("#closeButton")
};

function ayahCount(surahNumber) {
  return state.surahs.find((surah) => surah.number === surahNumber)?.ayah_count ?? 1;
}

function clampLocation() {
  state.surah = Math.min(Math.max(Number(state.surah) || 1, 1), state.surahs.length);
  state.ayah = Math.min(Math.max(Number(state.ayah) || 1, 1), ayahCount(state.surah));
}

function nextLocation() {
  if (state.ayah < ayahCount(state.surah)) {
    state.ayah += 1;
  } else if (state.surah < state.surahs.length) {
    state.surah += 1;
    state.ayah = 1;
  }
}

function previousLocation() {
  if (state.ayah > 1) {
    state.ayah -= 1;
  } else if (state.surah > 1) {
    state.surah -= 1;
    state.ayah = ayahCount(state.surah);
  }
}

function firstAyahLocation() {
  state.ayah = 1;
}

function populateSurahs() {
  elements.surahSelect.replaceChildren(
    ...state.surahs.map((surah) => {
      const option = document.createElement("option");
      option.value = String(surah.number);
      option.textContent = `${surah.number}. ${surah.english_name}`;
      return option;
    })
  );
}

function populateAyahs() {
  const options = [];
  for (let index = 1; index <= ayahCount(state.surah); index += 1) {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = String(index);
    options.push(option);
  }
  elements.ayahSelect.replaceChildren(...options);
}

function syncControls() {
  const count = ayahCount(state.surah);
  elements.surahSelect.value = String(state.surah);
  elements.ayahSelect.value = String(state.ayah);
  elements.ayahCount.textContent = `of ${count}`;
  elements.firstAyahButton.disabled = state.ayah === 1;
  elements.surahProgress.style.width = `${Math.max(0, Math.min(100, (state.ayah / count) * 100))}%`;
}

function applyTypography() {
  elements.ayahText.style.fontSize = `${state.settings.fontSize}px`;
  elements.ayahText.style.lineHeight = String(DISPLAY_LINE_HEIGHT);
  elements.readerCard.style.maxWidth = "none";
  elements.readerCard.style.margin = "0";
}

function applyTheme() {
  const theme = state.settings.theme === "dark" ? "dark" : "light";
  elements.shell.dataset.theme = theme;
  document.documentElement.style.background = theme === "dark" ? "#151719" : "#f8f5ee";
  document.body.style.background = theme === "dark" ? "#151719" : "#f8f5ee";
}

function firstWords(text, count = 2) {
  return text.trim().split(/\s+/).slice(0, count).join(" ");
}

function inlineTextHeight() {
  const range = document.createRange();
  range.selectNodeContents(elements.ayahText);
  const rects = [...range.getClientRects()];
  range.detach();

  if (!rects.length) {
    return 0;
  }

  const top = Math.min(...rects.map((rect) => rect.top));
  const bottom = Math.max(...rects.map((rect) => rect.bottom));
  return Math.ceil(bottom - top);
}

async function renderNextPreview() {
  if (state.ayah >= ayahCount(state.surah)) {
    elements.nextPreview.textContent = "";
    return;
  }

  const nextVerse = await window.quranReader.getVerse({ surah: state.surah, ayah: state.ayah + 1 });
  elements.nextPreview.textContent = ` ${firstWords(nextVerse.text, 2)}`;
}

function idealWindowSize() {
  const titlebarHeight = document.querySelector(".titlebar").offsetHeight;
  const selectorHeight = document.querySelector(".selector-strip").offsetHeight;
  const drawerHeight = elements.settingsToggle.offsetHeight + 3;
  const metadataHeight = Math.max(18, elements.metadata.offsetHeight);
  const textHeight = inlineTextHeight();
  const readerChrome = 16 + 12 + 8 + 12;
  const shellChrome = titlebarHeight + selectorHeight + drawerHeight + 20;
  const measuredHeight = textHeight + metadataHeight + readerChrome + shellChrome;
  const targetHeight = Math.min(760, Math.max(230, measuredHeight));
  return { height: targetHeight };
}

async function saveSettings(patch = {}) {
  state.settings = await window.quranReader.saveSettings({ ...state.settings, ...patch });
}

function resizeNow() {
  if (state.resizeFrame) {
    return;
  }
  state.resizeFrame = requestAnimationFrame(() => {
    state.resizeFrame = 0;
    window.quranReader.resizeToContent(idealWindowSize());
  });
}

async function renderVerse() {
  clampLocation();
  const verse = await window.quranReader.getVerse({ surah: state.surah, ayah: state.ayah });
  state.currentVerse = verse;
  elements.ayahContent.textContent = verse.text;
  elements.metadata.textContent = `${verse.verse_key} - Page ${verse.page_number ?? "-"} - Juz ${verse.juz_number ?? "-"} - Hizb ${verse.hizb_number ?? "-"}`;
  await renderNextPreview();
  populateAyahs();
  syncControls();
  applyTypography();
  applyTheme();
  await saveSettings({ surah: state.surah, ayah: state.ayah });
  resizeNow();
}

function bindEvents() {
  elements.surahSelect.addEventListener("change", () => {
    state.surah = Number(elements.surahSelect.value);
    state.ayah = 1;
    renderVerse();
  });

  elements.ayahSelect.addEventListener("change", () => {
    state.ayah = Number(elements.ayahSelect.value);
    renderVerse();
  });

  elements.previousButton.addEventListener("click", () => {
    previousLocation();
    renderVerse();
  });

  elements.nextButton.addEventListener("click", () => {
    nextLocation();
    renderVerse();
  });

  elements.firstAyahButton.addEventListener("click", () => {
    firstAyahLocation();
    renderVerse();
  });

  elements.settingsToggle.addEventListener("click", () => {
    window.quranReader.openSettings();
  });

  elements.copyButton.addEventListener("click", () => {
    if (!state.currentVerse) return;
    window.quranReader.copy(`${elements.ayahContent.textContent} (${state.currentVerse.verse_key})`);
  });

  elements.minimizeButton.addEventListener("click", () => window.quranReader.minimize());
  elements.closeButton.addEventListener("click", () => window.quranReader.close());

  window.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      nextLocation();
      renderVerse();
    }
    if (event.key === "ArrowLeft") {
      previousLocation();
      renderVerse();
    }
    if (event.key === "Home") {
      firstAyahLocation();
      renderVerse();
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "c") {
      elements.copyButton.click();
    }
  });

  window.quranReader.onSettingsChanged((nextSettings) => {
    state.settings = nextSettings;
    applyTheme();
    applyTypography();
    resizeNow();
  });
}

async function init() {
  const payload = await window.quranReader.init();
  state.surahs = payload.surahs;
  state.settings = payload.settings;
  state.surah = state.settings.surah;
  state.ayah = state.settings.ayah;

  populateSurahs();
  populateAyahs();
  applyTheme();
  bindEvents();
  state.contentObserver = new ResizeObserver(() => resizeNow());
  state.contentObserver.observe(elements.ayahContent);
  state.contentObserver.observe(elements.nextPreview);
  await renderVerse();
}

init();
