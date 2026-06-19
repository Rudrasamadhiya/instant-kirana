@echo off
echo ========================================
echo  Instant Kirana - Push to GitHub
echo ========================================
echo.

cd /d "%~dp0"

echo [0/5] Cleaning up broken .git folder...
if exist ".git" (
  rmdir /s /q ".git"
  echo     Removed old .git folder
)

echo [1/5] Initialising git...
git init
git branch -M main

echo.
echo [2/5] Staging all files...
git add .

echo.
echo [3/5] Creating first commit...
git commit -m "initial commit: 7 microservices for Instant Kirana"

echo.
echo [4/5] Setting remote...
git remote remove origin 2>nul
git remote add origin https://github.com/Rudrasamadhiya/instant-kirana-backend.git

echo.
echo [5/5] Pushing to GitHub...
git push -u origin main

echo.
echo ========================================
echo  Done! Check github.com/Rudrasamadhiya/instant-kirana-backend
echo ========================================
pause
