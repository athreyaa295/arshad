@echo off
REM ═══════════════════════════════════════════════════════════
REM  IkraFancy Poster Auto-Generator (Windows Startup Script)
REM  Runs on PC boot → checks if today's posters exist → generates if missing
REM ═══════════════════════════════════════════════════════════

echo [%date% %time%] Starting IkraFancy Poster Generator...

REM Wait 30 seconds for MongoDB to start up
echo Waiting 30s for MongoDB to be ready...
timeout /t 30 /nobreak > nul

REM Navigate to backend
cd /d "C:\Users\atheesh\Desktop\ARSHAD\backend"

REM Run the startup poster generation script
node scripts\generateOnStartup.js

echo [%date% %time%] Poster generation check complete.
pause
