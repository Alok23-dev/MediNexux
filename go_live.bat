@echo off
title MedNexus - Live Public Link Launcher
echo ============================================================
echo   MEDNEXUS - Live Public URL Launcher (All Devices)
echo ============================================================
echo.
echo 1. Starting MedNexus All-in-One Server (Frontend + Backend on Port 8000)...
start "MedNexus Server (Port 8000)" cmd /k "cd /d "%~dp0" && .\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8000"

echo Waiting 12 seconds for AI models & server to initialize...
timeout /t 12 /nobreak >nul

echo.
echo 2. Creating Public Live HTTPS Link via Cloudflare Tunnel...
echo    Look for the https://....trycloudflare.com link below!
echo    Keep BOTH windows open while your friends are using the link.
echo.
npx --yes cloudflared tunnel --url http://127.0.0.1:8000
pause
