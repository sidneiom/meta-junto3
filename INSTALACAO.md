# 📦 Guia de Instalação - Meta Junto

## Pré-requisitos

- **Node.js** 18 ou superior ([Download](https://nodejs.org/))
- **npm** (vem com Node.js) ou **yarn**

## Passo a Passo

### 1. Instalar Dependências

Abra o terminal na pasta do projeto e execute:

```bash
npm install
```

Isso irá instalar todas as dependências necessárias do projeto.

### 2. Configurar Chave da API (Opcional)

A chave da API Gemini é **opcional**. O app funciona sem ela, mas você não terá acesso às funcionalidades de IA.

**Opção A: Configurar no App (Recomendado)**
1. Execute o app: `npm run dev`
2. Faça login
3. Vá para **Configurações** (no menu)
4. Siga as instruções na tela para obter e configurar sua chave

**Opção B: Configurar via Arquivo**
1. Crie/edite o arquivo `.env.local` na raiz do projeto
2. Adicione sua chave:
   ```env
   GEMINI_API_KEY=sua_chave_aqui
   VITE_GEMINI_API_KEY=sua_chave_aqui
   ```

### 3. Iniciar o Aplicativo

```bash
npm run dev
```

O app estará disponível em: **http://localhost:3000**

## 🔑 Como Obter a Chave da API Gemini

### Passo 1: Acesse o Google AI Studio

- **URL Principal**: https://aistudio.google.com/app/apikey
- **URL Alternativa**: https://makersuite.google.com/app/apikey

### Passo 2: Faça Login

- Use sua conta Google (pessoal ou corporativa)
- Se não tiver uma conta, crie uma em: https://accounts.google.com/signup

### Passo 3: Crie uma Chave API

1. Clique no botão **"Create API Key"** ou **"Criar chave de API"**
2. Selecione um projeto Google Cloud:
   - Se você já tem um projeto, selecione-o
   - Se não tem, clique em **"Create Project"** e crie um novo
3. A chave será gerada automaticamente
4. **Copie a chave** (ela só aparece uma vez!)

### Passo 4: Configure no App

1. Abra o app Meta Junto
2. Vá para **Configurações** (menu superior)
3. Cole a chave no campo "Chave da API Gemini"
4. Clique em **"Testar"** para verificar se está funcionando
5. Clique em **"Salvar"**

### Importante

- ✅ A chave é **gratuita** para uso pessoal (com limites)
- ✅ A chave é armazenada **apenas no seu navegador**
- ✅ Não é compartilhada com outros usuários
- ⚠️ **Não compartilhe** sua chave com outras pessoas
- ⚠️ Se suspeitar que foi comprometida, gere uma nova

## 🚀 Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev          # Inicia servidor de desenvolvimento (porta 3000)

# Produção
npm run build        # Cria build de produção
npm run preview      # Preview da build de produção
```

## ✅ Verificar se Está Funcionando

1. Abra o app no navegador
2. Crie uma conta ou faça login
3. Vá para **Criar Nova Meta**
4. Clique no botão **"💡 IA"** ao lado do campo "Nome da Meta"
5. Se aparecerem sugestões, a API está funcionando!

## 🐛 Problemas Comuns

### Erro: "Cannot find module"
```bash
# Limpe o cache e reinstale
rm -rf node_modules package-lock.json
npm install
```

### Porta 3000 já está em uso
```bash
# Use outra porta
npm run dev -- --port 3001
```

### Chave da API não funciona
- Verifique se copiou a chave completa (sem espaços)
- Teste a chave na página de Configurações
- Verifique se a chave está ativa no Google AI Studio
- Gere uma nova chave se necessário

### Erro de permissões (Windows)
- Execute o terminal como Administrador
- Ou use PowerShell com permissões adequadas

## 📝 Notas

- O app funciona **offline** após o carregamento inicial
- Dados são salvos no **localStorage** do navegador
- A chave da API é **opcional** - o app funciona sem ela
- Para produção, considere usar um backend (Firebase, Supabase, etc.)

## 🆘 Precisa de Ajuda?

1. Verifique se todas as dependências foram instaladas
2. Verifique se o Node.js está atualizado
3. Limpe o cache do navegador
4. Verifique a console do navegador (F12) para erros

## 📄 Próximos Passos

Após instalar:
1. ✅ Crie uma conta
2. ✅ Configure a chave da API (opcional)
3. ✅ Crie sua primeira meta
4. ✅ Convide amigos para suas metas!

---

**Boa sorte com suas metas! 🎯**

