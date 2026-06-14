# Release Notes

## Local Windows Portable Build

```powershell
.\scripts\package-portable-win.ps1
```

Output:

- `release/Quran Pager-0.1.0-win32-x64-portable/`
- `release/Quran Pager-0.1.0-win32-x64-portable.zip`

## GitHub Release Build

The workflow at `.github/workflows/release.yml` builds:

- Windows portable x64
- Linux AppImage x64
- macOS dmg and zip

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
