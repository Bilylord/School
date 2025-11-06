@echo off
echo ========================================
echo   Lancement Oisillons Bleu
echo ========================================
echo.
echo Demarrage de Vite...
start "Vite Server" cmd /k "npm run dev:vite"
echo.
echo Attente de 8 secondes pour Vite...
timeout /t 8 /nobreak
echo.
echo Demarrage d'Electron...
start "Electron App" cmd /k "npm run dev:electron"
echo.
echo ========================================
echo   Application en cours de lancement
echo ========================================
echo.
echo Vite: http://localhost:5173/
echo Guide Design: http://localhost:5173/design-guide
echo.
pause
