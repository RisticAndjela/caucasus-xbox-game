@echo off
cd /d "%~dp0"
where py >nul 2>&1
if errorlevel 1 (
  echo Python 3 is required. Install it from python.org, then run this file again.
  pause
  exit /b 1
)
echo Open http://localhost:8000/ in a browser if it does not open automatically.
echo Keep this window open while you play. Press Ctrl+C here to stop the server.
start "" "http://localhost:8000/"
py -3 -m http.server 8000 --bind 127.0.0.1
pause
