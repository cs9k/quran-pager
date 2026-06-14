$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
$ElectronRuntime = Join-Path $Root "vendor\electron-v42.4.0-win32-x64"
$ReleaseRoot = Join-Path $Root "release"
$AppName = "Quran Pager"
$Version = "0.1.0"
$OutputDir = Join-Path $ReleaseRoot "$AppName-$Version-win32-x64-portable"
$ResourcesApp = Join-Path $OutputDir "resources\app"
$ZipPath = Join-Path $ReleaseRoot "$AppName-$Version-win32-x64-portable.zip"

if (!(Test-Path -LiteralPath $ElectronRuntime)) {
  throw "Electron runtime not found at $ElectronRuntime. Run scripts\setup-electron.ps1 first."
}

if (Test-Path -LiteralPath $OutputDir) {
  Remove-Item -LiteralPath $OutputDir -Recurse -Force
}

New-Item -ItemType Directory -Force -Path $ResourcesApp | Out-Null
Copy-Item -Path (Join-Path $ElectronRuntime "*") -Destination $OutputDir -Recurse -Force

$ElectronExe = Join-Path $OutputDir "electron.exe"
$AppExe = Join-Path $OutputDir "$AppName.exe"
if (Test-Path -LiteralPath $AppExe) {
  Remove-Item -LiteralPath $AppExe -Force
}
Rename-Item -LiteralPath $ElectronExe -NewName "$AppName.exe"

Copy-Item -LiteralPath (Join-Path $Root "package.json") -Destination $ResourcesApp -Force
Copy-Item -LiteralPath (Join-Path $Root "README.md") -Destination $ResourcesApp -Force
Copy-Item -LiteralPath (Join-Path $Root "src") -Destination $ResourcesApp -Recurse -Force
Copy-Item -LiteralPath (Join-Path $Root "data") -Destination $ResourcesApp -Recurse -Force

if (Test-Path -LiteralPath $ZipPath) {
  Remove-Item -LiteralPath $ZipPath -Force
}

Compress-Archive -LiteralPath $OutputDir -DestinationPath $ZipPath -Force
Write-Host "Portable build created:"
Write-Host $OutputDir
Write-Host $ZipPath
