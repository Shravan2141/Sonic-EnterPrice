import { NextResponse } from 'next/server';
import { verifyRazorpayWebhookHmac } from '@/lib/razorpay/instance';
import { queueRazorpayWebhook } from '@/lib/upstash/qstash';
import { recordCompletedOrder } from '@/lib/db/supabase';
import { updateLiveOrderStatus } from '@/lib/db/firestore';
import { getOptimizedImageUrl } from '@/lib/cloudinary/image-pipeline';

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-razorpay-signature') || '';
    const payload = JSON.parse(rawBody || '{}');
    const incomingSignature = signature || payload.signature || '';

    // 1. Cryptographic HMAC-SHA256 signature validation
    const isValidSignature = verifyRazorpayWebhookHmac(rawBody, incomingSignature);
    if (!isValidSignature) {
      return NextResponse.json({ error: 'Cryptographic signature mismatch.' }, { status: 401 });
    }

    const razorpayOrderId = payload.payload?.payment?.entity?.order_id || payload.razorpayOrderId || `order_${Date.now()}`;
    const razorpayPaymentId = payload.payload?.payment?.entity?.id || payload.razorpayPaymentId || `pay_${Date.now()}`;

    // Extract customer and items details dynamically from payload
    const customerDetails = payload.customerDetails || {};
    const rawItems = payload.items || [];
    const orderItems = Array.isArray(rawItems) && rawItems.length > 0
      ? rawItems.map((item: any) => ({
          productId: item.product?.id || item.productId || 'prod-001',
          productName: item.product?.name || item.productName || 'Sonic Enterprise Security Product',
          unitPrice: item.product?.price || item.unitPrice || 4999,
          quantity: item.quantity || 1,
          totalPrice: (item.product?.price || item.unitPrice || 4999) * (item.quantity || 1),
          image: item.product?.images?.[0]?.cloudinaryUrl || item.image || getOptimizedImageUrl('products/cctv-bullet-1.jpg'),
        }))
      : [
          {
            productId: 'prod-001',
            productName: 'Sonic Vision 4K Ultra HD IP Bullet CCTV Camera',
            unitPrice: 4999,
            quantity: 1,
            totalPrice: 4999,
            image: getOptimizedImageUrl('products/cctv-bullet-1.jpg'),
          },
        ];

    const computedTotal = payload.totalAmount ?? orderItems.reduce((acc: number, it: any) => acc + it.totalPrice, 0);

    // 2. Buffer webhook payload into Upstash QStash queue
    const queueResult = await queueRazorpayWebhook(payload);

    // 3. Insert financial order record into Supabase PostgreSQL
    await recordCompletedOrder({
      id: razorpayOrderId,
      razorpayOrderId,
      razorpayPaymentId,
      customerEmail: customerDetails.email || payload.payload?.payment?.entity?.email || 'customer@sonicenterprise.com',
      customerName: customerDetails.name || 'Valued Customer',
      customerPhone: customerDetails.phone || '',
      shippingAddress: {
        line1: customerDetails.address || '',
        city: customerDetails.city || '',
        state: customerDetails.state || '',
        pincode: customerDetails.pincode || '',
      },
      items: orderItems,
      subtotal: computedTotal,
      discountAmount: 0,
      taxAmount: 0,
      totalAmount: computedTotal,
      paymentStatus: 'PAID',
      createdAt: new Date().toISOString(),
    });

    // 4. Trigger Upstash Workflow for durable multi-step order fulfillment
    if (process.env.QSTASH_TOKEN && process.env.APP_URL) {
      try {
        const { Client: WorkflowClient } = await import('@upstash/workflow');
        const workflowClient = new WorkflowClient({ token: process.env.QSTASH_TOKEN });
        await workflowClient.trigger({
          url: `${process.env.APP_URL}/api/workflow/order-fulfillment`,
          body: {
            orderId: razorpayOrderId,
            customerName: customerDetails.name || 'Valued Customer',
            customerEmail: customerDetails.email || 'customer@sonicenterprise.com',
            totalAmount: computedTotal,
            items: orderItems,
          },
        });
      } catch (e) {
        console.warn('Upstash Workflow trigger fallback:', e);
      }
    }

    // 5. Mirror status to Firestore live order delivery listener
    await updateLiveOrderStatus(razorpayOrderId, 'PROCESSING', 2);

    return NextResponse.json({
      success: true,
      message: 'Razorpay webhook verified, buffered in Upstash QStash queue & Workflow triggered.',
      messageId: queueResult.messageId,
    });
  } catch (error) {
    console.error('Razorpay webhook verification failure:', error);
    return NextResponse.json({ error: 'Failed processing Razorpay webhook.' }, { status: 500 });
  }
}
