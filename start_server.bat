@echo off
echo Lancement du serveur local JS Sound Maker...
echo.
echo http://localhost:8000
echo.
echo Appuyez sur Ctrl+C pour arreter le serveur.
echo.

start "" "http://localhost:8000"
python -m http.server 8000
