// Vercel Serverless Function: POST /api/pix/webhook
// SmokePay — assinatura no formato t=<unix>,v1=<hmac>
import crypto from 'crypto';

// ===== WEBHOOK SECRET HARDCODED =====
// Se você não tiver o secret, deixa vazio ('') que a validação é pulada
const SMOKE_WEBHOOK_SECRET = '';
// =====================================

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  const signature = req.headers['x-webhook-signature'];

  if (SMOKE_WEBHOOK_SECRET && signature) {
    try {
      const fields = Object.fromEntries(
        signature.split(',').map(part => {
          const [k, ...rest] = part.split('=');
          return [k.trim(), rest.join('=').trim()];
        })
      );

      const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
      const expected = crypto
        .createHmac('sha256', SMOKE_WEBHOOK_SECRET)
        .update(`${fields.t}.${rawBody}`)
        .digest('hex');

      const fresh = Math.abs(Date.now() / 1000 - Number(fields.t)) <= 300;
      const valid =
        fields.v1 &&
        fields.v1.length === expected.length &&
        crypto.timingSafeEqual(Buffer.from(fields.v1, 'hex'), Buffer.from(expected, 'hex'));

      if (!fresh || !valid) {
        return res.status(401).json({ error: 'Assinatura inválida' });
      }
    } catch (e) {
      return res.status(401).json({ error: 'Assinatura inválida' });
    }
  }

  const event = req.body;
  console.log('Webhook SmokePay recebido:', event);

  if (event.event === 'payment.confirmed' || event.status === 'paid') {
    const transactionId = event.transaction?.id || event.id;
    console.log(`Pagamento aprovado (SmokePay) para transação: ${transactionId}`);
  }

  return res.status(200).json({ received: true });
}
