@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo May chua co Node.js. Trang tai se mo ra: tai ban LTS, cai xong thi bam dup lai file nay.
  start "" https://nodejs.org/en/download
  pause
  exit /b 1
)
node deploy\chay-thu.mjs --cai-dat
if exist .env.local start "" notepad .env.local
