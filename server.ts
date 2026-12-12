import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import 'dotenv/config';
import express from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const SESSION_PRICE_IDR = 25000;

const MIDTRANS_SERVER_KEY = (process.env.MIDTRANS_SERVER_KEY || '').trim();
const MIDTRANS_CLIENT_KEY = (process.env.MIDTRANS_CLIENT_KEY || '').trim();
const MIDTRANS_IS_PRODUCTION = process.env.MIDTRANS_IS_PRODUCTION === 'true';

const SNAP_BASE_URL = MIDTRANS_IS_PRODUCTION
  ? 'https://app.midtrans.com/snap/v1/transactions'
  : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

const CORE_API_BASE = MIDTRANS_IS_PRODUCTION
  ? 'https://api.midtrans.com/v2'
  : 'https://api.sandbox.midtrans.com/v2';

const SNAP_JS_URL = MIDTRANS_IS_PRODUCTION
  ? 'https://app.midtrans.com/snap/snap.js'
  : 'https://app.sandbox.midtrans.com/snap/snap.js';

interface OrderRecord {
  orderId: string;
  amount: number;
  status: string;
  paid: boolean;
  createdAt: number;
}

// In-memory ledger for active booth payment sessions
const orderLedger = new Map<string, OrderRecord>();

function isValidOrderId(id: string): boolean {
  return /^PETAL-[A-Za-z0-9-]+$/.test(id) && id.length <= 64;
}

function getMidtransAuthHeader(): string {
  return `Basic ${Buffer.from(`${MIDTRANS_SERVER_KEY}:`).toString('base64')}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Public Midtrans client config (never exposes MIDTRANS_SERVER_KEY)
  app.get('/api/midtrans/config', (_req, res) => {
    const configured = Boolean(MIDTRANS_SERVER_KEY && MIDTRANS_CLIENT_KEY);
    res.json({
      configured,
      clientKey: configured ? MIDTRANS_CLIENT_KEY : '',
      isProduction: MIDTRANS_IS_PRODUCTION,
      snapJsUrl: SNAP_JS_URL,
      sessionPrice: SESSION_PRICE_IDR,
    });
  });

  // Create Midtrans Snap transaction (server enforces authoritative price)
  app.post('/api/midtrans/create-transaction', async (req, res) => {
    const orderId = `PETAL-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const rawName = typeof req.body?.customerName === 'string' ? req.body.customerName.trim().slice(0, 60) : '';
    const rawEmail = typeof req.body?.customerEmail === 'string' ? req.body.customerEmail.trim().slice(0, 120) : '';

    const record: OrderRecord = {
      orderId,
      amount: SESSION_PRICE_IDR,
      status: 'pending',
      paid: false,
      createdAt: Date.now(),
    };
    orderLedger.set(orderId, record);

    if (!MIDTRANS_SERVER_KEY || !MIDTRANS_CLIENT_KEY) {
      res.json({
        mode: 'preview',
        orderId,
        amount: SESSION_PRICE_IDR,
      });
      return;
    }

    try {
      const payload: Record<string, unknown> = {
        transaction_details: {
          order_id: orderId,
          gross_amount: SESSION_PRICE_IDR,
        },
        item_details: [
          {
            id: 'PETAL-SESSION-01',
            price: SESSION_PRICE_IDR,
            quantity: 1,
            name: 'Sesi Foto Petal Photo + Live Photo',
          },
        ],
        enabled_payments: ['other_qris', 'gopay', 'shopeepay'],
      };

      if (rawName || rawEmail) {
        payload.customer_details = {
          ...(rawName ? { first_name: rawName } : {}),
          ...(rawEmail ? { email: rawEmail } : {}),
        };
      }

      const mtRes = await fetch(SNAP_BASE_URL, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: getMidtransAuthHeader(),
        },
        body: JSON.stringify(payload),
      });

      const mtData = (await mtRes.json()) as {
        token?: string;
        redirect_url?: string;
        error_messages?: string[];
      };

      if (!mtRes.ok || !mtData.token) {
        res.status(502).json({
          error: 'Gagal membuat transaksi Midtrans.',
          details: mtData.error_messages || [],
        });
        return;
      }

      res.json({
        mode: 'midtrans',
        orderId,
        amount: SESSION_PRICE_IDR,
        token: mtData.token,
        redirectUrl: mtData.redirect_url,
      });
    } catch {
      res.status(502).json({ error: 'Tidak dapat terhubung ke server Midtrans.' });
    }
  });

  // Check payment status directly via Midtrans Core API
  app.get('/api/midtrans/status/:orderId', async (req, res) => {
    const { orderId } = req.params;
    if (!isValidOrderId(orderId)) {
      res.status(400).json({ error: 'Order ID tidak valid.' });
      return;
    }

    const existing = orderLedger.get(orderId);
    if (existing?.paid) {
      res.json({ orderId, status: existing.status, paid: true });
      return;
    }

    if (!MIDTRANS_SERVER_KEY) {
      res.json({
        orderId,
        status: existing?.status || 'pending',
        paid: Boolean(existing?.paid),
      });
      return;
    }

    try {
      const mtRes = await fetch(`${CORE_API_BASE}/${encodeURIComponent(orderId)}/status`, {
        headers: {
          Accept: 'application/json',
          Authorization: getMidtransAuthHeader(),
        },
      });

      if (!mtRes.ok) {
        res.json({ orderId, status: existing?.status || 'pending', paid: false });
        return;
      }

      const data = (await mtRes.json()) as {
        transaction_status?: string;
        fraud_status?: string;
      };
      const txStatus = data.transaction_status || 'pending';
      const isPaid =
        txStatus === 'settlement' ||
        (txStatus === 'capture' && data.fraud_status !== 'deny');

      if (existing) {
        existing.status = txStatus;
        existing.paid = isPaid;
      }

      res.json({ orderId, status: txStatus, paid: isPaid });
    } catch {
      res.status(502).json({ error: 'Gagal memeriksa status Midtrans.' });
    }
  });

  // Midtrans Payment Notification Webhook (verifies SHA-512 signature_key)
  app.post('/api/midtrans/webhook', (req, res) => {
    if (!MIDTRANS_SERVER_KEY) {
      res.status(503).json({ error: 'Midtrans belum dikonfigurasi.' });
      return;
    }

    const { order_id, status_code, gross_amount, signature_key, transaction_status, fraud_status } =
      (req.body || {}) as Record<string, string | undefined>;

    if (!order_id || !status_code || !gross_amount || !signature_key || !isValidOrderId(order_id)) {
      res.status(400).json({ error: 'Payload webhook tidak lengkap.' });
      return;
    }

    const expectedSig = crypto
      .createHash('sha512')
      .update(`${order_id}${status_code}${gross_amount}${MIDTRANS_SERVER_KEY}`)
      .digest('hex');

    const sigBuf = Buffer.from(signature_key, 'utf8');
    const expBuf = Buffer.from(expectedSig, 'utf8');

    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      res.status(403).json({ error: 'Signature tidak valid.' });
      return;
    }

    const isPaid =
      transaction_status === 'settlement' ||
      (transaction_status === 'capture' && fraud_status !== 'deny');

    const existing = orderLedger.get(order_id);
    if (existing) {
      existing.status = transaction_status || 'pending';
      existing.paid = isPaid;
    } else {
      orderLedger.set(order_id, {
        orderId: order_id,
        amount: Number(gross_amount) || SESSION_PRICE_IDR,
        status: transaction_status || 'pending',
        paid: isPaid,
        createdAt: Date.now(),
      });
    }

    res.json({ received: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Petal Photo server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
