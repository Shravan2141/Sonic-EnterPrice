import 'server-only';
import { adminDb } from '@/lib/firebase/admin';
import { Product, Category, LiveOrderStatus, ProductReview } from '@/types';
import { getOptimizedImageUrl } from '@/lib/cloudinary/image-pipeline';

export interface BrandItem {
  id: string;
  name: string;
  slug: string;
  logo: string;
  description: string;
}

/* ─── Collections ────────────────────────────────────────── */
const PRODUCTS_COL = 'products';
const CATEGORIES_COL = 'categories';

/* ─── Products ───────────────────────────────────────────── */

export async function getAllProducts(): Promise<Product[]> {
  const snap = await adminDb.collection(PRODUCTS_COL).orderBy('createdAt', 'desc').get();
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Product));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const snap = await adminDb
    .collection(PRODUCTS_COL)
    .where('slug', '==', slug)
    .limit(1)
    .get();

  if (!snap.empty) return { id: snap.docs[0].id, ...snap.docs[0].data() } as Product;

  // fallback: try by doc ID
  const byId = await adminDb.collection(PRODUCTS_COL).doc(slug).get();
  if (byId.exists) return { id: byId.id, ...byId.data() } as Product;

  return null;
}

export async function upsertProductInFirestore(productData: Partial<Product>): Promise<Product> {
  const now = new Date().toISOString();
  const id = productData.id || `prod-${Date.now()}`;
  const slug =
    productData.slug ||
    (productData.name || 'product')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

  const docRef = adminDb.collection(PRODUCTS_COL).doc(id);
  const existing = await docRef.get();

  if (existing.exists) {
    const updated: Product = {
      ...(existing.data() as Product),
      ...productData,
      id,
      updatedAt: now,
    };
    await docRef.set(updated, { merge: true });
    return updated;
  } else {
    const newProduct: Product = {
      id,
      name: productData.name || 'Sonic Hardware Item',
      slug,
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
      isTrending: productData.isTrending ?? true,
      images: productData.images?.length
        ? productData.images
        : [
            {
              r2Key: `products/${slug}.jpg`,
              cloudinaryUrl: getOptimizedImageUrl(`products/${slug}.jpg`),
              alt: productData.name || 'Sonic Hardware',
            },
          ],
      specifications: productData.specifications || { Warranty: '3 Years Sonic Warranty' },
      createdAt: now,
      updatedAt: now,
    };
    await docRef.set(newProduct);
    return newProduct;
  }
}

export async function deleteProductFromFirestore(id: string): Promise<void> {
  await adminDb.collection(PRODUCTS_COL).doc(id).delete();
}

export async function patchProductInFirestore(id: string, fields: Partial<Product>): Promise<Product> {
  const docRef = adminDb.collection(PRODUCTS_COL).doc(id);
  const now = new Date().toISOString();
  await docRef.set({ ...fields, updatedAt: now }, { merge: true });
  const updated = await docRef.get();
  return { id, ...updated.data() } as Product;
}

/* ─── Categories ─────────────────────────────────────────── */

export async function getAllCategories(): Promise<Category[]> {
  const snap = await adminDb.collection(CATEGORIES_COL).orderBy('name').get();
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Category));
}

export async function upsertCategory(cat: Category): Promise<Category> {
  const docRef = adminDb.collection(CATEGORIES_COL).doc(cat.id || cat.slug);
  await docRef.set(cat, { merge: true });
  return cat;
}

export async function deleteCategory(id: string): Promise<void> {
  await adminDb.collection(CATEGORIES_COL).doc(id).delete();
}

/* ─── Brands (still in-memory; not yet a Firestore collection) ── */
export const MOCK_BRANDS: BrandItem[] = [];

/* ─── Legacy exports (kept for compatibility with existing imports) ── */
export const MOCK_PRODUCTS: Product[] = [];
export const MOCK_CATEGORIES: Category[] = [];
export const MOCK_REVIEWS: ProductReview[] = [];

/* ─── Live Order Status (Firestore-backed) ───────────────── */
export async function getLiveOrderStatus(orderId: string): Promise<LiveOrderStatus> {
  const doc = await adminDb.collection('live_orders').doc(orderId).get();
  if (doc.exists) return doc.data() as LiveOrderStatus;

  return {
    orderId,
    customerName: 'Valued Customer',
    customerEmail: 'customer@sonicenterprise.com',
    status: 'PROCESSING',
    currentStep: 2,
    trackingNumber: `SONIC-${orderId.substring(0, 8).toUpperCase()}`,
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
  await adminDb.collection('live_orders').doc(orderId).set(updated, { merge: true });
  return updated;
}
