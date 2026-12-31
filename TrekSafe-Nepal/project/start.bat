@echo off
rem Double-click to run TrekSafe Nepal and open it in the browser.
title TrekSafe Nepal
cd /d "%~dp0"
if not exist "backend\venv\Scripts\python.exe" goto nosetup
if not exist "frontend\node_modules" goto nosetup
curl -sf -o nul http://localhost:5173/api/treks && goto open

start "TrekSafe backend - keep open" /D "%~dp0backend" cmd /k venv\Scripts\python.exe -m uvicorn app:app --port 8000
start "TrekSafe website - keep open" /D "%~dp0frontend" cmd /k npm run dev -- --strictPort
echo Starting TrekSafe. This takes about 20 seconds...
set tries=0
:wait
curl -sf -o nul http://localhost:5173/api/treks && goto open
set /a tries+=1
if %tries% geq 120 goto slow
ping -n 2 127.0.0.1 >nul
goto wait

:open
start "" http://localhost:5173
exit /b 0

:slow
echo TrekSafe did not start. Look for an error in the two other windows.
pause
exit /b 1

:nosetup
echo The project is not set up yet. Follow "Run it on your computer" in README.md first.
pause
exit /b 1
