import { NextRequest, NextResponse } from 'next/server';
import {
  getPaymentGatewayConfig,
  markOrderFailedAndRestoreStock,
  markOrderPaid,
  verifyPayHereMd5Sig,
} from '@/lib/payments';

/**
 * Official PayHere Server-to-Server Payment Notification Webhook (notify_url)
 * Receives application/x-www-form-urlencoded POST directly from PayHere servers.
 */
export async function POST(req: NextRequest) {
  try {
    const rawText = await req.text();
    const params = new URLSearchParams(rawText);

    const merchantId = params.get('merchant_id') || '';
    const orderId = params.get('order_id') || '';
    const paymentId = params.get('payment_id') || '';
    const payhereAmount = params.get('payhere_amount') || '';
    const payhereCurrency = params.get('payhere_currency') || '';
    const statusCode = params.get('status_code') || '';
    const md5sig = params.get('md5sig') || '';
    const statusMessage = params.get('status_message') || '';

    if (!merchantId || !orderId || !md5sig) {
      return NextResponse.json({ error: 'Missing required PayHere parameters' }, { status: 400 });
    }

    const cfg = await getPaymentGatewayConfig();
    if (!cfg.payhereMerchantSecret) {
      return NextResponse.json(
        { error: 'PayHere merchant secret not configured on server' },
        { status: 500 }
      );
    }

    const valid = verifyPayHereMd5Sig({
      merchantId,
      orderId,
      payhereAmount,
      payhereCurrency,
      statusCode,
      merchantSecret: cfg.payhereMerchantSecret,
      receivedMd5Sig: md5sig,
    });

    if (!valid) {
      console.error(`PayHere md5sig verification failed for order ${orderId}`);
      return NextResponse.json({ error: 'Invalid PayHere signature' }, { status: 403 });
    }

    if (statusCode === '2') {
      await markOrderPaid(orderId, `PAYHERE-${paymentId || Date.now()}`);
    } else if (statusCode === '-1' || statusCode === '-2' || statusCode === '-3') {
      await markOrderFailedAndRestoreStock(
        orderId,
        `PayHere payment declined/cancelled (code ${statusCode}: ${statusMessage})`
      );
    }

    return NextResponse.json({ received: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'PayHere webhook error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
