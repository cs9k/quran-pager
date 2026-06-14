# Quran Pager MVP

Offline-first desktop Quran reader for verse-by-verse reading in an always-on-top window.

## Why this architecture

- Electron provides a modern desktop shell with reliable always-on-top behavior, custom frameless controls, HTML/CSS rendering, and cross-platform packaging options.
- No runtime network calls are needed.
- Quran text is loaded from `data/quran_offline.json`.
- The bundled data is shaped after QUL's documented ayah-by-ayah JSON schema so a signed-in QUL export can replace it later with minimal adapter work.

## Run

```powershell
.\scripts\setup-electron.ps1
.\scripts\start-electron.ps1
```

The setup script vendors the Electron runtime under `vendor/`. Once the runtime and `data/quran_offline.json` are present, the app runs offline.

## Local Portable Windows Build

```powershell
.\scripts\package-portable-win.ps1
```

This creates a local portable folder and zip in `release/` using the vendored Electron runtime. The GitHub Actions release pipeline uses Electron Builder for the formal portable `.exe` and installer `.exe` artifacts.

## Release Pipeline

Push a tag like `v0.1.0` to GitHub to trigger `.github/workflows/release.yml`. The workflow builds Windows x64 portable and installer executables, then uploads them to the GitHub Release.

## Landing Page

The static landing page lives in `site/`. Open `site/index.html` directly in a browser, or serve it with:

```powershell
python -m http.server 8080 -d site
```

The current GitHub link is a placeholder until the public repository exists:

`https://github.com/cafer-sahin/quran-pager`

## MVP Features

- Always-on-top window.
- Minimize and close controls.
- Camouflaged inline Surah and ayah selectors.
- Subtle side arrows for previous and next verse.
- Keyboard navigation with left/right arrows.
- Font size control.
- Separate options window with always-on-top, font size, and light/dark mode controls.
- Inline copy button beside the verse metadata.
- Automatic height adjustment based on verse length.
- Manual OS window resizing for width.
- Scroll-safe reader area for very long verses.
- Last position and display settings saved locally.

## Data Notes

This MVP stores QUL QPC Hafs ayah-by-ayah data in:

`data/quran_offline.json`

The bundled font is:

`data/UthmanicHafs_V22.woff2`

The app expects verse records keyed by `surah:ayah`, for example:

```json
{
  "verses": {
    "1:1": {
      "verse_key": "1:1",
      "text": "...",
      "script_type": "text_qpc_hafs",
      "font_family": "qpc-hafs",
      "page_number": 1,
      "juz_number": 1,
      "hizb_number": 1
    }
  }
}
```
