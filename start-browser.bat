@echo off
echo ========================================
echo   Oisillons Bleu - Mode Navigateur
echo ========================================
echo.
echo Demarrage de Vite...
start "Vite Server" cmd /k "npm run dev:vite"
echo.
echo Attente de 5 secondes...
timeout /t 5 /nobreak
echo.
echo Ouverture du navigateur...
start http://localhost:5173/
echo.
echo ========================================
echo   Application lancee dans le navigateur
echo ========================================
echo.
echo Dashboard: http://localhost:5173/
echo Guide Design: http://localhost:5173/design-guide
echo.
echo Appuyez sur une touche pour fermer...
pause
