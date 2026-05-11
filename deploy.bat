@echo off
echo.
echo =============================================
echo  MIND ATLAS — GitHub + Vercel Deploy Script
echo =============================================
echo.

set /p GITHUB_URL="Paste your GitHub repo URL (e.g. https://github.com/yourname/mind-atlas): "

echo.
echo [1/3] Adding GitHub remote...
git remote add origin %GITHUB_URL%.git

echo [2/3] Renaming branch to main...
git branch -M main

echo [3/3] Pushing to GitHub...
git push -u origin main

echo.
echo ✓ Code is now on GitHub!
echo.
echo =============================================
echo  VERCEL DEPLOYMENT
echo =============================================
echo.
echo Opening Vercel import page...
start "" "https://vercel.com/new"
echo.
echo On Vercel:
echo  1. Click "Import Git Repository"
echo  2. Find "mind-atlas" and click Import
echo  3. Framework: Next.js (auto-detected)
echo  4. Click Deploy — done!
echo.
pause
