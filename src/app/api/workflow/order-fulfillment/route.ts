import { serve } from '@upstash/workflow/nextjs';
import { updateLiveOrderStatus } from '@/lib/db/firestore';
import { recordCompletedOrder, deductMasterStock } from '@/lib/db/supabase';

export const { POST } = serve<{
  orderId: string;
  customerName: string;
  customerEmail: string;
  totalAmount: number;
  items: any[];
}>(async (context) => {
  const payload = context.requestPayload;

  // Step 1: Record Order Ledger Entry
  await context.run('record-order-ledger', async () => {
    await recordCompletedOrder({
      id: payload.orderId,
      razorpayOrderId: payload.orderId,
      razorpayPaymentId: `pay_wf_${Date.now()}`,
      customerEmail: payload.customerEmail,
      customerName: payload.customerName,
      totalAmount: payload.totalAmount,
      items: payload.items || [],
      paymentStatus: 'PAID',
      createdAt: new Date().toISOString(),
    });
  });

  // Step 2: Deduct Master Stock in Supabase & Upstash Redis
  await context.run('deduct-master-stock', async () => {
    if (payload.items) {
      for (const item of payload.items) {
        await deductMasterStock(item.productId || item.id, item.quantity || 1);
      }
    }
  });

  // Step 3: Dispatch Order via Sonic Express Logistics
  await context.run('dispatch-order', async () => {
    await updateLiveOrderStatus(payload.orderId, 'SHIPPED', 3);
  });

  // Step 4: Complete Delivery
  await context.sleep('wait-for-delivery', 30);
  await context.run('complete-delivery', async () => {
    await updateLiveOrderStatus(payload.orderId, 'DELIVERED', 4);
  });
});
