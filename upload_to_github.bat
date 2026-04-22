@echo off
title SSearch - GitHub Uploader
color 0B

echo.
echo  ====================================================
echo.
echo         SSearch - GitHub Open Source Uploader
echo.
echo  ====================================================
echo.
echo  This script will prepare your project and push it
echo  to your GitHub repository.
echo.

:: Check if git is installed
where git >nul 2>&1
if %ERRORLEVEL% neq 0 (
    color 0C
    echo  [ERROR] Git is not installed or not in your PATH.
    echo          Please install Git from https://git-scm.com/
    echo.
    pause
    exit /b 1
)

:: Prompt for GitHub Repository URL
echo  Please create an EMPTY repository on GitHub first.
echo  Example: https://github.com/YourUsername/SSearch.git
echo.
set /p REPO_URL="Enter your GitHub Repository URL: "

if "%REPO_URL%"=="" (
    color 0C
    echo.
    echo  [ERROR] Repository URL cannot be empty.
    echo.
    pause
    exit /b 1
)

echo.
echo  [1/5] Initializing Git repository...
if not exist ".git" (
    git init >nul
    echo        OK - Repository initialized.
) else (
    echo        OK - Repository already initialized.
)

echo.
echo  [2/5] Adding files to staging...
git add . >nul
echo        OK - Files added.

echo.
echo  [3/5] Creating initial commit...
git commit -m "Initial Release: SSearch Open Source" >nul
echo        OK - Commit created.

echo.
echo  [4/5] Setting up branch and remote...
git branch -M main >nul

:: Check if remote already exists
git remote -v | find "origin" >nul
if %ERRORLEVEL% equ 0 (
    git remote set-url origin %REPO_URL%
) else (
    git remote add origin %REPO_URL%
)
echo        OK - Remote configured.

echo.
echo  [5/5] Pushing to GitHub...
color 0E
echo        Please wait... this may prompt you to login to GitHub.
git push -u origin main

if %ERRORLEVEL% equ 0 (
    color 0A
    echo.
    echo  ====================================================
    echo.
    echo    SUCCESS! SSearch has been uploaded to GitHub!
    echo.
    echo    View it here: %REPO_URL%
    echo.
    echo  ====================================================
) else (
    color 0C
    echo.
    echo  [ERROR] Failed to push to GitHub. 
    echo          Please check your internet connection, repository URL, 
    echo          and ensure the repository is completely empty.
)

echo.
pause
