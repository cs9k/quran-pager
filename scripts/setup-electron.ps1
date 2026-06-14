$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
$Vendor = Join-Path $Root "vendor"
$Zip = Join-Path $Vendor "electron-v42.4.0-win32-x64.zip"
$Destination = Join-Path $Vendor "electron-v42.4.0-win32-x64"
$Url = "https://github.com/electron/electron/releases/download/v42.4.0/electron-v42.4.0-win32-x64.zip"

New-Item -ItemType Directory -Force -Path $Vendor | Out-Null

if (!(Test-Path -LiteralPath $Destination)) {
  if (!(Test-Path -LiteralPath $Zip)) {
    Invoke-WebRequest -Uri $Url -OutFile $Zip
  }
  Expand-Archive -LiteralPath $Zip -DestinationPath $Destination -Force
}

Write-Host "Electron runtime ready: $Destination"
