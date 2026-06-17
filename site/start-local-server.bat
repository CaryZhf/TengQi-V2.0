@echo off
cd /d "%~dp0"
echo Tengqi AI site is running at:
echo http://localhost:8866
echo.
echo Press Ctrl+C to stop.
"C:\Users\Cary\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe" -m http.server 8866
