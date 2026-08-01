@echo off
REM ============================================================
REM  Cockpit Pre-Flight — local test server (Windows)
REM  Double-click this file. It serves the folder on
REM  http://localhost:8000 and opens the game in your browser.
REM  Press Ctrl+C in this window to stop the server.
REM ============================================================

cd /d "%~dp0"
set PORT=8000

echo.
echo  ============================================
echo   COCKPIT PRE-FLIGHT - local test server
echo   Serving this folder at http://localhost:%PORT%
echo   Close this window (or Ctrl+C) to stop.
echo  ============================================
echo.

REM Open the browser shortly after the server starts
start "" cmd /c "timeout /t 2 >nul & start http://localhost:%PORT%/index.html"

REM Try Python 3 (py launcher), then python, then Node's npx serve
where py >nul 2>nul
if %errorlevel%==0 (
    py -3 -m http.server %PORT%
    goto :eof
)

where python >nul 2>nul
if %errorlevel%==0 (
    python -m http.server %PORT%
    goto :eof
)

where npx >nul 2>nul
if %errorlevel%==0 (
    npx --yes serve -l %PORT%
    goto :eof
)

echo.
echo  ERROR: Could not find Python or Node.js.
echo  Install Python from https://www.python.org/downloads/
echo  (tick "Add Python to PATH" during install), then run this again.
echo.
pause
