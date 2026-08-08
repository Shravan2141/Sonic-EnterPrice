import { get, set } from 'idb-keyval';
import { Product } from '@/types';

const WISHLIST_KEY = 'vela_rouge_wishlist';

export async function getWishlistFromStorage(): Promise<Product[]> {
  try {
    const list = await get<Product[]>(WISHLIST_KEY);
    return list || [];
  } catch (error) {
    console.error('Failed to read wishlist from IndexedDB:', error);
    return [];
  }
}

export async function addToWishlistStorage(product: Product): Promise<Product[]> {
  try {
    const current = await getWishlistFromStorage();
    const exists = current.some((p) => p.id === product.id);
    if (!exists) {
      const updated = [product, ...current];
      await set(WISHLIST_KEY, updated);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('ecom-wishlist-update'));
      }
      return updated;
    }
    return current;
  } catch (error) {
    console.error('Failed to add item to wishlist:', error);
    return [];
  }
}

export async function removeFromWishlistStorage(productId: string): Promise<Product[]> {
  try {
    const current = await getWishlistFromStorage();
    const updated = current.filter((p) => p.id !== productId);
    await set(WISHLIST_KEY, updated);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('ecom-wishlist-update'));
    }
    return updated;
  } catch (error) {
    console.error('Failed to remove item from wishlist:', error);
    return [];
  }
}

export async function isInWishlistStorage(productId: string): Promise<boolean> {
  const current = await getWishlistFromStorage();
  return current.some((p) => p.id === productId);
}
