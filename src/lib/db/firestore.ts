import { Product, ProductGroupBundle, Category, LiveOrderStatus, ProductReview } from '@/types';
import { getOptimizedImageUrl } from '@/lib/cloudinary/image-pipeline';

export interface BrandItem {
  id: string;
  name: string;
  slug: string;
  logo: string;
  description: string;
}

export const MOCK_BRANDS: BrandItem[] = [];

// Empty initial products list — populated strictly by Admin / User creations
export const MOCK_PRODUCTS: Product[] = [];

export const MOCK_CATEGORIES: Category[] = [];

export const MOCK_REVIEWS: ProductReview[] = [];

export async function getBundledCatalog(): Promise<ProductGroupBundle[]> {
  const groupedMap = MOCK_PRODUCTS.reduce((acc, prod) => {
    if (!acc[prod.categorySlug]) {
      acc[prod.categorySlug] = [];
    }
    acc[prod.categorySlug].push(prod);
    return acc;
  }, {} as Record<string, Product[]>);

  return Object.keys(groupedMap).map((catSlug) => ({
    id: `bundle-${catSlug}`,
    categorySlug: catSlug,
    productCount: groupedMap[catSlug].length,
    lastUpdated: new Date().toISOString(),
    products: groupedMap[catSlug]
  }));
}

export async function getAllProducts(): Promise<Product[]> {
  return MOCK_PRODUCTS;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const found = MOCK_PRODUCTS.find((p) => p.slug === slug || p.id === slug);
  return found || null;
}

export async function upsertProductInFirestore(productData: Partial<Product>): Promise<Product> {
  const existingIndex = MOCK_PRODUCTS.findIndex((p) => p.id === productData.id);
  const now = new Date().toISOString();

  if (existingIndex >= 0) {
    const updated: Product = {
      ...MOCK_PRODUCTS[existingIndex],
      ...productData,
      updatedAt: now,
    };
    MOCK_PRODUCTS[existingIndex] = updated;
    return updated;
  } else {
    const newProduct: Product = {
      id: productData.id || `prod-${Date.now()}`,
      name: productData.name || 'Sonic Hardware Item',
      slug: productData.slug || `sonic-product-${Date.now()}`,
      description: productData.description || 'Sonic Enterprise equipment.',
      price: productData.price || 4999,
      originalPrice: productData.originalPrice || 6999,
      category: productData.category || 'CCTV & Surveillance',
      categorySlug: productData.categorySlug || 'cctv',
      tags: productData.tags || ['Sonic Enterprise'],
      inStock: productData.inStock ?? true,
      stockCount: productData.stockCount ?? 30,
      rating: productData.rating || 5.0,
      reviewCount: productData.reviewCount || 0,
      isFeatured: productData.isFeatured || false,
      isTrending: productData.isTrending || true,
      images: productData.images || [
        {
          r2Key: 'products/sample.jpg',
          cloudinaryUrl: getOptimizedImageUrl('products/cctv-bullet-1.jpg'),
          alt: productData.name || 'Sonic Camera Image'
        }
      ],
      specifications: productData.specifications || { 'Warranty': '3 Years Sonic Warranty' },
      createdAt: now,
      updatedAt: now,
    };
    MOCK_PRODUCTS.unshift(newProduct);
    return newProduct;
  }
}

const LIVE_ORDERS_CACHE: Record<string, LiveOrderStatus> = {};

export async function getLiveOrderStatus(orderId: string): Promise<LiveOrderStatus> {
  if (LIVE_ORDERS_CACHE[orderId]) {
    return LIVE_ORDERS_CACHE[orderId];
  }

  return {
    orderId,
    customerName: 'Valued Customer',
    customerEmail: 'customer@sonicenterprise.com',
    status: 'PROCESSING',
    currentStep: 2,
    trackingNumber: `SONIC-EXPRESS-${orderId.substring(0, 8).toUpperCase()}`,
    estimatedDelivery: new Date(Date.now() + 86400000 * 2).toLocaleDateString(),
    updatedAt: new Date().toISOString(),
    timeline: [
      { title: 'Order Confirmed', description: 'Payment verified via Razorpay', timestamp: 'Just now', completed: true },
      { title: 'Processing Order', description: 'Item reserved in warehouse', timestamp: 'In progress', completed: true },
      { title: 'Out for Delivery', description: 'Sonic Express delivery partner', timestamp: 'Pending', completed: false },
      { title: 'Delivered', description: 'Doorstep arrival', timestamp: 'Pending', completed: false },
    ],
  };
}

export async function updateLiveOrderStatus(
  orderId: string,
  status: LiveOrderStatus['status'],
  currentStep: number
): Promise<LiveOrderStatus> {
  const current = await getLiveOrderStatus(orderId);
  const updated: LiveOrderStatus = {
    ...current,
    status,
    currentStep,
    updatedAt: new Date().toISOString(),
  };
  LIVE_ORDERS_CACHE[orderId] = updated;
  return updated;
}

export async function getAllCategories(): Promise<Category[]> {
  return MOCK_CATEGORIES;
}
