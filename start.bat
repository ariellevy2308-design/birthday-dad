@echo off
chcp 65001 >nul
title אתר יום הולדת - אבא
echo.
echo  ============================================
echo    מפעיל את אתר יום ההולדת...
echo    כתובת:  http://localhost:7000
echo    לעצירה: סגור את החלון הזה
echo  ============================================
echo.
cd /d "%~dp0"

REM פורט 7000 חסום בכרום/פיירפוקס כברירת מחדל,
REM לכן פותחים את כרום עם דגל שמתיר אותו.
set "CHROME="
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"

if defined CHROME (
  start "" "%CHROME%" --explicitly-allowed-ports=7000 "http://localhost:7000"
) else (
  start "" "http://localhost:7000"
)

python -m http.server 7000
pause
