@echo off
title PRINTO ERP-CRM - Backend Server
echo ========================================================
echo   PRINTO ERP-CRM ^| Printo Cards ^& Technologies
echo   Starting Node.js Backend on port 5000...
echo ========================================================
cd /d "%~dp0backend"
npm start
pause
