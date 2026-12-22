@echo off
cd /d "%~dp0"
echo Starting PC Build 3D... keep this window open while playing.
npx --yes http-server -p 8080 -c-1 -o
if errorlevel 1 (echo. & echo Please install Node.js first: https://nodejs.org)
pause
