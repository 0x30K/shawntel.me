@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo ==========================================
echo   shawntel.me - Push to GitHub/Vercel
echo ==========================================
echo.

git config user.name "0x30K"
git config user.email "olifedigital@gmail.com"

echo [1/3] Running production build check...
call npm run build
if errorlevel 1 (
    echo.
    echo [ERROR] Build failed. Fix errors before pushing.
    pause
    exit /b 1
)

echo.
echo [2/3] Staging changes...
git add -A

git diff --cached --quiet
if %errorlevel%==0 (
    echo No new changes to commit. Pushing existing commits...
) else (
    set "COMMIT_MSG="
    set /p "COMMIT_MSG=Enter commit message (leave blank for 'chore: update site'): "
    if "!COMMIT_MSG!"=="" set "COMMIT_MSG=chore: update site"
    git commit -m "!COMMIT_MSG!"
    if errorlevel 1 (
        echo [ERROR] Commit failed.
        pause
        exit /b 1
    )
)

echo.
echo [3/3] Pushing to GitHub (origin/main)...
git push origin main
if errorlevel 1 (
    echo.
    echo [ERROR] Push failed.
    pause
    exit /b 1
)

echo.
echo [DONE] Pushed as olifedigital@gmail.com. Vercel deployment triggered!
pause
