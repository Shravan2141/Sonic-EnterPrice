import { CartItem, Product } from '@/types';
import { get, set, del } from 'idb-keyval';

const CART_STORAGE_KEY = 'ecom_glassmorphic_cart_v1';

export function notifyCartChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('ecom-cart-update'));
  }
}

/**
 * Get current shopping cart items from IndexedDB (or LocalStorage fallback)
 */
export async function getCartFromStorage(): Promise<CartItem[]> {
  if (typeof window === 'undefined') return [];

  try {
    const items = await get<CartItem[]>(CART_STORAGE_KEY);
    if (items && Array.isArray(items)) return items;
  } catch (e) {
    console.warn('IndexedDB read error, checking LocalStorage:', e);
  }

  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('LocalStorage fallback read error:', e);
  }

  return [];
}

/**
 * Save shopping cart items to IndexedDB & LocalStorage
 */
export async function saveCartToStorage(cartItems: CartItem[]): Promise<void> {
  if (typeof window === 'undefined') return;

  try {
    await set(CART_STORAGE_KEY, cartItems);
  } catch (e) {
    console.warn('IndexedDB write fallback to LocalStorage:', e);
  }

  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  } catch (e) {
    console.warn('LocalStorage save error:', e);
  }

  notifyCartChange();
}

/**
 * Add product to cart with atomic quantity handling
 */
export async function addToCartStorage(product: Product, quantity = 1): Promise<CartItem[]> {
  const current = await getCartFromStorage();
  const existingIndex = current.findIndex((item) => item.product.id === product.id);

  if (existingIndex >= 0) {
    current[existingIndex].quantity += quantity;
  } else {
    current.push({ product, quantity });
  }

  await saveCartToStorage(current);
  return current;
}

/**
 * Update item quantity in cart
 */
export async function updateCartItemQuantity(productId: string, newQuantity: number): Promise<CartItem[]> {
  const current = await getCartFromStorage();
  if (newQuantity <= 0) {
    const filtered = current.filter((item) => item.product.id !== productId);
    await saveCartToStorage(filtered);
    return filtered;
  }

  const existingIndex = current.findIndex((item) => item.product.id === productId);
  if (existingIndex >= 0) {
    current[existingIndex].quantity = newQuantity;
  }

  await saveCartToStorage(current);
  return current;
}

/**
 * Remove product from cart
 */
export async function removeFromCartStorage(productId: string): Promise<CartItem[]> {
  const current = await getCartFromStorage();
  const filtered = current.filter((item) => item.product.id !== productId);
  await saveCartToStorage(filtered);
  return filtered;
}

/**
 * Clear entire cart
 */
export async function clearCartStorage(): Promise<void> {
  if (typeof window === 'undefined') return;

  try {
    await del(CART_STORAGE_KEY);
  } catch (e) {
    console.warn('IndexedDB delete error:', e);
  }

  try {
    localStorage.removeItem(CART_STORAGE_KEY);
  } catch (e) {
    console.warn('LocalStorage clear error:', e);
  }

  notifyCartChange();
}
