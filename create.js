// Vercel Serverless Function: GET /api/pix/status
// Integração Oficial SmokePay (chave hardcoded)
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-api-key');

  if (req.method === 'OPTIONS') return res.status(200).end();

  const id = req.query.id || (req.url ? req.url.split('/').pop().split('?')[0] : '');

  if (!id) {
    return res.status(400).json({ success: false, error: 'ID da transação não fornecido' });
  }

  // ===== CHAVE SMOKEPAY HARDCODED =====
  const SMOKE_API_KEY = 'smoke_live_2f1651436567e8255a4d0c412884fa256b6c0c27ca384334d67d8ac5dff3cf22';
  // =====================================

  try {
    const response = await fetch(`https://smokepay.com.br/api/pix/${encodeURIComponent(id)}`, {
      method: 'GET',
      headers: {
        'x-api-key': SMOKE_API_KEY,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Falha ao consultar transação: ' + err.message });
  }
}
