import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from '@/lib/admin-auth';
import { getPaymentGatewayConfig, savePaymentGatewayConfig } from '@/lib/payments';

export async function GET(req: NextRequest) {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const session = await verifyAdminSessionToken(token);
  if (!session.valid) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const cfg = await getPaymentGatewayConfig();
  return NextResponse.json({
    config: {
      appUrl: cfg.appUrl,
      payhereMode: cfg.payhereMode,
      payhereMerchantId: cfg.payhereMerchantId,
      hasPayhereSecret: Boolean(cfg.payhereMerchantSecret),

      kokoMode: cfg.kokoMode,
      kokoMerchantId: cfg.kokoMerchantId,
      hasKokoApiKey: Boolean(cfg.kokoApiKey),
      hasKokoKeys: Boolean(cfg.kokoPublicKey && cfg.kokoPrivateKey),

      mintpayMode: cfg.mintpayMode,
      mintpayMerchantId: cfg.mintpayMerchantId,
      hasMintpayToken: Boolean(cfg.mintpayApiToken),
      hasMintpaySecret: Boolean(cfg.mintpayMerchantSecret),

      payzyMode: cfg.payzyMode,
      payzyShopId: cfg.payzyShopId,
      hasPayzySecret: Boolean(cfg.payzySecretKey),
    },
  });
}

export async function PUT(req: NextRequest) {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const session = await verifyAdminSessionToken(token);
  if (!session.valid) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const saved = await savePaymentGatewayConfig(body);
    return NextResponse.json({
      ok: true,
      readiness: {
        payhereReady: Boolean(saved.payhereMerchantId && saved.payhereMerchantSecret),
        kokoReady: Boolean(saved.kokoMerchantId && saved.kokoApiKey),
        mintpayReady: Boolean(saved.mintpayMerchantId && saved.mintpayApiToken),
        payzyReady: Boolean(saved.payzyShopId && saved.payzySecretKey),
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to save payment config';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
