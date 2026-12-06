@echo off
title Cozy Arcade - Servidor Local
echo =========================================
echo    Iniciando Cozy Arcade en tu PC...
echo =========================================
echo.
timeout /t 1 >nul
start http://localhost:8080
node server.js
if %errorlevel% neq 0 (
    echo.
    echo Ocurrio un error al iniciar Node.js.
    pause
)
