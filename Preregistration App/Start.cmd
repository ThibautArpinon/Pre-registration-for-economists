@echo off
setlocal
cd /d "%~dp0"
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -File "%~dp0start.ps1" %*
if errorlevel 1 (
  echo [INFO] If an organization blocks PowerShell scripts, use the manual commands in README.md.
  pause
  exit /b 1
)
