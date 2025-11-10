# 📱 Guia Rápido - Testar no Celular

## ⚡ Método Mais Rápido (5 minutos)

### 1. Descobrir o IP do computador

**Windows:**
- Abra PowerShell ou CMD
- Digite: `ipconfig`
- Procure por "IPv4 Address" (exemplo: `192.168.1.100`)

**Mac/Linux:**
- Abra Terminal
- Digite: `ifconfig` ou `ip addr show`
- Procure o IP da rede Wi-Fi (exemplo: `192.168.1.100`)

### 2. Iniciar o servidor

```bash
npm run dev
```

Você verá algo como:
```
➜  Network: http://192.168.1.100:3000/
```

### 3. Acessar no celular

1. **Certifique-se que o celular está na mesma rede Wi-Fi do computador**
2. Abra o navegador no celular (Chrome, Safari, etc.)
3. Digite o endereço Network que apareceu (exemplo: `http://192.168.1.100:3000`)
4. Pronto! O app deve abrir

### 4. Testar funcionalidades

- ✅ Criar conta / Fazer login
- ✅ Criar uma meta
- ✅ Fazer check-in com foto (use a câmera do celular!)
- ✅ Testar GPS (pode pedir permissão)
- ✅ Testar notificações (pode pedir permissão)

---

## 🌐 Método com ngrok (Acesso de qualquer lugar)

### Se você quer testar de qualquer lugar (não precisa mesma rede Wi-Fi):

#### 1. Instalar ngrok

**Windows:**
- Baixe: https://ngrok.com/download
- Extraia e adicione ao PATH

**Mac:**
```bash
brew install ngrok
```

#### 2. Criar conta gratuita

1. Acesse: https://dashboard.ngrok.com/signup
2. Crie conta
3. Copie o authtoken

#### 3. Configurar

```bash
ngrok config add-authtoken SEU_TOKEN_AQUI
```

#### 4. Iniciar

**Terminal 1:**
```bash
npm run dev
```

**Terminal 2:**
```bash
ngrok http 3000
```

Você verá uma URL como: `https://abc123.ngrok-free.app`

#### 5. Acessar no celular

1. Copie a URL do ngrok
2. Cole no navegador do celular
3. Pronto!

**Vantagem:** Funciona de qualquer lugar, tem HTTPS (GPS funciona melhor)

---

## 🔧 Solução de Problemas

### ❌ Não consegue acessar

**Verifique:**
- [ ] Celular e computador na mesma rede Wi-Fi?
- [ ] IP está correto?
- [ ] Servidor está rodando? (veja no terminal)
- [ ] Firewall não está bloqueando?

**Solução rápida:**
- Desative o firewall temporariamente para testar
- Tente acessar de outro dispositivo na mesma rede primeiro

### ❌ GPS não funciona

**Causa:** Navegadores bloqueiam GPS em HTTP

**Solução:**
- Use ngrok (tem HTTPS)
- Ou faça deploy no Vercel/Netlify (gratuito, com HTTPS)

### ❌ Fotos não funcionam

**Verifique:**
- Permissão de câmera/galeria concedida?
- Navegador suporta câmera? (Chrome, Safari, Firefox funcionam)

---

## 🚀 Deploy Rápido (Produção)

### Vercel (Recomendado - 2 minutos)

```bash
# 1. Instalar Vercel CLI
npm install -g vercel

# 2. Fazer deploy
vercel

# 3. Seguir instruções (fazer login, confirmar)
# 4. Pronto! Você terá uma URL pública
```

**URL será algo como:** `https://meta-junto.vercel.app`

**Vantagens:**
- ✅ HTTPS (GPS funciona)
- ✅ Gratuito
- ✅ URL permanente
- ✅ Deploy automático

---

## 📝 Checklist de Testes

Teste estas funcionalidades no celular:

- [ ] Login/Cadastro
- [ ] Criar meta
- [ ] Fazer check-in
- [ ] Adicionar foto (câmera)
- [ ] Usar GPS (localização)
- [ ] Receber notificações
- [ ] Compartilhar meta
- [ ] Arquivar meta
- [ ] Gerar PDF
- [ ] Configurar chave da API
- [ ] Usar sugestões de IA

---

## 💡 Dicas

1. **Use Wi-Fi** para melhor performance
2. **Chrome ou Safari** funcionam melhor
3. **Permita todas as permissões** quando solicitado
4. **Teste em modo claro/escuro** (o app tem tema escuro)
5. **Compartilhe com amigos** para testar funcionalidades em grupo

---

## 🆘 Precisa de Ajuda?

1. Verifique se todas as dependências estão instaladas: `npm install`
2. Verifique se o servidor está rodando: `npm run dev`
3. Verifique o IP: `ipconfig` (Windows) ou `ifconfig` (Mac/Linux)
4. Tente acessar de outro dispositivo na mesma rede
5. Verifique o firewall

**Boa sorte! 🚀**

