@echo off
REM ============================================================
REM  Instant Kirana - Open Food Facts page opener
REM
REM  Opens each category page ONE AT A TIME in Chrome.
REM  For each page: Ctrl+A, Ctrl+C, paste into your category
REM  file (e.g. categories-Snacks.json), then press any key here
REM  for the next page. When a page shows  "products":[]  (empty),
REM  just close this window (or Ctrl+C) - that category is done.
REM
REM  USAGE:  double-click, or:  open-pages.bat Snacks
REM ============================================================
setlocal enabledelayedexpansion

set CAT=%1
if "%CAT%"=="" set /p CAT=Enter category (e.g. Snacks, Dairies, Beverages, Spices, Oils):

set START=%2
if "%START%"=="" set START=1

set MAX=%3
if "%MAX%"=="" set MAX=300

echo.
echo Opening category: %CAT%   (pages %START% to %MAX%)
echo Copy each page, paste into categories-%CAT%.json, press a key for next.
echo Stop when you see  "products":[]
echo.

for /l %%i in (%START%,1,%MAX%) do (
  start "" chrome "https://in.openfoodfacts.org/facets/categories/%CAT%/%%i.json"
  echo   Page %%i opened  -  copy it, then press any key for the next page...
  pause >nul
)

echo.
echo Finished %CAT%.
pause
