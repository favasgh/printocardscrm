@echo off
title PRINTO ERP-CRM - Database Backup
echo ========================================================
echo   PRINTO ERP-CRM ^| Automated MongoDB Backup
echo ========================================================
cd /d "%~dp0"
node backend/src/scripts/backup-db.js
pause
