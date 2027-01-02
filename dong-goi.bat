@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Dong goi web Tra Moc Tam
where node >nul 2>nul
if errorlevel 1 (
  echo May chua co Node.js. Trang tai se mo ra: tai ban LTS, cai xong thi bam dup lai file nay.
  start "" https://nodejs.org/en/download
  pause
  exit /b 1
)
node --no-warnings --experimental-strip-types deploy\xuat-html.mjs
if exist web-html.zip explorer /select,web-html.zip
pause
