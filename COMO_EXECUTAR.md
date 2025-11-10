# 💻 Como Executar no Computador

Guia passo a passo para executar o Meta Junto no seu computador.

## 📋 Pré-requisitos

Antes de começar, você precisa ter instalado:

- **Node.js** 18 ou superior
- **npm** (vem com Node.js)

### Verificar se está instalado

Abra o terminal (PowerShell, CMD ou Terminal) e digite:

```bash
node --version
npm --version
```

Se aparecerem os números das versões, está instalado! ✅

### Se não estiver instalado

**Windows:**
1. Acesse: https://nodejs.org/
2. Baixe a versão LTS (recomendada)
3. Instale executando o arquivo baixado
4. Siga as instruções do instalador

**Mac:**
```bash
# Usando Homebrew
brew install node

# Ou baixe do site: https://nodejs.org/
```

**Linux:**
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install nodejs npm

# Ou baixe do site: https://nodejs.org/
```

---

## 🚀 Passo a Passo

### 1. Abrir o Terminal

**Windows:**
- Pressione `Win + R`
- Digite `cmd` ou `powershell`
- Pressione Enter
- Ou clique com botão direito na pasta e selecione "Abrir Terminal aqui"

**Mac:**
- Pressione `Cmd + Espaço`
- Digite "Terminal"
- Pressione Enter

**Linux:**
- Pressione `Ctrl + Alt + T`
- Ou procure por "Terminal" no menu

### 2. Navegar até a pasta do projeto

```bash
cd "C:\Users\C.SIDEO\OneDrive - Ternium\Escritorio\meta-junto"
```

**Ou:**
- Abra a pasta do projeto no Explorador de Arquivos
- Clique com botão direito na pasta
- Selecione "Abrir Terminal aqui" ou "Abrir PowerShell aqui"

### 3. Instalar dependências

```bash
npm install
```

Isso vai instalar todas as bibliotecas necessárias. Pode levar alguns minutos na primeira vez.

**Você verá algo como:**
```
added 150 packages in 2m
```

### 4. Iniciar o servidor

```bash
npm run dev
```

**Você verá algo como:**
```
VITE v6.2.0  ready in 500 ms

➜  Local:   http://localhost:3000/
➜  Network: http://192.168.1.100:3000/

➜  press h to show help
➜  press r to restart
➜  press u to show server url
➜  press o to open in browser
➜  press c to clear console
➜  press q to quit
```

### 5. Abrir no navegador

**Opção 1: Automático**
- Pressione `o` no terminal para abrir automaticamente

**Opção 2: Manual**
- Abra seu navegador (Chrome, Firefox, Edge, etc.)
- Digite: `http://localhost:3000`
- Pressione Enter

### 6. Pronto! 🎉

O app deve abrir no navegador. Você verá a tela de splash e depois a tela de login.

---

## 🎯 Primeiros Passos

### Criar uma conta

1. Na tela de login, clique em "Cadastre-se"
2. Preencha:
   - Nome completo
   - Email
   - Senha
3. Clique em "Cadastrar"

### Fazer login

1. Digite seu email e senha
2. Clique em "Entrar"

### Testar funcionalidades

- ✅ Criar uma meta
- ✅ Fazer check-in
- ✅ Adicionar foto
- ✅ Configurar chave da API (opcional)
- ✅ Testar todas as funcionalidades

---

## 🔧 Comandos Úteis

### Parar o servidor

No terminal onde o servidor está rodando:
- Pressione `Ctrl + C`

### Reiniciar o servidor

No terminal:
- Pressione `r` para reiniciar

### Ver ajuda

No terminal:
- Pressione `h` para ver ajuda

### Limpar console

No terminal:
- Pressione `c` para limpar

---

## ⚙️ Configurações Opcionais

### Configurar chave da API Gemini

**Opção 1: No app (Recomendado)**
1. Faça login
2. Vá para "Configurações"
3. Siga as instruções para obter a chave
4. Cole a chave e salve

**Opção 2: Via arquivo**
1. Crie/edite o arquivo `.env.local` na raiz do projeto
2. Adicione:
   ```env
   GEMINI_API_KEY=sua_chave_aqui
   VITE_GEMINI_API_KEY=sua_chave_aqui
   ```
