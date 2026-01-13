@echo off
cls
echo [PT] Reiniciando servidor de demonstracao...
echo [EN] Restarting demo server...

echo [PT] Verificando dependencias...
echo [EN] Checking dependencies...
call npm install
if %errorlevel% neq 0 (
    echo [PT] Erro ao instalar dependencias.
    echo [EN] Error installing dependencies.
    pause
    exit /b %errorlevel%
)

echo [PT] Iniciando servidor...
echo [EN] Starting server...
call npm run dev
if %errorlevel% neq 0 (
    echo [PT] Erro ao iniciar servidor.
    echo [EN] Error starting server.
    pause
    exit /b %errorlevel%
)
