# 📱 Como Instalar e Testar no Celular

Este guia mostra como testar o app Meta Junto no seu celular.

## 🚀 Método 1: Acesso via Rede Local (Mais Fácil)

### Pré-requisitos
- Celular e computador na **mesma rede Wi-Fi**
- Node.js instalado no computador
- Navegador no celular (Chrome, Safari, etc.)

### Passo a Passo

#### 1. Descobrir o IP do seu computador

**Windows:**
```bash
# Abra o PowerShell ou CMD
ipconfig

# Procure por "IPv4 Address" ou "Endereço IPv4"
# Exemplo: 192.168.1.100
```

**Mac/Linux:**
```bash
# No Terminal
ifconfig

# Ou
ip addr show

# Procure por "inet" na interface Wi-Fi
# Exemplo: 192.168.1.100
```

#### 2. Configurar o Vite para aceitar conexões da rede

O arquivo `vite.config.ts` já está configurado para isso! Verifique se tem:

```typescript
server: {
  port: 3000,
  host: '0.0.0.0',  // Isso permite acesso da rede local
},
```

#### 3. Iniciar o servidor

```bash
npm run dev
```

Você verá algo como:
```
VITE v6.2.0  ready in 500 ms

➜  Local:   http://localhost:3000/
➜  Network: http://192.168.1.100:3000/
```

**Anote o endereço "Network"** (exemplo: `http://192.168.1.100:3000/`)

#### 4. Acessar no celular

1. Abra o navegador no celular
2. Digite o endereço Network (exemplo: `http://192.168.1.100:3000`)
3. O app deve carregar!

### ⚠️ Problemas Comuns

**Não consegue acessar:**
- Verifique se o celular e computador estão na mesma rede Wi-Fi
- Desative o firewall temporariamente para testar
- Verifique se o IP está correto
- Tente acessar de outro dispositivo na mesma rede primeiro

**Firewall bloqueando:**
- Windows: Permitir Node.js no Firewall
- Mac: Verificar configurações de segurança
- Linux: Verificar iptables/ufw

---

## 🌐 Método 2: Usar ngrok (Acesso de qualquer lugar)

Ngrok cria um túnel seguro para seu servidor local.

### 1. Instalar ngrok

**Windows:**
- Baixe de: https://ngrok.com/download
- Extraia o arquivo
- Adicione ao PATH ou use o caminho completo

**Mac:**
```bash
brew install ngrok
```

**Linux:**
```bash
# Baixe e instale
wget https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-linux-amd64.tgz
tar -xzf ngrok-v3-stable-linux-amd64.tgz
sudo mv ngrok /usr/local/bin
```

### 2. Criar conta (gratuita)

1. Acesse: https://dashboard.ngrok.com/signup
2. Crie uma conta gratuita
3. Copie seu authtoken da dashboard

### 3. Configurar ngrok

```bash
ngrok config add-authtoken SEU_AUTH_TOKEN_AQUI
```

### 4. Iniciar o app e ngrok

**Terminal 1 - Iniciar o app:**
```bash
npm run dev
```

**Terminal 2 - Iniciar ngrok:**
```bash
ngrok http 3000
```

Você verá algo como:
```
Forwarding   https://abc123.ngrok-free.app -> http://localhost:3000
```

### 5. Acessar no celular

1. Copie a URL do ngrok (exemplo: `https://abc123.ngrok-free.app`)
2. Abra no navegador do celular
3. Pronto!

### ✅ Vantagens do ngrok

- Funciona de qualquer lugar (não precisa mesma rede)
- HTTPS gratuito (necessário para GPS)
- Fácil de compartilhar com outros
- URL pública temporária

### ⚠️ Limitações da versão gratuita

- URL muda a cada reinício (a menos que use domínio personalizado)
- Limite de conexões simultâneas
- Banner do ngrok (pode ser removido com plano pago)

---

## 📦 Método 3: Build e Deploy (Produção)

### Opção A: Deploy no Vercel (Recomendado - Gratuito)

#### 1. Instalar Vercel CLI

```bash
npm install -g vercel
```

#### 2. Fazer build do projeto

```bash
npm run build
```

#### 3. Fazer deploy

```bash
# Na pasta do projeto
vercel

# Siga as instruções:
# - Faça login ou crie conta
# - Confirme as configurações
# - Aguarde o deploy
```

#### 4. Acessar

Você receberá uma URL como: `https://meta-junto.vercel.app`

#### 5. Configurar variáveis de ambiente (opcional)

```bash
vercel env add GEMINI_API_KEY
# Cole sua chave quando solicitado
```

**Ou via Dashboard:**
1. Acesse: https://vercel.com/dashboard
2. Selecione seu projeto
3. Vá em Settings → Environment Variables
4. Adicione `GEMINI_API_KEY`

### Opção B: Deploy no Netlify (Gratuito)

#### 1. Instalar Netlify CLI

```bash
npm install -g netlify-cli
```

#### 2. Fazer build

```bash
npm run build
```

#### 3. Fazer deploy

```bash
netlify deploy --prod
```

