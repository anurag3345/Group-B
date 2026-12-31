@echo off
rem Double-click to watch Chrome test every feature. Close the Chrome window when it says it is finished.
title TrekSafe tests
cd /d "%~dp0frontend"
call npm test -- watch
pause
