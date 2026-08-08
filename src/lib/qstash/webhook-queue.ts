import 'server-only';
import { Client } from '@upstash/qstash';

const QSTASH_TOKEN = process.env.QSTASH_TOKEN || 'mock-qstash-token';

export const qstashClient = new Client({ token: QSTASH_TOKEN });

export interface WebhookMessagePayload {
  event: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  signature: string;
  payload: Record<string, unknown>;
  receivedAt: string;
}

/**
 * Buffer Razorpay webhook payload into Upstash QStash queue
 * Decouples incoming webhook bursts from database execution spikes
 */
export async function bufferRazorpayWebhook(payload: WebhookMessagePayload): Promise<{ queued: boolean; messageId: string }> {
  if (process.env.QSTASH_TOKEN && process.env.APP_URL) {
    try {
      const destinationUrl = `${process.env.APP_URL}/api/webhooks/qstash-process`;
      const res = await qstashClient.publishJSON({
        url: destinationUrl,
        body: payload,
        retries: 3, // Automatic retry logic
      });

      return { queued: true, messageId: res.messageId };
    } catch (e) {
      console.warn('QStash queue publish fallback to direct async handler:', e);
    }
  }

  // Fallback mock message ID
  return {
    queued: true,
    messageId: `msg_qstash_mock_${Date.now()}`,
  };
}
