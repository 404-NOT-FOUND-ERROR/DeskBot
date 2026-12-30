@echo off
setlocal
cd /d "%~dp0"
title S17 Tablemate
where node.exe >nul 2>&1
if errorlevel 1 goto missing
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 24 ? 0 : 1)"
if errorlevel 1 goto missing
node scripts/launch.mjs
if errorlevel 1 pause
exit /b
:missing
echo Node.js 24 or later is needed. See README.md
pause
exit /b 1
