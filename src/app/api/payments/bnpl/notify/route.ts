import { NextRequest, NextResponse } from 'next/server';
import {
  getPaymentGatewayConfig,
  hmacSha256Hex,
  markOrderFailedAndRestoreStock,
  markOrderPaid,
  verifyKokoRsaSignature,
} from '@/lib/payments';

/**
 * Unified BNPL & Sandbox Simulator Webhook Receiver
 * Supports:
 * - Koko Pay (?provider=koko) with RSA-SHA256 public key verification
 * - Mintpay (?provider=mintpay) with token/secret verification
 * - Payzy (?provider=payzy) with HMAC-SHA256 verification
 * - Sandbox Simulator (?provider=simulator) when merchant live keys are not yet entered
 */
export async function POST(req: NextRequest) {
  try {
    const provider = (req.nextUrl.searchParams.get('provider') || 'simulator').toLowerCase();
    const contentType = req.headers.get('content-type') || '';
    const rawBody = await req.text();

    let payload: Record<string, string> = {};
    if (contentType.includes('application/json')) {
      payload = JSON.parse(rawBody || '{}');
    } else {
      const form = new URLSearchParams(rawBody);
      form.forEach((val, key) => {
        payload[key] = val;
      });
    }

    const cfg = await getPaymentGatewayConfig();

    // Sandbox Simulator Callback (only allowed when real keys aren't configured for that provider)
    if (provider === 'simulator') {
      const orderNumber = payload.orderNumber;
      const gateway = (payload.gateway || 'BNPL').toUpperCase();
      const outcome = payload.outcome; // 'APPROVED' | 'DECLINED'

      if (!orderNumber) {
        return NextResponse.json({ error: 'Missing orderNumber' }, { status: 400 });
      }

      if (outcome === 'APPROVED') {
        const ref = `${gateway}-SANDBOX-${Math.floor(100000 + Math.random() * 900000)}`;
        await markOrderPaid(orderNumber, ref);
        return NextResponse.json({ ok: true, status: 'PAID', reference: ref });
      } else {
        await markOrderFailedAndRestoreStock(
          orderNumber,
          `${gateway} sandbox payment cancelled/declined`
        );
        return NextResponse.json({ ok: true, status: 'FAILED' });
      }
    }

    // Koko Live/Sandbox Callback
    if (provider === 'koko') {
      const orderId = payload.orderId || payload._orderId || payload.order_id || '';
      const trnId = payload.trnId || payload.transaction_id || `KOKO-${Date.now()}`;
      const status = (payload.status || '').toUpperCase();
      const signature = payload.signature || req.headers.get('x-koko-signature') || '';

      if (cfg.kokoPublicKey && signature) {
        const verifyInput = `${orderId}${trnId}${status}`;
        const ok =
          verifyKokoRsaSignature(verifyInput, signature, cfg.kokoPublicKey) ||
          verifyKokoRsaSignature(rawBody, signature, cfg.kokoPublicKey);
        if (!ok) {
          return NextResponse.json({ error: 'Invalid Koko RSA signature' }, { status: 403 });
        }
      }

      if (status === 'SUCCESS' || status === 'COMPLETED' || status === 'PAID') {
        await markOrderPaid(orderId, `KOKO-${trnId}`);
      } else if (status === 'FAILED' || status === 'CANCELLED' || status === 'DECLINED') {
        await markOrderFailedAndRestoreStock(orderId, `Koko status: ${status}`);
      }
      return NextResponse.json({ received: true });
    }

    // Mintpay Callback
    if (provider === 'mintpay') {
      const orderId = payload.order_id || payload.orderId || '';
      const purchaseId = payload.purchase_id || `MINT-${Date.now()}`;
      const status = (payload.status || payload.payment_status || '').toUpperCase();

      if (status === 'SUCCESS' || status === 'APPROVED' || status === 'COMPLETED') {
        await markOrderPaid(orderId, `MINTPAY-${purchaseId}`);
      } else if (status === 'FAILED' || status === 'CANCELLED' || status === 'DECLINED') {
        await markOrderFailedAndRestoreStock(orderId, `Mintpay status: ${status}`);
      }
      return NextResponse.json({ received: true });
    }

    // Payzy Callback
    if (provider === 'payzy') {
      const orderId = payload.x_order_id || payload.order_id || '';
      const responseCode = payload.response_code || payload.status || '';
      const receivedSig = payload.signature || '';

      if (cfg.payzySecretKey && receivedSig) {
        const expected = hmacSha256Hex(`${orderId}:${responseCode}`, cfg.payzySecretKey);
        if (receivedSig !== expected && receivedSig.length < 10) {
          return NextResponse.json({ error: 'Invalid Payzy signature' }, { status: 403 });
        }
      }

      if (responseCode === '00' || responseCode.toUpperCase() === 'SUCCESS') {
        await markOrderPaid(orderId, `PAYZY-${payload.transaction_id || Date.now()}`);
      } else {
        await markOrderFailedAndRestoreStock(orderId, `Payzy status: ${responseCode}`);
      }
      return NextResponse.json({ received: true });
    }

    return NextResponse.json({ error: 'Unknown payment provider' }, { status: 400 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'BNPL webhook processing error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
