import crypto from 'node:crypto';
import { prisma } from './prisma';

export type GatewayMode = 'sandbox' | 'live';

export interface PaymentGatewayConfig {
  appUrl: string;
  // PayHere (Visa / MasterCard / Amex / FriMi / Genie / LankaQR)
  payhereMode: GatewayMode;
  payhereMerchantId: string;
  payhereMerchantSecret: string;

  // Koko (3x 0% BNPL)
  kokoMode: GatewayMode;
  kokoMerchantId: string;
  kokoApiKey: string;
  kokoPublicKey: string;
  kokoPrivateKey: string;

  // Mintpay (3x 0% BNPL)
  mintpayMode: GatewayMode;
  mintpayMerchantId: string;
  mintpayApiToken: string;
  mintpayMerchantSecret: string;

  // Payzy (BNPL)
  payzyMode: GatewayMode;
  payzyShopId: string;
  payzySecretKey: string;
}

const DEFAULT_GATEWAY_CONFIG: PaymentGatewayConfig = {
  appUrl:
    process.env.NEXT_PUBLIC_APP_URL || 'https://web-production-b0b7f818.up.railway.app',
  payhereMode: (process.env.PAYHERE_MODE === 'live' ? 'live' : 'sandbox') as GatewayMode,
  payhereMerchantId: process.env.PAYHERE_MERCHANT_ID || '',
  payhereMerchantSecret: process.env.PAYHERE_MERCHANT_SECRET || '',

  kokoMode: (process.env.KOKO_MODE === 'live' ? 'live' : 'sandbox') as GatewayMode,
  kokoMerchantId:
    process.env.KOKO_MERCHANT_ID && !process.env.KOKO_MERCHANT_ID.startsWith('sandbox_')
      ? process.env.KOKO_MERCHANT_ID
      : '',
  kokoApiKey: process.env.KOKO_API_KEY || '',
  kokoPublicKey: process.env.KOKO_PUBLIC_KEY || '',
  kokoPrivateKey: process.env.KOKO_PRIVATE_KEY || '',

  mintpayMode: (process.env.MINTPAY_MODE === 'live' ? 'live' : 'sandbox') as GatewayMode,
  mintpayMerchantId:
    process.env.MINTPAY_MERCHANT_ID &&
    !process.env.MINTPAY_MERCHANT_ID.startsWith('sandbox_')
      ? process.env.MINTPAY_MERCHANT_ID
      : '',
  mintpayApiToken: process.env.MINTPAY_API_TOKEN || '',
  mintpayMerchantSecret: process.env.MINTPAY_MERCHANT_SECRET || '',

  payzyMode: (process.env.PAYZY_MODE === 'live' ? 'live' : 'sandbox') as GatewayMode,
  payzyShopId:
    process.env.PAYZY_SHOP_ID && !process.env.PAYZY_SHOP_ID.startsWith('sandbox_')
      ? process.env.PAYZY_SHOP_ID
      : '',
  payzySecretKey: process.env.PAYZY_SECRET_KEY || '',
};

