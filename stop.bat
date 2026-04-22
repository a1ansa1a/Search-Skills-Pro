@echo off
title SSearch - Stop
color 0C

echo.
echo  ====================================================
echo.
echo         SSearch - Stopping Server
echo.
echo  ====================================================
echo.

:: Method 1: Kill by window title (background mode)
echo  Checking for background SSearch process...
taskkill /FI "WINDOWTITLE eq SSearch-Server*" /F >nul 2>&1
if %ERRORLEVEL% equ 0 (
    echo  OK - Background SSearch server stopped.
    echo.
    goto done
)

:: Method 2: Kill node process on port 12121
echo  Checking for SSearch on port 12121...
for /f "tokens=5" %%p in ('netstat -ano ^| findstr :12121 ^| findstr LISTENING 2^>nul') do (
    taskkill /PID %%p /F >nul 2>&1
    if not errorlevel 1 (
        echo  OK - SSearch server (PID %%p) stopped.
        echo.
        goto done
    )
)

:: Nothing found
color 0E
echo  SSearch does not appear to be running.
echo.

:done
color 0A
echo  ====================================================
echo.
echo  SSearch is now stopped.
echo.
echo  To start again:
echo    - Run:  setup.bat   (with options)
echo    - Type: SSearch     (from any terminal)
echo.
echo  ====================================================
echo.

pause
