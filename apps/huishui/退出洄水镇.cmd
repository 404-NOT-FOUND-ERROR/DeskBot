@echo off
setlocal
cd /d "%~dp0"
title DeskBot S17 - Exit
where node.exe >nul 2>&1
if errorlevel 1 goto missing
node scripts/town.mjs --stop
if errorlevel 1 pause
exit /b
:missing
echo Please install Node.js 24 or later. See README.md
pause
exit /b 1