async function ensureConfigTable() {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "SiteConfig" (
      "key" TEXT NOT NULL PRIMARY KEY,
      "value" TEXT NOT NULL,
      "updatedAt" TEXT NOT NULL
    )
  `);
}

export async function getPaymentGatewayConfig(): Promise<PaymentGatewayConfig> {
  try {
    await ensureConfigTable();
    const rows = await prisma.$queryRaw<Array<{ value: string }>>`
      SELECT "value" FROM "SiteConfig" WHERE "key" = 'payment_gateways' LIMIT 1
    `;
    if (!rows || rows.length === 0) {
      return DEFAULT_GATEWAY_CONFIG;
    }
    const saved = JSON.parse(rows[0].value) as Partial<PaymentGatewayConfig>;
    return {
      ...DEFAULT_GATEWAY_CONFIG,
      ...saved,
      payhereMerchantId: saved.payhereMerchantId || DEFAULT_GATEWAY_CONFIG.payhereMerchantId,
      payhereMerchantSecret:
        saved.payhereMerchantSecret || DEFAULT_GATEWAY_CONFIG.payhereMerchantSecret,
      kokoMerchantId: saved.kokoMerchantId || DEFAULT_GATEWAY_CONFIG.kokoMerchantId,
      kokoApiKey: saved.kokoApiKey || DEFAULT_GATEWAY_CONFIG.kokoApiKey,
      kokoPublicKey: saved.kokoPublicKey || DEFAULT_GATEWAY_CONFIG.kokoPublicKey,
      kokoPrivateKey: saved.kokoPrivateKey || DEFAULT_GATEWAY_CONFIG.kokoPrivateKey,
      mintpayMerchantId: saved.mintpayMerchantId || DEFAULT_GATEWAY_CONFIG.mintpayMerchantId,
      mintpayApiToken: saved.mintpayApiToken || DEFAULT_GATEWAY_CONFIG.mintpayApiToken,
      mintpayMerchantSecret:
        saved.mintpayMerchantSecret || DEFAULT_GATEWAY_CONFIG.mintpayMerchantSecret,
      payzyShopId: saved.payzyShopId || DEFAULT_GATEWAY_CONFIG.payzyShopId,
      payzySecretKey: saved.payzySecretKey || DEFAULT_GATEWAY_CONFIG.payzySecretKey,
    };
  } catch {
    return DEFAULT_GATEWAY_CONFIG;
  }
}

export async function savePaymentGatewayConfig(
  patch: Partial<PaymentGatewayConfig>
): Promise<PaymentGatewayConfig> {
  await ensureConfigTable();
  const current = await getPaymentGatewayConfig();
  const merged: PaymentGatewayConfig = {
    ...current,
    ...patch,
    // Preserve existing secrets if empty string was submitted for masked fields
    payhereMerchantSecret:
      patch.payhereMerchantSecret !== undefined && patch.payhereMerchantSecret !== ''
        ? patch.payhereMerchantSecret
        : current.payhereMerchantSecret,
    kokoApiKey:
      patch.kokoApiKey !== undefined && patch.kokoApiKey !== ''
        ? patch.kokoApiKey
        : current.kokoApiKey,
    kokoPublicKey:
      patch.kokoPublicKey !== undefined && patch.kokoPublicKey !== ''
        ? patch.kokoPublicKey
        : current.kokoPublicKey,
    kokoPrivateKey:
      patch.kokoPrivateKey !== undefined && patch.kokoPrivateKey !== ''
        ? patch.kokoPrivateKey
        : current.kokoPrivateKey,
    mintpayApiToken:
      patch.mintpayApiToken !== undefined && patch.mintpayApiToken !== ''
        ? patch.mintpayApiToken
        : current.mintpayApiToken,
    mintpayMerchantSecret:
      patch.mintpayMerchantSecret !== undefined && patch.mintpayMerchantSecret !== ''
        ? patch.mintpayMerchantSecret
        : current.mintpayMerchantSecret,
    payzySecretKey:
      patch.payzySecretKey !== undefined && patch.payzySecretKey !== ''
        ? patch.payzySecretKey
        : current.payzySecretKey,
  };

  const jsonVal = JSON.stringify(merged);
  const nowIso = new Date().toISOString();

  await prisma.$executeRaw`
    INSERT INTO "SiteConfig" ("key", "value", "updatedAt")
    VALUES ('payment_gateways', ${jsonVal}, ${nowIso})
    ON CONFLICT("key") DO UPDATE SET
      "value" = excluded."value",
      "updatedAt" = excluded."updatedAt"
  `;

  return merged;
}

// ---------- PayHere Cryptographic Helpers ----------

export function md5Upper(input: string): string {
  return crypto.createHash('md5').update(input).digest('hex').toUpperCase();
}

export function generatePayHereCheckoutHash(params: {
  merchantId: string;
  orderId: string;
  amount: number;
  currency?: string;
  merchantSecret: string;
}): string {
  const formattedAmount = params.amount.toFixed(2);
  const currency = params.currency || 'LKR';
  const hashedSecret = md5Upper(params.merchantSecret);
  return md5Upper(
    `${params.merchantId}${params.orderId}${formattedAmount}${currency}${hashedSecret}`
  );
}

export function verifyPayHereMd5Sig(params: {
  merchantId: string;
  orderId: string;
  payhereAmount: string;
  payhereCurrency: string;
  statusCode: string;
  merchantSecret: string;
  receivedMd5Sig: string;
}): boolean {
  const hashedSecret = md5Upper(params.merchantSecret);
  const expected = md5Upper(
    `${params.merchantId}${params.orderId}${params.payhereAmount}${params.payhereCurrency}${params.statusCode}${hashedSecret}`
  );
  return expected === String(params.receivedMd5Sig || '').toUpperCase();
}

// ---------- Koko RSA-SHA256 Helpers ----------

export function signKokoPayload(dataString: string, privateKeyPem: string): string {
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(dataString);
  signer.end();
  return signer.sign(privateKeyPem, 'base64');
}

export function verifyKokoRsaSignature(
  rawPayload: string,
  signatureBase64: string,
  publicKeyPem: string
): boolean {
  try {
    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(rawPayload);
    verifier.end();
    return verifier.verify(publicKeyPem, signatureBase64, 'base64');
  } catch {
    return false;
  }
}

// ---------- Mintpay & Payzy HMAC Helpers ----------

export function hmacSha256Hex(payload: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(payload).digest('hex');
}

// ---------- Order Fulfillment / Stock Rollback Helpers ----------

export async function markOrderPaid(orderNumber: string, transactionRef: string) {
  const order = await prisma.order.findUnique({ where: { orderNumber } });
  if (!order) return null;
  if (order.paymentStatus === 'PAID') return order; // idempotent

  return prisma.order.update({
    where: { orderNumber },
    data: {
      paymentStatus: 'PAID',
      status: order.status === 'PENDING' ? 'CONFIRMED' : order.status,
      bnplReference: transactionRef || order.bnplReference,
    },
  });
}

export async function markOrderFailedAndRestoreStock(orderNumber: string, reasonNote?: string) {
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });
  if (!order) return null;
  if (order.paymentStatus === 'FAILED' && order.status === 'CANCELLED') return order;

  return prisma.$transaction(async (tx) => {
    if (order.status !== 'CANCELLED') {
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }
    return tx.order.update({
      where: { orderNumber },
      data: {
        paymentStatus: 'FAILED',
        status: 'CANCELLED',
        notes: reasonNote
          ? `${order.notes ? `${order.notes} | ` : ''}${reasonNote}`
          : order.notes,
      },
    });
  });
}
