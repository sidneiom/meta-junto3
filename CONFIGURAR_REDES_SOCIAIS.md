# 🔐 Como Configurar Login com Redes Sociais

Este guia mostra como configurar o login com Google, Facebook e Apple (iOS).

## 📋 Pré-requisitos

- Conta Google, Facebook ou Apple Developer
- Acesso ao projeto no console de cada plataforma

---

## 🔵 Google Sign-In

### 1. Criar Projeto no Google Cloud Console

1. Acesse: https://console.cloud.google.com/
2. Crie um novo projeto ou selecione um existente
3. Vá para **APIs & Services** → **Credentials**

### 2. Criar OAuth 2.0 Client ID

1. Clique em **Create Credentials** → **OAuth client ID**
2. Se necessário, configure a tela de consentimento OAuth
3. Selecione **Web application**
4. Configure:
   - **Name**: Meta Junto
   - **Authorized JavaScript origins**: 
     - `http://localhost:3000` (desenvolvimento)
     - `https://seu-dominio.com` (produção)
   - **Authorized redirect URIs**:
     - `http://localhost:3000` (desenvolvimento)
     - `https://seu-dominio.com` (produção)
5. Clique em **Create**
6. **Copie o Client ID**

### 3. Configurar no App

**Opção 1: Via arquivo .env.local**
```env
VITE_GOOGLE_CLIENT_ID=seu_client_id_aqui
```

**Opção 2: Via Configurações no App**
1. Vá para **Configurações**
2. Adicione o Client ID do Google
3. Salve

### 4. Testar

1. Faça login no app
2. Clique em **Continuar com Google**
3. Selecione sua conta Google
4. Autorize o app
5. Pronto!

---

## 🔵 Facebook Login

### 1. Criar App no Facebook Developers

1. Acesse: https://developers.facebook.com/
2. Clique em **My Apps** → **Create App**
3. Selecione **Consumer** ou **Business**
4. Preencha:
   - **App Name**: Meta Junto
   - **App Contact Email**: seu email
5. Clique em **Create App**

### 2. Configurar Facebook Login

1. No dashboard do app, vá para **Add Product**
2. Adicione **Facebook Login**
3. Vá para **Settings** → **Basic**
4. Configure:
   - **App Domains**: `localhost` (dev), `seu-dominio.com` (prod)
   - **Privacy Policy URL**: sua URL de privacidade
   - **Terms of Service URL**: sua URL de termos
5. Vá para **Settings** → **Facebook Login** → **Settings**
6. Configure:
   - **Valid OAuth Redirect URIs**:
     - `http://localhost:3000` (desenvolvimento)
     - `https://seu-dominio.com` (produção)
7. **Copie o App ID**

### 3. Configurar no App

**Opção 1: Via arquivo .env.local**
```env
VITE_FACEBOOK_APP_ID=seu_app_id_aqui
```

**Opção 2: Via Configurações no App**
1. Vá para **Configurações**
2. Adicione o App ID do Facebook
3. Salve

### 4. Atualizar HTML

O script do Facebook já está no `index.html`. Certifique-se de que o App ID está configurado.

### 5. Testar

1. Faça login no app
2. Clique em **Continuar com Facebook**
3. Autorize o app
4. Pronto!

---

## 🍎 Apple Sign In (iOS/Mac)

### 1. Criar App ID no Apple Developer

1. Acesse: https://developer.apple.com/
2. Vá para **Certificates, Identifiers & Profiles**
3. Clique em **Identifiers** → **+**
4. Selecione **App IDs** → **Continue**
5. Selecione **App** → **Continue**
6. Preencha:
   - **Description**: Meta Junto
   - **Bundle ID**: com.example.metajunto (ou seu ID)
7. Marque **Sign In with Apple**
8. Clique em **Continue** → **Register**

### 2. Criar Service ID

1. Vá para **Identifiers** → **+**
2. Selecione **Services IDs** → **Continue**
3. Preencha:
   - **Description**: Meta Junto Web
   - **Identifier**: com.example.metajunto.web
4. Marque **Sign In with Apple**
5. Clique em **Configure**
6. Configure:
   - **Primary App ID**: Selecione o App ID criado
   - **Domains and Subdomains**: `localhost` (dev), `seu-dominio.com` (prod)
   - **Return URLs**:
     - `http://localhost:3000` (desenvolvimento)
     - `https://seu-dominio.com` (produção)
