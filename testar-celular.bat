@echo off
echo ========================================
echo   META JUNTO - Testar no Celular
echo ========================================
echo.

echo [1] Descobrindo seu IP...
echo.

ipconfig | findstr /i "IPv4"

echo.
echo ========================================
echo   INSTRUCOES:
echo ========================================
echo.
echo 1. Anote o IP acima (exemplo: 192.168.1.100)
echo 2. Inicie o servidor com: npm run dev
echo 3. No celular, acesse: http://SEU_IP:3000
echo 4. Certifique-se que o celular esta na mesma rede Wi-Fi
echo.
echo ========================================
echo.
pause

