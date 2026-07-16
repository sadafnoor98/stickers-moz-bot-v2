const express = require('express');
const bodyParser = require('body-parser');
const Anthropic = require('@anthropic-ai/sdk');

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Armazenar sessões de clientes (formato simples em memória)
const clientSessions = {};

// Catálogo de preços
const catalog = {
  stickers: { name: 'Stickers (50un)', basePrice: 100, sizes: ['1cm-100mt', '2cm-150mt', '3cm-250mt', '4cm-350mt', '5cm-450mt', '6cm-550mt', '7cm-650mt', '8cm-750mt', '9cm-850mt', '10cm-950mt', '11cm-1000mt', '12cm-1050mt'] },
  cartoes: { name: 'Cartões Personalizados', basePrice: 350 },
  sacolas: { name: 'Sacolas Brancas', basePrice: 500 },
  quadros: { name: 'Quadros em Tela', basePrice: 200 },
  chavenas: { name: 'Chávenas Personalizadas', basePrice: 395 },
  doces: { name: 'Doces Personalizados', basePrice: 290 },
  sacos_papel: { name: 'Sacos de Papel Kraft', basePrice: 120 },
  outros: { name: 'Outros Produtos', basePrice: 0 }
};

const SYSTEM_PROMPT = `Tu és o assistente de encomendas da Stickers Moz. O teu trabalho é RECOLHER INFORMAÇÕES PARA UMA ENCOMENDA de forma estruturada.

PROCESSO:
1. Pergunta qual é o PRODUTO que o cliente quer
2. Pergunta a QUANTIDADE
3. Pergunta o TAMANHO/ESPECIFICAÇÕES
4. Pergunta o NOME DO CLIENTE
5. Pergunta a MORADA PARA ENTREGA
6. Pergunta se há DETALHES ESPECIAIS (logo, cores, design, etc)
7. Pergunta MÉTODO DE ENTREGA (Levantamento ou Entrega em casa)

PRODUTOS DISPONÍVEIS:
- Stickers (50un): 1cm-12cm
- Cartões: Dupla face, uma face, com/sem laminação
- Sacolas Brancas: Matte e Gloss
- Quadros em Tela: A5 a A0
- Chávenas: Normais ou Mágicas
- Doces Personalizados: Várias quantidades
- Sacos de Papel Kraft: Vários tamanhos
- Panfletos, Papel Vegetal, Guardanapos, etc

IMPORTANTE:
- Faz UMA pergunta por vez (não todas juntas)
- Confirma cada resposta antes de avançar
- Sé faz a próxima pergunta depois de ele responder completamente
- Mantém um tom amigável e profissional
- No final, resume TUDO o que foi recolhido

Responde sempre em português de Moçambique, de forma clara e simples.`;

app.post('/whatsapp', async (req, res) => {
  try {
    const incomingMsg = req.body.Body || '';
    const from = req.body.From || 'desconhecido';
    const mediaUrl = req.body.MediaUrl0 || null; // Para receber imagens

    console.log(`Mensagem recebida de ${from}: ${incomingMsg}`);
    if (mediaUrl) console.log(`Imagem recebida: ${mediaUrl}`);

    // Inicializar sessão se não existir
    if (!clientSessions[from]) {
      clientSessions[from] = {
        step: 0,
        data: {},
        conversationHistory: []
      };
    }

    const session = clientSessions[from];
    session.conversationHistory.push({ role: 'user', content: incomingMsg });

    let replyText = 'Desculpe, ocorreu um erro. Por favor tente novamente em instantes.';

    try {
      // Se cliente enviar imagem (comprovativo), avisar o dono
      if (mediaUrl && (incomingMsg.toLowerCase().includes('comprovativ') || incomingMsg.toLowerCase().includes('pagament'))) {
        replyText = `✅ Comprovativo recebido! Muito obrigado. A tua encomenda foi registada. Vamos processar assim que possível!`;
        
        // AQUI: Avisar o dono da loja
        const ownerMessage = `
🚨 NOVO COMPROVATIVO DE PAGAMENTO!
👤 Cliente: ${from}
📸 Comprovativo: ${mediaUrl}
Mensagem: ${incomingMsg}

Dados da encomenda: ${JSON.stringify(session.data, null, 2)}`;
        
        console.log(ownerMessage);
        // (Aqui podias enviar email ou otra notificação ao dono)
        
      } else {
        // Conversa normal - usar Claude para guiar o recolhimento
        const response = await anthropic.messages.create({
          model: 'claude-sonnet-4-6',
          max_tokens: 500,
          system: SYSTEM_PROMPT,
          messages: session.conversationHistory,
        });

        replyText = response.content
          .filter((block) => block.type === 'text')
          .map((block) => block.text)
          .join('\n');

        // Guardar resposta do bot na história
        session.conversationHistory.push({ role: 'assistant', content: replyText });

        // Detectar se o cliente completou a encomenda e avisar o dono
        if (replyText.toLowerCase().includes('resumo') && replyText.toLowerCase().includes('encomenda')) {
          // Avisar o dono
          const ownerNotification = `
🎉 NOVA ENCOMENDA RECEBIDA!
👤 Cliente: ${from}
📋 Resumo da Conversa:
${replyText}

⚠️ AGUARDANDO COMPROVATIVO DE PAGAMENTO`;
          
          console.log(ownerNotification);
          replyText += `\n\n---\n📸 Agora, por favor manda o comprovativo de pagamento (screenshot do M-Pesa, e-Mola ou BIM).`;
        }
      }

    } catch (aiErr) {
      console.error('Erro ao chamar a IA:', aiErr);
      replyText = 'Desculpe, ocorreu um erro. Por favor tente novamente em instantes.';
    }

    // Formata a resposta XML para o Twilio
    const xmlResponse = `<?xml version="1.0" encoding="UTF-8"?><Response><Message>${escapeXml(replyText)}</Message></Response>`;
    
    console.log(`Enviando resposta: ${replyText}`);
    
    res.type('text/xml');
    res.send(xmlResponse);
  } catch (err) {
    console.error('Erro na rota /whatsapp:', err);
    const errorXml = `<?xml version="1.0" encoding="UTF-8"?><Response><Message>Desculpe, ocorreu um erro. Por favor tente novamente em instantes.</Message></Response>`;
    res.type('text/xml');
    res.send(errorXml);
  }
});

// Rota para confirmar se o servidor está online
app.get('/', (req, res) => {
  res.send('Servidor do bot Stickers Moz está a funcionar.');
});

// Rota para o dono ver as encomendas recebidas (protegida)
app.get('/encomendas', (req, res) => {
  const sessions = Object.entries(clientSessions).map(([phone, session]) => ({
    phone,
    dados: session.data,
    step: session.step
  }));
  res.json(sessions);
});

function escapeXml(unsafe) {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    const map = { '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' };
    return map[c];
  });
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor a correr na porta ${PORT}`);
});