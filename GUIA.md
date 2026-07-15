# Guia: Pôr o Bot da Stickers Moz a Funcionar

Este guia não exige que saibas programar. Vais só criar contas, copiar
e colar informações. Segue os passos por ordem.

---

## Parte 1 — Criar uma conta no GitHub (guarda o código)

1. Vai a https://github.com e cria uma conta gratuita.
2. Depois de criares a conta, clica no botão verde **"New"** (ou
   **"New repository"**) para criar um novo repositório.
3. Dá o nome `stickers-moz-bot`, deixa como **Public** ou **Private**
   (tanto faz), e clica em **"Create repository"**.
4. Na página do repositório, clica em **"uploading an existing file"**
   (ou "Add file" → "Upload files").
5. Arrasta os 3 ficheiros que te enviei (`server.js`, `package.json`,
   este `GUIA.md`) para essa página e clica em **"Commit changes"**.

Agora o teu código está guardado no GitHub.

---

## Parte 2 — Criar conta na Anthropic (para usar a IA)

1. Vai a https://console.anthropic.com e cria uma conta.
2. Vai a **"API Keys"** no menu e clica em **"Create Key"**.
3. Copia essa chave (começa por `sk-ant-...`) e guarda-a num sítio
   seguro — vais precisar dela já a seguir. **Nunca partilhes esta
   chave com ninguém.**
4. Vais precisar de adicionar crédito à conta (secção "Billing") —
   o custo por conversa é muito baixo (poucos cêntimos).

---

## Parte 3 — Publicar o servidor no Render (gratuito)

1. Vai a https://render.com e cria uma conta (podes usar a conta do
   GitHub para entrar mais rápido).
2. No painel do Render, clica em **"New +"** → **"Web Service"**.
3. Escolhe **"Build and deploy from a Git repository"** e liga a tua
   conta do GitHub.
4. Seleciona o repositório `stickers-moz-bot` que criaste na Parte 1.
5. Nas definições, confirma:
   - **Name:** stickers-moz-bot (ou o que preferires)
   - **Region:** a mais próxima de Moçambique (ex: Frankfurt)
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
6. Antes de clicar em "Create", desce até **"Environment Variables"**
   e adiciona:
   - Key: `ANTHROPIC_API_KEY` → Value: (cola a chave que guardaste na
     Parte 2)
7. Clica em **"Create Web Service"**. O Render vai instalar tudo
   automaticamente — demora 2 a 5 minutos.
8. Quando terminar, vais ver um endereço tipo:
   `https://stickers-moz-bot.onrender.com`
   Guarda este endereço.

---

## Parte 4 — Ligar ao Twilio

1. Volta à consola do Twilio (onde testaste o sandbox).
2. Vai a **Messaging → Try it out → Send a WhatsApp message** →
   **Sandbox settings**.
3. No campo **"When a message comes in"**, cola o endereço do Render
   seguido de `/whatsapp`, por exemplo:
   `https://stickers-moz-bot.onrender.com/whatsapp`
4. Confirma que o método está definido como **HTTP POST**.
5. Clica em **Save**.

---

## Parte 5 — Testar

1. No teu WhatsApp, envia uma mensagem para o número do sandbox do
   Twilio (o mesmo que usaste antes, com o código "join ...").
2. Pergunta algo como "Quanto custam 50 stickers de 5cm?"
3. Em poucos segundos deves receber uma resposta automática com a
   informação correta do catálogo.

---

## Notas importantes

- **Plano gratuito do Render "dorme" após 15 minutos sem uso** — a
  primeira mensagem depois de um período de inatividade pode demorar
  uns segundos extra a responder. Isto é normal no plano gratuito.
- Se quiseres mudar preços ou informações da loja, edita o ficheiro
  `server.js` no GitHub (a parte "INFORMAÇÃO DA LOJA") e o Render
  atualiza automaticamente.
- Isto ainda está a usar o **sandbox** do Twilio (número de teste).
  Quando estiveres satisfeito com os testes, o próximo passo é
  registar o número oficial da Stickers Moz no Twilio (opção
  "Register your own WhatsApp Sender" que já viste na consola).
- Se em algum passo algo não aparecer como neste guia, tira um print
  e mostra-me — a interface dos sites muda com frequência.