#### 4. Configurar variáveis de ambiente

```bash
netlify env:set GEMINI_API_KEY sua_chave_aqui
```

### Opção C: Servir build localmente

#### 1. Fazer build

```bash
npm run build
```

#### 2. Instalar servidor HTTP simples

```bash
npm install -g serve
```

#### 3. Servir a build

```bash
serve -s dist -l 3000 --host 0.0.0.0
```

#### 4. Acessar no celular

Use o mesmo método do Método 1, mas com a build de produção.

---

## 🔧 Configurações Adicionais

### Habilitar HTTPS local (para GPS funcionar)

O GPS requer HTTPS em produção. Para desenvolvimento local:

#### Opção 1: Usar ngrok (já cria HTTPS)

#### Opção 2: Certificado local com mkcert

**Instalar mkcert:**
```bash
# Windows (Chocolatey)
choco install mkcert

# Mac
brew install mkcert

# Linux
# Siga instruções em: https://github.com/FiloSottile/mkcert
```

**Configurar:**
```bash
mkcert -install
mkcert localhost 192.168.1.100
```

**Atualizar vite.config.ts:**
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';

export default defineConfig({
  server: {
    https: {
      key: fs.readFileSync('./localhost-key.pem'),
      cert: fs.readFileSync('./localhost.pem'),
    },
    port: 3000,
    host: '0.0.0.0',
  },
  // ... resto da configuração
});
```

### Ajustar configurações do Vite

Edite `vite.config.ts`:

```typescript
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',  // Permite acesso da rede
        strictPort: false, // Tenta outra porta se 3000 estiver ocupada
        // Para HTTPS local:
        // https: true,
      },
      // ... resto
    };
});
```

---

## 📱 Testar Funcionalidades no Celular

### ✅ O que funciona

- ✅ Interface responsiva
- ✅ Criação de metas
- ✅ Check-ins
- ✅ Upload de fotos (câmera do celular)
- ✅ GPS (requer HTTPS ou localhost)
- ✅ Notificações (requer permissão)
- ✅ Todas as funcionalidades básicas

### ⚠️ Requisitos para GPS

- **HTTPS** ou **localhost** (navegadores bloqueiam GPS em HTTP)
- **Permissão de localização** no navegador
- **GPS habilitado** no celular

### 📸 Testar Câmera

1. Vá para uma meta
2. Clique em "Fazer Check-in"
3. Clique no ícone de imagem
4. Escolha "Câmera" ou "Galeria"
5. Tire uma foto ou escolha da galeria
6. A foto aparecerá no preview

### 🗺️ Testar GPS

1. Crie uma meta com localização
2. Vá para a meta
3. Clique no ícone de localização
4. Permita acesso à localização
5. O sistema verificará se você está no local

### 🔔 Testar Notificações

1. Vá para Configurações
2. O navegador pedirá permissão
3. Permita notificações
4. Faça um check-in em uma meta compartilhada
5. Outros membros receberão notificação

---

## 🐛 Troubleshooting

### App não carrega no celular

**Verificar:**
- IP está correto?
- Celular e computador na mesma rede?
- Firewall bloqueando?
- Servidor está rodando?

**Solução:**
```bash
# Verificar se o servidor está acessível
# No computador, tente acessar: http://localhost:3000
# Se funcionar, o problema é a rede/firewall
```

### GPS não funciona

**Causa:** Navegadores bloqueiam GPS em HTTP (exceto localhost)

**Soluções:**
1. Usar ngrok (HTTPS automático)
2. Usar localhost (apenas no mesmo dispositivo)
3. Fazer deploy (Vercel/Netlify têm HTTPS)

### Fotos não carregam

**Verificar:**
- Permissão de câmera/galeria
- Tamanho da imagem (máx 5MB)
- Navegador suporta File API

### Notificações não funcionam

**Verificar:**
- Permissão concedida no navegador
- Navegador suporta Notifications API
- App está em HTTPS ou localhost

### Performance lenta

**Otimizações:**
- Usar build de produção (`npm run build`)
- Servir via CDN (Vercel/Netlify)
- Limitar tamanho de imagens
- Usar conexão Wi-Fi (não dados móveis)

---

## 🎯 Recomendações

### Para Desenvolvimento
- Use **Método 1** (rede local) para testes rápidos
- Use **ngrok** quando precisar testar GPS/HTTPS
- Teste em dispositivos reais, não apenas emuladores

### Para Produção
- Use **Vercel** ou **Netlify** (gratuito, HTTPS, CDN)
- Configure variáveis de ambiente
- Use domínio personalizado (opcional)

### Para Testes com Clientes
- Use **ngrok** para compartilhar URL temporária
- Ou faça **deploy** para URL permanente
- Configure chave da API antes de compartilhar

---

## 📞 Próximos Passos

1. ✅ Escolha um método acima
2. ✅ Configure o acesso
3. ✅ Teste no celular
4. ✅ Teste todas as funcionalidades
5. ✅ Compartilhe com outros para testar

**Boa sorte com os testes! 🚀**

