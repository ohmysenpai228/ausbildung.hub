@echo off
chcp 65001 >nul
title AusbildungHub - Единый поиск Аусбильдунга
echo Запуск локального сервера AusbildungHub на http://localhost:8787 ...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port 8787 -OpenBrowser
pause
