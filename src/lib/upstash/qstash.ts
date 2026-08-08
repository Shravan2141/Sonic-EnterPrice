import 'server-only';
import { Client } from '@upstash/qstash';

const QSTASH_TOKEN = process.env.QSTASH_TOKEN || 'mock-qstash-token';

export const qstashClient = new Client({ token: QSTASH_TOKEN });

/**
 * Buffer Razorpay Payment Webhooks to Upstash QStash Queue
 * Prevents database connection exhaustion during high concurrency flash sales.
 */
export async function queueRazorpayWebhook(payload: Record<string, unknown>) {
  if (process.env.QSTASH_TOKEN && process.env.APP_URL) {
    try {
      const res = await qstashClient.publishJSON({
        url: `${process.env.APP_URL}/api/webhooks/qstash-process`,
        body: payload,
        retries: 3,
      });
      return { queued: true, messageId: res.messageId };
    } catch (e) {
      console.warn('QStash queue fallback:', e);
    }
  }

  return { queued: true, messageId: `qstash_mock_${Date.now()}` };
}
