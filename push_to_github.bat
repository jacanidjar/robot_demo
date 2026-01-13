@echo off
echo Inicializando repositorio Git...
git init

echo.
echo Adicionando arquivos...
git add .

echo.
echo Fazendo commit inicial...
git commit -m "Initial commit: Robot Demo - 3D Industrial Robot Simulator"

echo.
echo Conectando ao GitHub...
git remote add origin https://github.com/jacanidjar/robot_demo.git

echo.
echo Renomeando branch para main...
git branch -M main

echo.
echo Enviando para o GitHub...
git push -u origin main

echo.
echo Concluido!
pause
