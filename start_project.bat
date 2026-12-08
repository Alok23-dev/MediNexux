@echo off
title MedAI XAI - College Project Launcher
echo ============================================================
echo   Multi-Modal Health Risk ^& Disease Prediction Engine (XAI)
echo ============================================================
echo.
echo Starting Backend (FastAPI on http://localhost:8000)...
start "MedAI Backend (FastAPI)" cmd /k "cd /d "%~dp0" && .\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000"

echo Starting Frontend (React + Vite on http://localhost:5173)...
start "MedAI Frontend (React)" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo Waiting 4 seconds for servers to initialize...
timeout /t 4 /nobreak >nul

echo Opening http://localhost:5173 in your browser...
start "" "http://localhost:5173"

echo.
echo Both servers are running in separate windows.
echo Close those two terminal windows when you want to stop the project.
pause
