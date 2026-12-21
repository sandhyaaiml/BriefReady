@echo off
title BriefReady launcher
cd /d "%~dp0"
echo ==============================================
echo   BriefReady - starting frontend + backend
echo ==============================================

where node >nul 2>nul
if errorlevel 1 goto nonode
where python >nul 2>nul
if errorlevel 1 goto nopython

if exist backend\.env goto haveenv
echo.
set /p KEY=Paste your Gemini API key here and press Enter: 
(echo GEMINI_API_KEY=%KEY%) > backend\.env
(echo GEMINI_MODEL=gemini-2.5-flash) >> backend\.env
(echo ALLOWED_ORIGINS=*) >> backend\.env
:haveenv

if exist .env.local goto haveenvlocal
(echo VITE_API_URL=http://localhost:8000) > .env.local
:haveenvlocal

if exist backend\venv goto havevenv
echo Creating Python environment...
python -m venv backend\venv
:havevenv
echo Installing backend packages (first time takes 1-2 minutes)...
backend\venv\Scripts\python.exe -m pip install -q -r backend\requirements.txt
if errorlevel 1 goto pipfail

if exist node_modules goto havenode
echo Installing frontend packages (first time takes 1-2 minutes)...
call npm.cmd install
if errorlevel 1 goto npmfail
:havenode

start "BriefReady BACKEND (port 8000)" cmd /k "cd /d %~dp0backend && venv\Scripts\python.exe -m uvicorn main:app --port 8000"
start "BriefReady FRONTEND (port 5173)" cmd /k "cd /d %~dp0 && npm.cmd run dev -- --open"

echo.
echo Started. Two new windows opened. Keep them open.
echo   Frontend: http://localhost:5173
echo   Backend : http://localhost:8000/health
echo.
pause
exit /b 0

:nonode
echo Node.js not found. Install the LTS version from https://nodejs.org then run this again.
pause
exit /b 1
:nopython
echo Python not found. Install from https://python.org (tick "Add Python to PATH") then run this again.
pause
exit /b 1
:pipfail
echo Backend package install failed. Copy the error above and send it.
pause
exit /b 1
:npmfail
echo Frontend package install failed. Copy the error above and send it.
pause
exit /b 1
