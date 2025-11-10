# 📱 Resumo: Como Testar no Celular

## ⚡ Método Mais Simples (Recomendado)

### Passo 1: Descobrir o IP do computador

**Windows:**
```bash
ipconfig
# Procure por "IPv4 Address"
```

**Mac/Linux:**
```bash
ifconfig
# Ou
ip addr show
```

### Passo 2: Iniciar o servidor

```bash
npm run dev
```

Você verá algo como:
```
➜  Network: http://192.168.1.100:3000/
```

### Passo 3: Acessar no celular

1. ✅ Celular e computador na **mesma rede Wi-Fi**
2. ✅ Abra o navegador no celular
3. ✅ Digite: `http://192.168.1.100:3000` (use seu IP)
4. ✅ Pronto!

---

## 🌐 Método Alternativo: ngrok (Acesso de qualquer lugar)

### Instalação rápida:

```bash
# 1. Baixar ngrok: https://ngrok.com/download
# 2. Criar conta: https://dashboard.ngrok.com/signup
# 3. Configurar:
ngrok config add-authtoken SEU_TOKEN

# 4. Iniciar (em terminal separado):
ngrok http 3000
```

**Resultado:** URL como `https://abc123.ngrok-free.app`

**Vantagem:** Funciona de qualquer lugar, tem HTTPS

---

## 🚀 Deploy Rápido (Produção)

### Vercel (2 minutos):

```bash
npm install -g vercel
vercel
# Seguir instruções
```

**Resultado:** URL permanente como `https://meta-junto.vercel.app`

---

## ✅ Checklist de Testes

No celular, teste:

- [ ] Login/Cadastro
- [ ] Criar meta
- [ ] Fazer check-in
- [ ] Adicionar foto (câmera)
- [ ] Usar GPS
- [ ] Notificações
- [ ] Compartilhar meta
- [ ] Configurar API

---

## 🔧 Problemas Comuns

### ❌ Não acessa
- Verificar mesma rede Wi-Fi
- Verificar firewall
- Verificar IP correto

### ❌ GPS não funciona
- Usar ngrok (HTTPS) ou deploy
- GPS requer HTTPS em produção

### ❌ Fotos não funcionam
- Permitir permissão de câmera
- Usar Chrome ou Safari

---

## 📚 Guias Completos

- **Guia Completo:** [TESTE_NO_CELULAR.md](./TESTE_NO_CELULAR.md)
- **Guia Rápido:** [GUIA_RAPIDO_CELULAR.md](./GUIA_RAPIDO_CELULAR.md)
- **Instalação:** [INSTALACAO.md](./INSTALACAO.md)

---

## 💡 Dicas

1. Use **Wi-Fi** para melhor performance
2. **Chrome ou Safari** funcionam melhor
3. **Permita todas as permissões** quando solicitado
4. **Teste em modo claro/escuro**
5. **Compartilhe com amigos** para testar em grupo

---

**Boa sorte! 🚀**

