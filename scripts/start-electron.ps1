$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
$Electron = Join-Path $Root "vendor\electron-v42.4.0-win32-x64\electron.exe"
$AppExeName = "electron"

if (!(Test-Path -LiteralPath $Electron)) {
  throw "Electron runtime not found at $Electron. Run scripts\setup-electron.ps1 first."
}

Get-Process -Name $AppExeName -ErrorAction SilentlyContinue |
  Where-Object { $_.Path -eq $Electron } |
  Stop-Process -Force

Set-Location -LiteralPath $Root
Start-Process -FilePath $Electron -ArgumentList "." -WorkingDirectory $Root
