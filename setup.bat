@echo off
title SSearch - Setup
color 0B

echo.
echo  ====================================================
echo.
echo         SSearch - Local Skills Engine
echo.
echo    High-performance search for AI agent skills
echo.
echo  ====================================================
echo.

:: ---------------------------------------------------
:: Step 1: Check Node.js
:: ---------------------------------------------------
echo  [1/5] Checking Node.js installation...
where node >nul 2>&1
if %ERRORLEVEL% neq 0 (
    color 0C
    echo.
    echo  [ERROR] Node.js is NOT installed.
    echo          Please install Node.js from: https://nodejs.org
    echo          Then run this script again.
    echo.
    pause
    exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do set NODE_VER=%%v
echo        OK - Node.js %NODE_VER% detected
echo.

:: ---------------------------------------------------
:: Step 2: Install root dependencies
:: ---------------------------------------------------
echo  [2/5] Installing server dependencies...
call npm install --production >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo        Retrying npm install...
    call npm install >nul 2>&1
)
echo        OK - Server dependencies installed
echo.

:: ---------------------------------------------------
:: Step 3: Install client dependencies
:: ---------------------------------------------------
echo  [3/5] Installing client dependencies...
cd client
call npm install >nul 2>&1
echo        OK - Client dependencies installed
echo.

:: ---------------------------------------------------
:: Step 4: Build client for production
:: ---------------------------------------------------
echo  [4/5] Building frontend for production...
call npm run build >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo        Retrying build...
    call npm run build >nul 2>&1
)
cd ..
echo        OK - Frontend built successfully
echo.

:: ---------------------------------------------------
:: Step 5: Register global CLI command
:: ---------------------------------------------------
echo  [5/5] Registering global SSearch command...
call npm link >nul 2>&1
echo        OK - Global command registered
echo.

:: ---------------------------------------------------
:: Done
:: ---------------------------------------------------
color 0A
echo.
echo  ====================================================
echo.
echo          Setup Complete
echo.
echo  ====================================================
echo.
echo  Server address: http://localhost:12121
echo.
echo  ====================================================
echo.
echo  How would you like to start SSearch?
echo.
echo    [1] Run in Background  (auto-start, stays running quietly)
echo    [2] Run in Terminal     (debug mode, see all logs)
echo    [3] Don't start now
echo.

set /p CHOICE="  Enter choice (1/2/3): "

if "%CHOICE%"=="1" (
    echo.
    echo  Starting SSearch in background...

    :: Kill any existing instance first
    taskkill /FI "WINDOWTITLE eq SSearch-Server*" /F >nul 2>&1

    :: Start minimized in a separate window
    start "SSearch-Server" /MIN cmd /c "cd /d %~dp0 && node server/index.js 2>nul"

    :: Wait a moment for the server to start
    timeout /t 4 /nobreak >nul

    :: Open the browser
    start "" http://localhost:12121

    echo  SSearch is now running in the background.
    echo.
    echo  To stop it later, run: stop.bat
    echo  Or from terminal:      SSearch
    echo.
) else if "%CHOICE%"=="2" (
    echo.
    echo  Starting SSearch in terminal mode (debug)...
    
    :: Kill any existing background instance to free the port
    taskkill /FI "WINDOWTITLE eq SSearch-Server*" /F >nul 2>&1
    for /f "tokens=5" %%p in ('netstat -ano ^| findstr :12121 ^| findstr LISTENING 2^>nul') do taskkill /PID %%p /F >nul 2>&1
    
    echo  Press Ctrl+C to stop the server.
    echo.

    :: Open browser after a short delay (in background)
    start "" /MIN cmd /c "timeout /t 5 /nobreak >nul && start http://localhost:12121"

    :: Run server in THIS terminal so user sees all output
    cd /d %~dp0
    node server/index.js
    
    echo.
    echo  Server stopped or crashed.
    pause
) else (
    echo.
    echo  You can start SSearch anytime:
    echo.
    echo    - Type: SSearch         (from any terminal)
    echo    - Type: npm start       (from this folder)
    echo    - Run:  setup.bat       (to see this menu again)
    echo.
)

pause
