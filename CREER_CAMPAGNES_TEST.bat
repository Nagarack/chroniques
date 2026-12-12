@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Chroniques - Campagnes de test
where node >nul 2>&1
if errorlevel 1 (
 echo Node.js est requis.
 pause
 exit /b 1
)
echo Installe les trois campagnes de test (joueurs debutants, en ligne).
echo Fermez d abord la fenetre de Chroniques si elle est ouverte.
echo.
node scripts\installer-campagnes.js %*
pause
