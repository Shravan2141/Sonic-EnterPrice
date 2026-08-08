export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  categorySlug: string;
  brand?: string;
  tags: string[];
  inStock: boolean;
  stockCount: number;
  rating: number;
  reviewCount: number;
  isFeatured?: boolean;
  isTrending?: boolean;
  images: {
    r2Key: string;
    cloudinaryUrl: string;
    alt: string;
  }[];
  specifications: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  itemCount: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  reservedUntil?: number;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderValue: number;
  maxDiscount?: number;
  validUntil: string;
  active: boolean;
}

export interface ProductGroupBundle {
  id: string;
  categorySlug: string;
  productCount: number;
  lastUpdated: string;
  products: Product[];
}

export interface ProductReview {
  id: string;
  productId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
}

export interface LiveOrderStatus {
  orderId: string;
  customerName: string;
  customerEmail: string;
  status: 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  currentStep: number;
  trackingNumber: string;
  estimatedDelivery: string;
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
  orderId?: string;
  customerName?: string;
  customerEmail: string;
  customerPhone?: string;
  shippingAddress?: any;
  subtotal?: number;
  discountAmount?: number;
  taxAmount?: number;
  shippingCost?: number;
  totalAmount: number;
  currency?: string;
  paymentStatus: 'PAID' | 'PENDING' | 'FAILED';
  fulfillmentStatus?: 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED';
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
  items: {
    productId: string;
    productName: string;
    price?: number;
    unitPrice?: number;
    totalPrice?: number;
    image?: string;
    quantity: number;
  }[];
  createdAt: string;
}

export interface MasterStockRecord {
  productId: string;
  stockCount: number;
  availableStock?: number;
  reservedCount: number;
  lastUpdated: string;
}
