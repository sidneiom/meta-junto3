# Meta Junto - Aplicativo de Metas em Equipe

Aplicativo para criar e gerenciar metas pessoais e em grupo, com suporte a check-ins, fotos, localização GPS e integração com IA.

## 📦 Instalação e Execução

### Pré-requisitos

- Node.js 18 ou superior ([Download](https://nodejs.org/))
- npm (vem com Node.js)

### Passos para Instalação

1. **Abra o terminal na pasta do projeto**
   
   **Windows:**
   - Clique com botão direito na pasta → "Abrir Terminal aqui"
   - Ou abra PowerShell/CMD e navegue até a pasta

   **Mac/Linux:**
   - Abra Terminal e navegue até a pasta
   - Ou: `cd "caminho/para/meta-junto"`

2. **Instale as dependências**
   ```bash
   npm install
   ```
   ⏱️ Isso pode levar alguns minutos na primeira vez

3. **Inicie o servidor**
   ```bash
   npm run dev
   ```

4. **Acesse o aplicativo**
   
   - O navegador deve abrir automaticamente
   - Ou acesse manualmente: `http://localhost:3000`
   - Você verá no terminal: `➜  Local:   http://localhost:3000/`

5. **Pronto! 🎉**
   
   O app está rodando! Você pode criar uma conta e começar a usar.

### 📖 Guia Completo

Para um guia detalhado com soluções de problemas, veja: **[COMO_EXECUTAR.md](./COMO_EXECUTAR.md)**

## 🔑 Como Obter a Chave da API Gemini (Google AI)

A chave da API Gemini é necessária para usar as funcionalidades de IA (sugestões de metas, análises, etc.).

### Método 1: Configurar no Aplicativo (Recomendado)

1. Faça login no aplicativo
2. Vá para **Perfil** → **Configurações**
3. Clique em **Configurar Chave da API Gemini**
4. Siga as instruções na tela para obter sua chave
5. Cole a chave no campo e salve

### Método 2: Obter Manualmente

1. **Acesse o Google AI Studio**
   - Vá para: https://makersuite.google.com/app/apikey
   - Ou: https://aistudio.google.com/app/apikey

2. **Faça login com sua conta Google**
   - Use sua conta Google pessoal ou corporativa

3. **Crie uma nova chave API**
   - Clique em "Create API Key" ou "Criar chave de API"
   - Selecione um projeto Google Cloud (ou crie um novo)
   - A chave será gerada automaticamente

4. **Copie a chave**
   - Clique no botão de copiar ao lado da chave
   - **Importante:** Mantenha a chave segura e não a compartilhe

5. **Configure no aplicativo**
   - Vá para Configurações no app
   - Cole a chave no campo
   - Clique em Salvar

### Importante sobre a Chave

- ✅ A chave é armazenada apenas no seu navegador (localStorage)
- ✅ Não é compartilhada com outros usuários
- ✅ Você pode alterá-la a qualquer momento
- ⚠️ Não compartilhe sua chave com outras pessoas
- ⚠️ Se suspeitar que sua chave foi comprometida, gere uma nova no Google AI Studio

## 🚀 Scripts Disponíveis

- `npm run dev` - Inicia o servidor de desenvolvimento
- `npm run build` - Cria uma build de produção
- `npm run preview` - Preview da build de produção

## 📱 Testar no Celular

Para testar no celular, veja o guia completo: **[TESTE_NO_CELULAR.md](./TESTE_NO_CELULAR.md)**

**Método rápido:**
1. Descubra o IP do seu computador (`ipconfig` no Windows, `ifconfig` no Mac/Linux)
2. Inicie o servidor: `npm run dev`
3. Anote o endereço "Network" que aparece (ex: `http://192.168.1.100:3000`)
4. Acesse esse endereço no navegador do celular (mesma rede Wi-Fi)
5. Pronto!

## 📱 Funcionalidades

- ✅ Criação de metas pessoais e em grupo
- ✅ Check-ins com foto e localização GPS
- ✅ Sistema de tarefas/itens para metas
- ✅ Notificações push
- ✅ Geração de PDF para metas arquivadas
- ✅ Integração com IA para sugestões de metas
- ✅ Autenticação segura com hash de senhas
- ✅ Persistência de dados no navegador

## 🔒 Segurança

- Senhas são armazenadas com hash SHA-256
- Dados são armazenados localmente no navegador
- Chaves de API são armazenadas apenas no navegador do usuário
- Nenhum dado é enviado para servidores externos (exceto APIs configuradas)

## 📝 Notas

- O aplicativo funciona completamente offline após o carregamento inicial
- Dados são salvos no localStorage do navegador
- Para produção, considere migrar para um backend (Firebase, Supabase, etc.)
- A chave da API Gemini é opcional - o app funciona sem ela, mas sem funcionalidades de IA

## 🐛 Problemas Comuns

### A chave da API não funciona
- Verifique se copiou a chave completa
- Certifique-se de que não há espaços extras
- Verifique se a chave está ativa no Google AI Studio
- Tente gerar uma nova chave

### Erro ao fazer login
- Verifique se o email e senha estão corretos
- Tente criar uma nova conta
- Limpe o cache do navegador se necessário

### Localização não funciona
- Verifique as permissões do navegador
- Use HTTPS (necessário para Geolocation API)
- Alguns navegadores bloqueiam localização em HTTP

## 📄 Licença

Este projeto é mantido para fins educacionais e de demonstração.
