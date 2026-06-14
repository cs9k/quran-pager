const fatihaVerses = [
  "\u0628\u0650\u0633\u06e1\u0645\u0650 \u0671\u0644\u0644\u0651\u064e\u0647\u0650 \u0671\u0644\u0631\u0651\u064e\u062d\u06e1\u0645\u064e\u0670\u0646\u0650 \u0671\u0644\u0631\u0651\u064e\u062d\u0650\u064a\u0645\u0650\u00a0\u0661",
  "\u0671\u0644\u06e1\u062d\u064e\u0645\u06e1\u062f\u064f \u0644\u0650\u0644\u0651\u064e\u0647\u0650 \u0631\u064e\u0628\u0651\u0650 \u0671\u0644\u06e1\u0639\u064e\u0670\u0644\u064e\u0645\u0650\u064a\u0646\u064e\u00a0\u0662",
  "\u0671\u0644\u0631\u0651\u064e\u062d\u06e1\u0645\u064e\u0670\u0646\u0650 \u0671\u0644\u0631\u0651\u064e\u062d\u0650\u064a\u0645\u0650\u00a0\u0663",
  "\u0645\u064e\u0670\u0644\u0650\u0643\u0650 \u064a\u064e\u0648\u06e1\u0645\u0650 \u0671\u0644\u062f\u0651\u0650\u064a\u0646\u0650\u00a0\u0664",
  "\u0625\u0650\u064a\u0651\u064e\u0627\u0643\u064e \u0646\u064e\u0639\u06e1\u0628\u064f\u062f\u064f \u0648\u064e\u0625\u0650\u064a\u0651\u064e\u0627\u0643\u064e \u0646\u064e\u0633\u06e1\u062a\u064e\u0639\u0650\u064a\u0646\u064f\u00a0\u0665",
  "\u0671\u0647\u06e1\u062f\u0650\u0646\u064e\u0627 \u0671\u0644\u0635\u0651\u0650\u0631\u064e\u0670\u0637\u064e \u0671\u0644\u06e1\u0645\u064f\u0633\u06e1\u062a\u064e\u0642\u0650\u064a\u0645\u064e\u00a0\u0666",
  "\u0635\u0650\u0631\u064e\u0670\u0637\u064e \u0671\u0644\u0651\u064e\u0630\u0650\u064a\u0646\u064e \u0623\u064e\u0646\u06e1\u0639\u064e\u0645\u06e1\u062a\u064e \u0639\u064e\u0644\u064e\u064a\u06e1\u0647\u0650\u0645\u06e1 \u063a\u064e\u064a\u06e1\u0631\u0650 \u0671\u0644\u06e1\u0645\u064e\u063a\u06e1\u0636\u064f\u0648\u0628\u0650 \u0639\u064e\u0644\u064e\u064a\u06e1\u0647\u0650\u0645\u06e1 \u0648\u064e\u0644\u064e\u0627 \u0671\u0644\u0636\u0651\u064e\u0627\u0653\u0644\u0651\u0650\u064a\u0646\u064e\u00a0\u0667"
];

const demo = {
  ayah: 1,
  app: document.querySelector(".app-preview"),
  select: document.querySelector("#demoAyahSelect"),
  text: document.querySelector("#demoAyahText"),
  nextPreview: document.querySelector("#demoNextPreview"),
  metadata: document.querySelector("#demoMetadata"),
  progress: document.querySelector("#demoProgress"),
  previous: document.querySelector("#demoPrevious"),
  next: document.querySelector("#demoNext"),
  copy: document.querySelector("#demoCopy"),
  themeToggle: document.querySelector("#demoThemeToggle")
};

const siteThemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
let manualTheme = false;

function firstWords(text, count = 2) {
  return text.trim().split(/\s+/).slice(0, count).join(" ");
}

function wrapAyah(value) {
  if (value < 1) return 7;
  if (value > 7) return 1;
  return value;
}

function oppositeSiteTheme() {
  return siteThemeQuery.matches ? "light" : "dark";
}

function setDemoTheme(theme) {
  demo.app.dataset.theme = theme;
  demo.themeToggle.textContent = theme === "dark" ? "Light mode" : "Dark mode";
}

function renderDemo() {
  const current = fatihaVerses[demo.ayah - 1];
  const next = demo.ayah === 7 ? "" : fatihaVerses[demo.ayah];

  demo.select.value = String(demo.ayah);
  demo.text.textContent = current;
  demo.nextPreview.textContent = next ? ` ${firstWords(next)}` : "";
  demo.metadata.textContent = `1:${demo.ayah} - Page 1 - Juz 1 - Hizb 1`;
  demo.progress.style.width = `${(demo.ayah / 7) * 100}%`;
}

demo.previous.addEventListener("click", () => {
  demo.ayah = wrapAyah(demo.ayah - 1);
  renderDemo();
});

demo.next.addEventListener("click", () => {
  demo.ayah = wrapAyah(demo.ayah + 1);
  renderDemo();
});

demo.select.addEventListener("change", () => {
  demo.ayah = wrapAyah(Number(demo.select.value));
  renderDemo();
});

demo.copy.addEventListener("click", async () => {
  const value = `${fatihaVerses[demo.ayah - 1]} (1:${demo.ayah})`;
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(value);
    }
  } catch {
    // Static file previews may block clipboard access.
  }
  demo.copy.textContent = "Copied";
  window.setTimeout(() => {
    demo.copy.textContent = "Copy";
  }, 900);
});

demo.themeToggle.addEventListener("click", () => {
  manualTheme = true;
  setDemoTheme(demo.app.dataset.theme === "dark" ? "light" : "dark");
});

siteThemeQuery.addEventListener("change", () => {
  if (!manualTheme) {
    setDemoTheme(oppositeSiteTheme());
  }
});

setDemoTheme(oppositeSiteTheme());
renderDemo();
