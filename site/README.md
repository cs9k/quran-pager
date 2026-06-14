# Quran Pager Landing Page

This folder contains the static launch page for Quran Pager. The app preview on the page is a small Fatiha-only clickdummy: previous/next and the ayah selector move through ayahs 1-7 and loop back to 1.

## Preview

Open `site/index.html` directly in a browser, or serve the folder with any static file server:

```powershell
python -m http.server 8080 -d site
```

Then open `http://localhost:8080`.

## Deploy

The page has no build step. It can be published from `site/` through GitHub Pages, Netlify, Cloudflare Pages, or any static host.

The GitHub URL currently points to the placeholder repository:

`https://github.com/cafer-sahin/quran-pager`
