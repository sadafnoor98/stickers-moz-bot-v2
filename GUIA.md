# Guia de Instalação e Uso do Bot WhatsApp - Stickers Moz

## Pré-requisitos
- Conta GitHub (https://github.com)
- Conta Twilio (https://www.twilio.com)
- Conta Anthropic (https://console.anthropic.com)
- Conta Render (https://render.com)
- Chave API da Anthropic com créditos

---

## PARTE 1: Configurar o Repositório GitHub

1. Vai a https://github.com
2. Clica em **"New"** para criar um novo repositório
3. Nome do repositório: `stickers-moz-bot-v2`
4. Escolhe **"Public"** ou **"Private"** (tanto faz)
5. Clica em **"Create repository"**

**Upload dos ficheiros:**
- Na página do repositório, clica em **"Add file"** → **"Upload files"**
- Arrasta ou seleciona os 3 ficheiros:
  - `server.js` (corrigido)
  - `package.json`
  - `GUIA.md` (este ficheiro)
- Clica em **"Commit changes"**

---

## PARTE 2: Configurar a Chave da Anthropic

1. Vai a https://console.anthropic.com
2. Clica em **"API Keys"** (no menu esquerdo)
3. Clica em **"Create Key"** e dá um nome
4. **Copia a chave completa** (começa com `sk-ant-`)
5. Guarda a chave num sítio seguro (vais precisar)

**Adicionar créditos:**
- Na consola, vai a **"Settings"** → **"Billing"**
- Clica em **"Add Funds"** ou **"Buy credits"**
- Adiciona crédito (mínimo $5 é suficiente)

---

## PARTE 3: Configurar o Render

1. Vai a https://render.com
2. Clica em **"New Web Service"**
3. Conecta o teu repositório GitHub (`stickers-moz-bot-v2`)

**Configuração:**
- **Name:** `stickers-moz-bot` (ou outro nome que preferir)
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Instance Type:** `Free`

**Environment Variables:**
- Clica em **"Add Environment Variable"**
- Key: `ANTHROPIC_API_KEY`
- Value: (cola a chave que copiaste)
- Clica em **"Save"** ou **"Deploy"**

Espera até que o status ficar **"Live"** (verde).

---

## PARTE 4: Configurar o Twilio

1. Vai a https://console.twilio.com
2. Clica em **"Messaging"** → **"Try it out"** → **"Send a WhatsApp message"**
3. Clica na aba **"Sandbox"** (para testes)

**Configurar a URL do bot:**
- Na secção **"Sandbox settings"**
- Campo **"When a message comes in":** cola
  ```
  https://stickers-moz-bot-v2.onrender.com/whatsapp
  ```
- Método: **HTTP POST**
- Clica em **"Save"**

**Para testar:**
- Envia "join lift-him" para +1 415 523 8886 para ativar o sandbox
- Depois envia uma mensagem de teste: "Quanto custam 50 stickers de 5cm?"
- O bot deve responder com o preço (750mt)

---

## PARTE 5: Usar o Número Real (Quando Estiver Pronto)

1. Na consola do Twilio, clica em **"Register your own WhatsApp Sender"**
2. Segue os passos para registar o número 857 927 386
3. Depois de aprovado pelo WhatsApp, atualiza a URL do Twilio para apontar para o número real
4. O bot vai começar a receber mensagens de clientes reais

---

## Troubleshooting

**Bot não responde:**
- Verifica se o servidor Render está "Live" (verde)
- Vê os Logs no Render (pode estar a acordar após 15min de inatividade)
- Confirma que a chave da Anthropic está configurada corretamente
- Verifica se tem créditos na Anthropic

**Erro de módulo não encontrado:**
- Vai ao Render e redeploy (clica em "Manual Deploy")
- Confirma que o `package.json` está correto

**Mensagens não chegam ao bot:**
- Vai ao Twilio e confirma a URL do webhook está correta
- Testa a ligação clicando em "Test"

---

## Informações da Loja

**Endereço:** Av. 24 de Julho, Nº 1890 (ao lado da Zaha Baby Shop)
**Contacto:** 857 927 386 (WhatsApp) | @S_Stickers_Moz (Instagram)
**Pagamento:** M-Pesa, e-Mola, BIM (100% antecipado)
**Entrega:** Com custo adicional ou levantamento na loja

---

## Catálogo Rápido

**Stickers (50un):** 100mt a 1050mt (consoante tamanho)
**Name Labels:** 300mt a 600mt
**Sacos personalizados:** 120mt a 3200mt (consoante tamanho)
**Cartões:** 350mt a 4650mt (consoante tipo e quantidade)
**Quadros em tela:** 200mt a 2250mt (consoante tamanho)

Para catálogo completo, vê o `server.js` na secção `SYSTEM_PROMPT`.

---

## Suporte

Para dúvidas ou problemas:
1. Vê os Logs no Render (https://dashboard.render.com)
2. Confirma as variáveis de ambiente
3. Testa a ligação Twilio → Render com uma mensagem de teste
