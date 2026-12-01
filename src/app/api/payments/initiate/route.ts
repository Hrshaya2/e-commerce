import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  generatePayHereCheckoutHash,
  getPaymentGatewayConfig,
  hmacSha256Hex,
  signKokoPayload,
} from '@/lib/payments';

export async function POST(req: NextRequest) {
  try {
    const { orderNumber } = await req.json();
    if (!orderNumber) {
      return NextResponse.json({ error: 'orderNumber is required' }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: { items: true },
    });
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const cfg = await getPaymentGatewayConfig();
    const origin = req.nextUrl.origin || cfg.appUrl;
    const baseUrl = cfg.appUrl || origin;

    const nameParts = order.customerName.trim().split(/\s+/);
    const firstName = nameParts[0] || 'Customer';
    const lastName = nameParts.slice(1).join(' ') || 'SriLanka';
    const itemsSummary = order.items
      .map((i) => `${i.productName} x${i.quantity}`)
      .join(', ')
      .slice(0, 180);
    const formattedAmount = order.totalAmount.toFixed(2);

    // 1. PayHere (Card / FriMi / Genie / LankaQR)
    if (order.paymentMethod === 'CARD') {
      if (cfg.payhereMerchantId && cfg.payhereMerchantSecret) {
        const actionUrl =
          cfg.payhereMode === 'live'
            ? 'https://www.payhere.lk/pay/checkout'
            : 'https://sandbox.payhere.lk/pay/checkout';

        const hash = generatePayHereCheckoutHash({
          merchantId: cfg.payhereMerchantId,
          orderId: order.orderNumber,
          amount: order.totalAmount,
          currency: 'LKR',
          merchantSecret: cfg.payhereMerchantSecret,
        });

        return NextResponse.json({
          mode: 'form_post',
          provider: 'PAYHERE',
          environment: cfg.payhereMode,
          actionUrl,
          fields: {
            merchant_id: cfg.payhereMerchantId,
            return_url: `${baseUrl}/track-order?orderNumber=${order.orderNumber}&placed=true`,
            cancel_url: `${baseUrl}/checkout?cancelled=${order.orderNumber}`,
            notify_url: `${baseUrl}/api/payments/payhere/notify`,
            order_id: order.orderNumber,
            items: itemsSummary,
            currency: 'LKR',
            amount: formattedAmount,
            first_name: firstName,
            last_name: lastName,
            email: order.customerEmail,
            phone: order.customerPhone,
            address: order.addressLine,
            city: order.city,
            country: 'Sri Lanka',
            hash,
          },
        });
      }

      return NextResponse.json({
        mode: 'sandbox_simulator',
        provider: 'PAYHERE',
        orderNumber: order.orderNumber,
        amount: order.totalAmount,
        itemsSummary,
      });
    }

    // 2. Koko Pay (3x 0% BNPL — Official RSA / API Checkout)
    if (order.paymentMethod === 'KOKO') {
      if (cfg.kokoMerchantId && cfg.kokoApiKey) {
        const kokoBase =
          cfg.kokoMode === 'live' ? 'https://prodapi.paykoko.com' : 'https://qaapi.paykoko.com';
        const returnUrl = `${baseUrl}/track-order?orderNumber=${order.orderNumber}&placed=true`;
        const cancelUrl = `${baseUrl}/checkout?cancelled=${order.orderNumber}`;
        const responseUrl = `${baseUrl}/api/payments/bnpl/notify?provider=koko`;

        // If RSA private key is provided, sign the official Koko form-POST checkout request
        if (cfg.kokoPrivateKey) {
          const dataString = `${cfg.kokoMerchantId}${formattedAmount}LKR${order.orderNumber}${returnUrl}${cancelUrl}${responseUrl}${firstName}${lastName}${order.customerEmail}`;
          const signature = signKokoPayload(dataString, cfg.kokoPrivateKey);

          return NextResponse.json({
            mode: 'form_post',
            provider: 'KOKO',
            environment: cfg.kokoMode,
            actionUrl: `${kokoBase}/api/merchants/orderCreate`,
            fields: {
              _mId: cfg.kokoMerchantId,
              api_key: cfg.kokoApiKey,
              _returnUrl: returnUrl,
              _cancelUrl: cancelUrl,
              _responseUrl: responseUrl,
              _amount: formattedAmount,
              _currency: 'LKR',
              _reference: order.orderNumber,
              _orderId: order.orderNumber,
              _pluginName: 'custom',
              _pluginVersion: '1.0.0',
              _description: itemsSummary,
              _firstName: firstName,
              _lastName: lastName,
              _email: order.customerEmail,
              dataString,
              signature,
            },
          });
        }

        // REST API v1 fallback when API Key is provided without RSA PEM
        const apiRes = await fetch(`${kokoBase}/api/v1/order/create`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${cfg.kokoApiKey}`,
          },
          body: JSON.stringify({
            merchant_id: cfg.kokoMerchantId,
            order_id: order.orderNumber,
            amount: formattedAmount,
            currency: 'LKR',
            customer: {
              first_name: firstName,
              last_name: lastName,
              email: order.customerEmail,
              phone: order.customerPhone,
            },
            urls: { return_url: returnUrl, cancel_url: cancelUrl, webhook_url: responseUrl },
          }),
        });
        const apiData = await apiRes.json().catch(() => ({}));
        if (apiRes.ok && (apiData.checkout_url || apiData.redirect_url || apiData.url)) {
          return NextResponse.json({
            mode: 'redirect',
            provider: 'KOKO',
            redirectUrl: apiData.checkout_url || apiData.redirect_url || apiData.url,
          });
        }
      }

      return NextResponse.json({
        mode: 'sandbox_simulator',
        provider: 'KOKO',
        orderNumber: order.orderNumber,
        amount: order.totalAmount,
        itemsSummary,
      });
    }

    // 3. Mintpay (3x 0% BNPL — Official Purchase API)
    if (order.paymentMethod === 'MINTPAY') {
      if (cfg.mintpayMerchantId && cfg.mintpayApiToken) {
        const mintBase =
          cfg.mintpayMode === 'live'
            ? 'https://app.mintpay.lk/user-order/api/'
            : 'https://dev.mintpay.lk/user-order/api/';
        const mintGatewayUrl =
          cfg.mintpayMode === 'live'
            ? 'https://app.mintpay.lk/user-order/login/'
            : 'https://dev.mintpay.lk/user-order/login/';

        const mintRes = await fetch(mintBase, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Token ${cfg.mintpayApiToken}`,
          },
          body: JSON.stringify({
            merchant_id: cfg.mintpayMerchantId,
            order_id: order.orderNumber,
            total_price: formattedAmount,
            discount: order.discountAmount.toFixed(2),
            customer_id: order.customerPhone,
            customer_email: order.customerEmail,
            customer_telephone: order.customerPhone,
            ip: '127.0.0.1',
            x_forwarded_for: '127.0.0.1',
            delivery_street: order.addressLine,
            delivery_region: order.district,
            delivery_postcode: '00100',
            cart_created_date: new Date().toISOString().slice(0, 19).replace('T', ' '),
            cart_updated_date: new Date().toISOString().slice(0, 19).replace('T', ' '),
            success_url: `${baseUrl}/track-order?orderNumber=${order.orderNumber}&placed=true`,
            fail_url: `${baseUrl}/checkout?cancelled=${order.orderNumber}`,
            products: order.items.map((it) => ({
              name: it.productName,
              product_id: it.productId,
              sku: it.sku,
              quantity: it.quantity,
              unit_price: it.unitPrice.toFixed(2),
              created_date: new Date().toISOString().slice(0, 19).replace('T', ' '),
              updated_date: new Date().toISOString().slice(0, 19).replace('T', ' '),
              discount: '0.00',
            })),
          }),
        });

        const mintData = await mintRes.json().catch(() => ({}));
        if (mintRes.ok && mintData.message === 'Success' && mintData.data) {
          return NextResponse.json({
            mode: 'form_post',
            provider: 'MINTPAY',
            environment: cfg.mintpayMode,
            actionUrl: mintGatewayUrl,
            fields: {
              purchase_id: String(mintData.data),
            },
          });
        }
      }

      return NextResponse.json({
        mode: 'sandbox_simulator',
        provider: 'MINTPAY',
        orderNumber: order.orderNumber,
        amount: order.totalAmount,
        itemsSummary,
      });
    }

    // 4. Payzy (BNPL)
    if (order.paymentMethod === 'PAYZY') {
      if (cfg.payzyShopId && cfg.payzySecretKey) {
        const payzyEndpoint =
          cfg.payzyMode === 'live'
            ? 'https://api.payzy.lk/checkout/custom-checkout'
            : 'https://api.payzy.lk/checkout/test-checkout';

        const signedFields = `x_test_mode=${cfg.payzyMode === 'sandbox' ? 'on' : 'off'},x_shopid=${
          cfg.payzyShopId
        },x_amount=${formattedAmount},x_order_id=${order.orderNumber},x_response_url=${baseUrl}/api/payments/bnpl/notify?provider=payzy`;
        const signature = hmacSha256Hex(signedFields, cfg.payzySecretKey);

        const payzyRes = await fetch(payzyEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            x_test_mode: cfg.payzyMode === 'sandbox' ? 'on' : 'off',
            x_shopid: cfg.payzyShopId,
            x_amount: formattedAmount,
            x_order_id: order.orderNumber,
            x_response_url: `${baseUrl}/api/payments/bnpl/notify?provider=payzy`,
            x_first_name: firstName,
            x_last_name: lastName,
            x_phone: order.customerPhone,
            x_email: order.customerEmail,
            x_address: order.addressLine,
            x_city: order.city,
            x_country: 'Sri Lanka',
            signed_field_names:
              'x_test_mode,x_shopid,x_amount,x_order_id,x_response_url',
            signature,
          }),
        });

        const payzyData = await payzyRes.json().catch(() => ({}));
        if (payzyRes.ok && payzyData?.data?.url) {
          return NextResponse.json({
            mode: 'redirect',
            provider: 'PAYZY',
            redirectUrl: payzyData.data.url,
          });
        }
      }

      return NextResponse.json({
        mode: 'sandbox_simulator',
        provider: 'PAYZY',
        orderNumber: order.orderNumber,
        amount: order.totalAmount,
        itemsSummary,
      });
    }

    return NextResponse.json({
      mode: 'direct',
      orderNumber: order.orderNumber,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unable to initialize payment gateway';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
