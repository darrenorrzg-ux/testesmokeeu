# Projeto Pamela Lorrany VIP — Checkout PIX Atenas Pay

Projeto completo pronto para subir diretamente na **Vercel**.

## 📁 Estrutura de Arquivos

```
├── index.html            # Página oficial completa (Perfil, Planos, Feed Bloqueado e Modal PIX)
├── vercel.json           # Roteamento e configurações da Vercel
├── package.json          # Metadados do projeto
├── .env.example          # Exemplo de variáveis de ambiente
└── api/
    └── pix/
        ├── create.js     # Serverless Function: Cria cobrança PIX via Atenas Pay (POST /api/pix/create)
        ├── status.js     # Serverless Function: Consulta status do pagamento (GET /api/pix/:id)
        └── webhook.js    # Serverless Function: Recebe notificações de pagamento com validação HMAC
```

---

## 🚀 Como subir na Vercel

### Opção 1: Via Vercel CLI (Mais Rápido — 1 minuto)
1. Instale a CLI da Vercel (se não tiver):
   ```bash
   npm i -g vercel
   ```
2. Na pasta do projeto, execute:
   ```bash
   vercel
   ```
3. Para publicar em produção:
   ```bash
   vercel --prod
   ```

### Opção 2: Via GitHub / Painel Web da Vercel
1. Crie um repositório no seu GitHub e suba esses arquivos.
2. Acesse [vercel.com](https://vercel.com) e clique em **Add New... > Project**.
3. Importe o repositório.
4. Na seção **Environment Variables**, adicione:
   - `ATENAS_API_KEY`: Sua chave de API da Atenas Pay (`nxp_live_...`)
   - `TELEGRAM_VIP_LINK`: Link do canal ou grupo VIP do Telegram para onde o assinante vai após pagar
   - `ATENAS_WEBHOOK_SECRET`: (Opcional) Chave secreta de validação HMAC
5. Clique em **Deploy**.

---

## ⚙️ Variáveis de Ambiente na Vercel

| Variável | Descrição |
| --- | --- |
| `ATENAS_API_KEY` | Chave de produção da Atenas Pay (`nxp_live_...`) |
| `TELEGRAM_VIP_LINK` | Link do seu canal VIP do Telegram (ex: `https://t.me/seucanalvip`) |
| `ATENAS_WEBHOOK_SECRET` | Chave para validar a assinatura do webhook (HMAC-SHA256) |

---

## ⚡ Testando no Navegador
Você pode abrir o arquivo `index.html` diretamente em qualquer navegador!
- Para testar com sua chave antes de subir na Vercel: clique no ícone de **engrenagem** no topo da página e insira sua `x-api-key`.
- Se não colocar a chave, o sistema opera em **modo de demonstração**, permitindo testar o fluxo de ponta a ponta (geração do QR Code, simulação de pagamento e tela de sucesso).
