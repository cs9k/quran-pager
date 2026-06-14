# Release Notes

## Local Windows Portable Folder/Zip

```powershell
.\scripts\package-portable-win.ps1
```

This uses the vendored Electron runtime and does not require npm. It creates a portable app folder and zip.

Output:

- `release/Quran Pager-0.1.0-win32-x64-portable/`
- `release/Quran Pager-0.1.0-win32-x64-portable.zip`

## Electron Builder Release Build

The workflow at `.github/workflows/release.yml` uses Electron Builder and builds:

- Windows portable x64 `.exe`
- Windows installer x64 `.exe`
- Linux AppImage x64
- macOS dmg and zip

Locally, after installing Node/npm dependencies, the Windows artifacts can be built with:

```powershell
npm install
npm run build:win
```

Create a release by pushing a tag:

```powershell
git tag v0.1.0
git push origin v0.1.0
```

## Before Public Release

- Confirm redistribution terms for the QUL QPC Hafs data and font.
- Create the public GitHub repository and replace any placeholder links if the final URL changes.
- Publish the static landing page from `site/` through GitHub Pages or another static host.
- Add final app icons for Windows, Linux, and macOS.
- Decide whether to sign Windows/macOS builds.
