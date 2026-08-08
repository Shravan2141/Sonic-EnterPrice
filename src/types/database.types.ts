import { Product } from './store.types';

export interface ProductGroupBundle {
  id: string;
  categorySlug: string;
  productCount: number;
  lastUpdated: string;
  products: Product[];
}

export interface LiveOrderStatus {
  orderId: string;
  customerName: string;
  customerEmail: string;
  status: 'PENDING' | 'PAID' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  currentStep: number;
  trackingNumber?: string;
  estimatedDelivery?: string;
  updatedAt: string;
  timeline: {
    title: string;
    description: string;
    timestamp: string;
    completed: boolean;
  }[];
}

export interface FinancialOrder {
  id: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  customerEmail: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: {
    line1: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: {
    productId: string;
    productName: string;
    unitPrice: number;
    quantity: number;
    totalPrice: number;
    image: string;
  }[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  taxAmount: number;
  totalAmount: number;
  paymentStatus: 'PAID' | 'FAILED' | 'REFUNDED';
  createdAt: string;
}

export interface MasterStockRecord {
  productId: string;
  stockCount: number;
  reservedCount: number;
  availableStock: number;
  lastUpdated: string;
}
