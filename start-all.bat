@echo off
title PRINTO ERP-CRM Launcher
echo ========================================================
echo   PRINTO ERP-CRM ^| Printocards ^& PACTO
echo   Kozhikode, Kerala - ISO 9001:2015
echo ========================================================
echo Launching Backend Server on port 5000...
start "Printo Backend" cmd /c "%~dp0start-backend.bat"

echo Launching Frontend Client on port 5173/5174...
start "Printo Frontend" cmd /c "%~dp0start-frontend.bat"

echo.
echo Both servers are launching in dedicated console windows.
echo Frontend will be accessible at: http://localhost:5173 or http://localhost:5174
echo Backend API will be accessible at: http://localhost:5000/api
echo.
pause
