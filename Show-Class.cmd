@echo off
setlocal
cd /d "%~dp0"
echo Use only a classroom database with test data. Anyone with the login can edit it.
echo Close other local API servers. Keep MySQL running.
where cloudflared.exe >nul 2>nul
if errorlevel 1 (
  echo Installing Cloudflare Tunnel using Windows Package Manager...
  winget install --id Cloudflare.cloudflared --exact --source winget
  set "PATH=%PATH%;%ProgramFiles%\cloudflared;%ProgramFiles(x86)%\cloudflared;%LOCALAPPDATA%\Microsoft\WinGet\Links"
)
where cloudflared.exe >nul 2>nul
if errorlevel 1 (
  echo Install cloudflared or reopen this launcher after installation.
  goto done
)
if not exist node_modules\vite (
  call npm ci
  if errorlevel 1 goto done
)
if not exist server\node_modules\mysql2 (
  call npm ci --prefix server
  if errorlevel 1 goto done
)
node server/classroom.cjs
:done
pause

