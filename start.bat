@echo off
title Trading Journal
echo Starting Trading Journal...
echo.

:: Start the server
start "Trading Journal Server" /B node server.js

:: Wait for server to start
timeout /t 2 /nobreak >nul

:: Open in browser
start http://localhost:3000

echo.
echo Trading Journal is running at http://localhost:3000
echo Close this window to stop the server.
echo.

:: Keep the window open
pause >nul

:: Cleanup when window is closed
taskkill /f /im node.exe /t >nul 2>&1
