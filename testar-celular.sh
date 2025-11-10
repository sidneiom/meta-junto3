#!/bin/bash

echo "========================================"
echo "   META JUNTO - Testar no Celular"
echo "========================================"
echo ""
echo "[1] Descobrindo seu IP..."
echo ""

# Detecta o sistema operacional
if [[ "$OSTYPE" == "darwin"* ]]; then
    # Mac
    ifconfig | grep "inet " | grep -v 127.0.0.1
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux
    hostname -I | awk '{print $1}'
    echo ""
    echo "Ou use: ip addr show | grep 'inet '"
else
    echo "Sistema não reconhecido. Use: ifconfig ou ip addr show"
fi

echo ""
echo "========================================"
echo "   INSTRUCOES:"
echo "========================================"
echo ""
echo "1. Anote o IP acima (exemplo: 192.168.1.100)"
echo "2. Inicie o servidor com: npm run dev"
echo "3. No celular, acesse: http://SEU_IP:3000"
echo "4. Certifique-se que o celular está na mesma rede Wi-Fi"
echo ""
echo "========================================"
echo ""

