#!/bin/bash

echo "========================================"
echo "   META JUNTO - Executar no Computador"
echo "========================================"
echo ""

# Verificar Node.js
echo "[1] Verificando Node.js..."
if ! command -v node &> /dev/null; then
    echo ""
    echo "ERRO: Node.js não encontrado!"
    echo ""
    echo "Por favor, instale Node.js:"
    echo "https://nodejs.org/"
    echo ""
    exit 1
fi
node --version

# Verificar npm
echo ""
echo "[2] Verificando npm..."
if ! command -v npm &> /dev/null; then
    echo ""
    echo "ERRO: npm não encontrado!"
    echo ""
    exit 1
fi
npm --version

# Verificar dependências
echo ""
echo "[3] Verificando dependências..."
if [ ! -d "node_modules" ]; then
    echo ""
    echo "Instalando dependências pela primeira vez..."
    echo "Isso pode levar alguns minutos..."
    echo ""
    npm install
    if [ $? -ne 0 ]; then
        echo ""
        echo "ERRO ao instalar dependências!"
        echo ""
        exit 1
    fi
fi

# Iniciar servidor
echo ""
echo "[4] Iniciando servidor..."
echo ""
echo "========================================"
echo "   Servidor iniciando..."
echo "========================================"
echo ""
echo "O navegador deve abrir automaticamente."
echo "Se não abrir, acesse: http://localhost:3000"
echo ""
echo "Para parar o servidor, pressione Ctrl+C"
echo ""
echo "========================================"
echo ""

npm run dev

