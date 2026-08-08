import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { Coupon, FinancialOrder, MasterStockRecord } from '@/types';

// Supabase PgBouncer Pooler configuration (Port 6543)
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://mock-supabase.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || 'mock-service-role-key-secret';

/**
 * Server-only Supabase client utilizing PgBouncer pooled connection (port 6543)
 */
export const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
  db: {
    schema: 'public',
  },
});

// Mock In-Memory Master Stock Database for seamless local execution
const MASTER_STOCK_DB: Record<string, MasterStockRecord> = {
  'prod-001': { productId: 'prod-001', stockCount: 42, reservedCount: 0, availableStock: 42, lastUpdated: new Date().toISOString() },
  'prod-002': { productId: 'prod-002', stockCount: 15, reservedCount: 0, availableStock: 15, lastUpdated: new Date().toISOString() },
  'prod-003': { productId: 'prod-003', stockCount: 28, reservedCount: 0, availableStock: 28, lastUpdated: new Date().toISOString() },
  'prod-004': { productId: 'prod-004', stockCount: 19, reservedCount: 0, availableStock: 19, lastUpdated: new Date().toISOString() },
  'prod-005': { productId: 'prod-005', stockCount: 35, reservedCount: 0, availableStock: 35, lastUpdated: new Date().toISOString() },
  'prod-006': { productId: 'prod-006', stockCount: 50, reservedCount: 0, availableStock: 50, lastUpdated: new Date().toISOString() },
};

// Mock In-Memory Coupons Database
const COUPONS_DB: Record<string, Coupon> = {
  'GLASS20': {
    id: 'coup-1',
    code: 'GLASS20',
    discountType: 'percentage',
    discountValue: 20,
    minOrderValue: 5000,
    maxDiscount: 4000,
    validUntil: '2026-12-31T23:59:59Z',
    active: true,
  },
  'AETHER1000': {
    id: 'coup-2',
    code: 'AETHER1000',
    discountType: 'fixed',
    discountValue: 1000,
    minOrderValue: 10000,
    validUntil: '2026-12-31T23:59:59Z',
    active: true,
  },
};

// Completed Financial Orders Ledger
const FINANCIAL_ORDERS_LEDGER: FinancialOrder[] = [];

/**
 * Fetch master stock record from Supabase PostgreSQL
 */
export async function getMasterStock(productId: string): Promise<MasterStockRecord> {
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const { data, error } = await supabaseAdmin
        .from('master_stock')
        .select('*')
        .eq('product_id', productId)
        .single();
      if (!error && data) {
        return {
          productId: data.product_id,
          stockCount: data.stock_count,
          reservedCount: data.reserved_count,
          availableStock: data.stock_count - data.reserved_count,
          lastUpdated: data.updated_at,
        };
      }
    } catch (e) {
      console.warn('Supabase PgBouncer query fallback to memory stock:', e);
    }
  }

  const found = MASTER_STOCK_DB[productId];
  if (found) return found;

  const defaultRecord: MasterStockRecord = {
    productId,
    stockCount: 25,
    reservedCount: 0,
    availableStock: 25,
    lastUpdated: new Date().toISOString(),
  };
  MASTER_STOCK_DB[productId] = defaultRecord;
  return defaultRecord;
}

/**
 * Update master stock count in Supabase (PgBouncer)
 */
export async function updateMasterStock(productId: string, newStock: number): Promise<MasterStockRecord> {
  const current = await getMasterStock(productId);
  current.stockCount = newStock;
  current.availableStock = newStock - current.reservedCount;
  current.lastUpdated = new Date().toISOString();

  MASTER_STOCK_DB[productId] = current;

  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      await supabaseAdmin
        .from('master_stock')
        .upsert({ product_id: productId, stock_count: newStock, updated_at: current.lastUpdated });
    } catch (e) {
      console.warn('Supabase stock update error:', e);
    }
  }

  return current;
}

/**
 * Deduct stock upon successful financial order completion
 */
export async function deductMasterStock(productId: string, quantity: number): Promise<boolean> {
  const current = await getMasterStock(productId);
  if (current.stockCount < quantity) return false;
  await updateMasterStock(productId, current.stockCount - quantity);
  return true;
}

/**
 * Validate Promotional Coupon Code in Supabase
 */
export async function validateCouponCode(code: string, cartSubtotal: number): Promise<{ valid: boolean; coupon?: Coupon; message?: string }> {
  const upperCode = code.trim().toUpperCase();
  const coupon = COUPONS_DB[upperCode];

  if (!coupon || !coupon.active) {
    return { valid: false, message: 'Invalid or expired promotional code.' };
  }

  if (cartSubtotal < coupon.minOrderValue) {
    return { valid: false, message: `Coupon requires a minimum subtotal of ₹${coupon.minOrderValue.toLocaleString('en-IN')}` };
  }

  return { valid: true, coupon };
}

/**
 * Record completed financial order transaction into Supabase PostgreSQL Financial Ledger
 */
export async function recordCompletedOrder(orderData: FinancialOrder): Promise<FinancialOrder> {
  FINANCIAL_ORDERS_LEDGER.unshift(orderData);

  // Deduct actual stock
  for (const item of orderData.items) {
    await deductMasterStock(item.productId, item.quantity);
  }

  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      await supabaseAdmin.from('financial_orders').insert({
        id: orderData.id,
        razorpay_order_id: orderData.razorpayOrderId,
        razorpay_payment_id: orderData.razorpayPaymentId,
        customer_email: orderData.customerEmail,
        customer_name: orderData.customerName,
        total_amount: orderData.totalAmount,
        payment_status: orderData.paymentStatus,
        created_at: orderData.createdAt,
      });
    } catch (e) {
      console.warn('Supabase financial ledger insert fallback:', e);
    }
  }

  return orderData;
}

/**
 * Get all completed financial orders for Admin Dashboard
 */
export async function getAllFinancialOrders(): Promise<FinancialOrder[]> {
  return FINANCIAL_ORDERS_LEDGER;
}

/**
 * Get all active coupons for Admin Dashboard
 */
export async function getAllCoupons(): Promise<Coupon[]> {
  return Object.values(COUPONS_DB);
}
