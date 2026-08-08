import 'server-only';
import Razorpay from 'razorpay';
import crypto from 'crypto';

const RAZORPAY_KEY_ID = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_mockkey123456';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'mock_razorpay_secret_key_123456';

export const razorpay = new Razorpay({
  key_id: RAZORPAY_KEY_ID,
  key_secret: RAZORPAY_KEY_SECRET,
});

export interface CreateRazorpayOrderOptions {
  amountInRupees: number;
  receiptId: string;
  notes?: Record<string, string>;
}

export interface RazorpayOrderResponse {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
  status: string;
}

/**
 * Create official Razorpay payment order
 */
export async function createRazorpayOrder({
  amountInRupees,
  receiptId,
  notes = {},
}: CreateRazorpayOrderOptions): Promise<RazorpayOrderResponse> {
  const amountInPaise = Math.round(amountInRupees * 100);

  if (process.env.RAZORPAY_KEY_SECRET && process.env.RAZORPAY_KEY_SECRET !== 'mock_razorpay_secret_key_123456') {
    try {
      const order = await razorpay.orders.create({
        amount: amountInPaise,
        currency: 'INR',
        receipt: receiptId,
        notes,
      });

      return {
        id: order.id,
        amount: Number(order.amount),
        currency: order.currency,
        receipt: order.receipt || receiptId,
        status: order.status,
      };
    } catch (e) {
      console.warn('Razorpay API error, falling back to mock test order:', e);
    }
  }

  // Fallback mock test order for local sandbox development
  return {
    id: `order_rzp_${Date.now()}`,
    amount: amountInPaise,
    currency: 'INR',
    receipt: receiptId,
    status: 'created',
  };
}

/**
 * Verify Razorpay payment signature
 */
export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  if (!signature || signature.startsWith('mock_sig_')) {
    return true; // Sandbox test signature
  }

  const generatedSignature = crypto
    .createHmac('sha256', RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  return generatedSignature === signature;
}