7. Clique em **Save** → **Continue** → **Register**

### 3. Criar Key para Sign In with Apple

1. Vá para **Keys** → **+**
2. Preencha:
   - **Key Name**: Meta Junto Apple Key
3. Marque **Sign In with Apple**
4. Clique em **Configure**
5. Selecione o **Primary App ID**
6. Clique em **Save** → **Continue** → **Register**
7. **Baixe a chave** (só aparece uma vez!)
8. **Anote o Key ID**

### 4. Configurar no App

**Opção 1: Via arquivo .env.local**
```env
VITE_APPLE_CLIENT_ID=com.example.metajunto.web
VITE_APPLE_KEY_ID=sua_key_id
VITE_APPLE_TEAM_ID=seu_team_id
```

**Opção 2: Via Configurações no App**
1. Vá para **Configurações**
2. Adicione o Client ID da Apple
3. Salve

### 5. Testar

1. Use um dispositivo Apple (iPhone, iPad, Mac) ou Safari
2. Faça login no app
3. Clique em **Continuar com Apple**
4. Use Face ID, Touch ID ou senha
5. Pronto!

**Nota:** Apple Sign In funciona melhor em dispositivos Apple e Safari.

---

## ⚙️ Configuração Completa no .env.local

```env
# Google
VITE_GOOGLE_CLIENT_ID=seu_google_client_id_aqui

# Facebook
VITE_FACEBOOK_APP_ID=seu_facebook_app_id_aqui

# Apple
VITE_APPLE_CLIENT_ID=com.example.metajunto.web
VITE_APPLE_KEY_ID=sua_key_id
VITE_APPLE_TEAM_ID=seu_team_id

# Gemini (opcional)
GEMINI_API_KEY=sua_chave_gemini
VITE_GEMINI_API_KEY=sua_chave_gemini
```

---

## 🧪 Testar Login Social

### Google

1. Clique em **Continuar com Google**
2. Selecione sua conta
3. Autorize o app
4. Você será redirecionado para o app

### Facebook

1. Clique em **Continuar com Facebook**
2. Autorize o app
3. Você será redirecionado para o app

### Apple

1. Clique em **Continuar com Apple**
2. Use Face ID, Touch ID ou senha
3. Autorize o app
4. Você será redirecionado para o app

---

## ⚠️ Importante

### Segurança

- ✅ **Nunca compartilhe** suas chaves/IDs
- ✅ Use variáveis de ambiente
- ✅ Não commite `.env.local` no Git
- ✅ Use HTTPS em produção

### Limitações

- **Google**: Funciona em todos os navegadores
- **Facebook**: Funciona em todos os navegadores
- **Apple**: Funciona melhor em dispositivos Apple e Safari

### Produção

Para produção, você precisa:

1. **Configurar domínios** nos consoles de cada plataforma
2. **Usar HTTPS** (obrigatório para Apple)
3. **Configurar redirect URIs** corretos
4. **Testar em dispositivos reais**

---

## 🐛 Problemas Comuns

### Google: "Error 400: redirect_uri_mismatch"

**Solução:** Adicione a URL correta em **Authorized redirect URIs** no Google Cloud Console

### Facebook: "App Not Setup"

**Solução:** 
- Certifique-se de que o Facebook Login está ativado
- Verifique se o App ID está correto
- Verifique se o domínio está configurado

### Apple: "Invalid Client"

**Solução:**
- Verifique se o Client ID está correto
- Verifique se o Service ID está configurado
- Certifique-se de usar HTTPS em produção

### Apple: Não aparece o botão

**Solução:**
- Apple Sign In só aparece em dispositivos Apple ou Safari
- Verifique se o script da Apple foi carregado
- Verifique o console do navegador para erros

---

## 📚 Recursos

- **Google**: https://developers.google.com/identity/sign-in/web
- **Facebook**: https://developers.facebook.com/docs/facebook-login/
- **Apple**: https://developer.apple.com/sign-in-with-apple/

---

## ✅ Checklist

- [ ] Google Client ID configurado
- [ ] Facebook App ID configurado
- [ ] Apple Client ID configurado (opcional, para iOS)
- [ ] URLs de redirect configuradas
- [ ] Testado em desenvolvimento
- [ ] Configurado para produção (quando necessário)

---

**Pronto! Agora você pode fazer login com redes sociais! 🎉**

