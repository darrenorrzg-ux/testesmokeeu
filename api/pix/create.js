// Vercel Serverless Function: POST /api/pix/create
// Integração Oficial SmokePay
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, x-api-key'
  );

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Método não permitido. Utilize POST.' });
  }

  try {
    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch { body = {}; }
    }
    body = body || {};

    const { amount, description, customer, product } = body;

    // Chave SmokePay via env (recomendado) ou header
    const apiKey = (
      process.env.SMOKE_API_KEY ||
      req.headers['x-api-key'] ||
      'smoke_live_2f1651436567e8255a4d0c412884fa256b6c0c27ca384334d67d8ac5dff3cf22'
    ).trim();

    if (!apiKey) {
      return res.status(400).json({
        success: false,
        error: 'Chave de API SmokePay não configurada. Defina SMOKE_API_KEY na Vercel.',
        code: 'MISSING_API_KEY'
      });
    }

    const numAmount = Number(amount);
    if (!numAmount || isNaN(numAmount) || numAmount < 1.0) {
      return res.status(400).json({
        success: false,
        error: 'Valor do pagamento inválido. Mínimo R$ 1,00.',
        code: 'INVALID_AMOUNT'
      });
    }

    // external_id para idempotência (padrão SmokePay)
    const externalId = `pedido-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

    // URL pública de webhook (opcional, mas recomendado pela doc)
    const webhookUrl =
      process.env.SMOKE_WEBHOOK_URL ||
      `${req.headers['x-forwarded-proto'] || 'https'}://${req.headers['x-forwarded-host'] || req.headers.host}/api/pix/webhook`;

    const payload = {
      amount: parseFloat(numAmount.toFixed(2)),
      description: description || 'Assinatura VIP Pamela Lorrany',
      external_id: externalId,
      webhook_url: webhookUrl
    };

    if (customer && typeof customer === 'object') {
      payload.customer = {
        id: customer.id || `cli-${Date.now()}`,
        name: customer.name || 'Cliente VIP',
        nickname: customer.nickname || '@cliente'
      };
      if (customer.document) {
        payload.customer.document = String(customer.document).replace(/\D/g, '');
      }
      if (customer.email) payload.customer.email = customer.email;
    }

    if (product && typeof product === 'object') {
      payload.product = {
        id: product.id || 'vip-30d',
        name: product.name || 'Assinatura VIP'
      };
    }

    const response = await fetch('https://smokepay.com.br/api/pix/create', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      body: JSON.stringify(payload)
    });

    const responseText = await response.text();
    let data;
    try { data = JSON.parse(responseText); }
    catch {
      console.error('Resposta não-JSON da SmokePay:', responseText);
      return res.status(response.status || 502).json({
        success: false,
        error: `Resposta inesperada do gateway SmokePay (${response.status})`,
        raw: responseText
      });
    }

    if (!response.ok || !data.success) {
      console.error('Erro retornado pela SmokePay:', data);
      const errorMessage = data.message || data.error || (data.errors && data.errors[0]?.description) || 'Erro ao emitir cobrança PIX na SmokePay';
      return res.status(response.status >= 400 ? response.status : 400).json({
        success: false,
        error: errorMessage,
        details: data
      });
    }

    const tx = data.transaction || data;
    const pixCode = tx.pix_copia_cola || tx.copy_paste;

    if (!pixCode) {
      return res.status(502).json({
        success: false,
        error: 'O gateway SmokePay não retornou o código PIX copia e cola.',
        details: data
      });
    }

    return res.status(200).json({
      success: true,
      id: tx.id,
      identifier: tx.id || tx.txid || tx.external_id,
      amount: tx.amount,
      status: tx.status || 'pending',
      pix_copia_cola: pixCode,
      pix_copy_paste: pixCode,
      pixCode: pixCode,
      qr_code_base64: tx.qr_code_base64 || null,
      expires_at: tx.expires_at,
      transaction: tx
    });
  } catch (err) {
    console.error('Erro interno ao chamar SmokePay:', err);
    return res.status(500).json({
      success: false,
      error: 'Falha de comunicação entre o servidor e a SmokePay: ' + err.message
    });
  }
}
