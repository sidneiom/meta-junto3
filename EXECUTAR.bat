@echo off
echo ========================================
echo   META JUNTO - Executar no Computador
echo ========================================
echo.

echo [1] Verificando Node.js...
node --version
if %errorlevel% neq 0 (
    echo.
    echo ERRO: Node.js nao encontrado!
    echo.
    echo Por favor, instale Node.js:
    echo https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo.
echo [2] Verificando npm...
npm --version
if %errorlevel% neq 0 (
    echo.
    echo ERRO: npm nao encontrado!
    echo.
    pause
    exit /b 1
)

echo.
echo [3] Verificando dependencias...
if not exist "node_modules" (
    echo.
    echo Instalando dependencias pela primeira vez...
    echo Isso pode levar alguns minutos...
    echo.
    npm install
    if %errorlevel% neq 0 (
        echo.
        echo ERRO ao instalar dependencias!
        echo.
        pause
        exit /b 1
    )
)

echo.
echo [4] Iniciando servidor...
echo.
echo ========================================
echo   Servidor iniciando...
echo ========================================
echo.
echo O navegador deve abrir automaticamente.
echo Se nao abrir, acesse: http://localhost:3000
echo.
echo Para parar o servidor, pressione Ctrl+C
echo.
echo ========================================
echo.

npm run dev

pause