3. Reinicie o servidor (`Ctrl + C` e depois `npm run dev`)

---

## 🐛 Problemas Comuns

### Erro: "Cannot find module"

**Solução:**
```bash
# Limpar cache e reinstalar
rm -rf node_modules package-lock.json
npm install
```

**Windows:**
```bash
# Limpar cache e reinstalar
rmdir /s /q node_modules
del package-lock.json
npm install
```

### Erro: "Port 3000 is already in use"

**Solução 1:** Parar o processo que está usando a porta
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3000 | xargs kill
```

**Solução 2:** Usar outra porta
```bash
# Edite vite.config.ts e mude a porta
# Ou use:
npm run dev -- --port 3001
```

### Erro: "npm não é reconhecido"

**Causa:** Node.js não está instalado ou não está no PATH

**Solução:**
1. Reinstale Node.js
2. Reinicie o terminal
3. Verifique: `npm --version`

### App não carrega no navegador

**Verificar:**
- [ ] Servidor está rodando? (veja o terminal)
- [ ] URL está correta? (`http://localhost:3000`)
- [ ] Porta está livre?
- [ ] Firewall não está bloqueando?

**Solução:**
- Verifique o terminal para mensagens de erro
- Tente acessar `http://127.0.0.1:3000`
- Verifique o firewall

### Erro de permissão (Mac/Linux)

**Solução:**
```bash
# Dar permissão de execução
chmod +x node_modules/.bin/*
```

---

## 📝 Estrutura do Projeto

```
meta-junto/
├── node_modules/          # Dependências (não editar)
├── pages/                 # Páginas do app
├── components/            # Componentes React
├── context/               # Context API
├── services/              # Serviços (API, storage, etc.)
├── types.ts               # Tipos TypeScript
├── index.html             # HTML principal
├── index.tsx              # Entry point
├── vite.config.ts         # Configuração do Vite
├── package.json           # Dependências e scripts
└── .env.local             # Variáveis de ambiente (criar se necessário)
```

---

## 🚀 Scripts Disponíveis

### Desenvolvimento

```bash
npm run dev          # Inicia servidor de desenvolvimento
```

### Produção

```bash
npm run build        # Cria build de produção
npm run preview      # Preview da build de produção
```

---

## 💡 Dicas

1. **Mantenha o terminal aberto** enquanto usa o app
2. **Não feche o terminal** - isso para o servidor
3. **Salve arquivos** - o Vite recarrega automaticamente
4. **Veja o console** do navegador (F12) para erros
5. **Use Chrome ou Edge** para melhor compatibilidade

---

## 🆘 Precisa de Ajuda?

### Verificar logs

**No terminal:**
- Veja mensagens de erro
- Verifique se o servidor está rodando

**No navegador:**
- Pressione `F12` para abrir DevTools
- Vá na aba "Console" para ver erros
- Vá na aba "Network" para ver requisições

### Comandos de diagnóstico

```bash
# Verificar versão do Node.js
node --version

# Verificar versão do npm
npm --version

# Verificar dependências instaladas
npm list --depth=0

# Limpar cache do npm
npm cache clean --force

# Reinstalar dependências
rm -rf node_modules package-lock.json
npm install
```

---

## ✅ Checklist

Antes de executar, verifique:

- [ ] Node.js instalado (`node --version`)
- [ ] npm instalado (`npm --version`)
- [ ] Pasta do projeto aberta no terminal
- [ ] Dependências instaladas (`npm install`)
- [ ] Servidor rodando (`npm run dev`)
- [ ] Navegador aberto em `http://localhost:3000`

---

## 🎉 Pronto!

Agora você pode:

1. ✅ Executar o app no computador
2. ✅ Testar todas as funcionalidades
3. ✅ Desenvolver novas features
4. ✅ Testar no celular (mesma rede Wi-Fi)

**Boa sorte! 🚀**

---

## 📚 Próximos Passos

- **Testar no celular:** Veja [TESTE_NO_CELULAR.md](./TESTE_NO_CELULAR.md)
- **Configurar API:** Veja [INSTALACAO.md](./INSTALACAO.md)
- **Deploy:** Veja [TESTE_NO_CELULAR.md](./TESTE_NO_CELULAR.md) - Seção Deploy

---

**Dúvidas? Consulte a documentação ou verifique os logs do terminal!**

