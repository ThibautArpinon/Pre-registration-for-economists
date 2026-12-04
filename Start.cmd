@echo off
setlocal
set "APP_DIR=%~dp0Preregistration App"
if not exist "%APP_DIR%\Start.cmd" (
  echo [ERROR] The Preregistration App folder must stay next to this launcher.
  pause
  exit /b 1
)
call "%APP_DIR%\Start.cmd" %*
set "EXIT_CODE=%ERRORLEVEL%"
exit /b %EXIT_CODE%
