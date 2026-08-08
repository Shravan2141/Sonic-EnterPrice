'use client';

import { useState, useEffect } from 'react';
import { get, set, del } from 'idb-keyval';

/**
 * Custom React hook for client-side IndexedDB persistence
 * Eliminates server database calls during passive cart items modifications.
 */
export function useIndexedDB<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStored() {
      try {
        const stored = await get<T>(key);
        if (stored !== undefined) {
          setValue(stored);
        }
      } catch (err) {
        console.warn(`IndexedDB read error for key [${key}]:`, err);
      } finally {
        setLoading(false);
      }
    }
    loadStored();
  }, [key]);

  const updateValue = async (newValue: T | ((val: T) => T)) => {
    const valueToStore = newValue instanceof Function ? newValue(value) : newValue;
    setValue(valueToStore);
    try {
      await set(key, valueToStore);
      window.dispatchEvent(new CustomEvent('idb-key-updated', { detail: { key } }));
    } catch (err) {
      console.warn(`IndexedDB write error for key [${key}]:`, err);
    }
  };

  const removeValue = async () => {
    setValue(initialValue);
    try {
      await del(key);
      window.dispatchEvent(new CustomEvent('idb-key-updated', { detail: { key } }));
    } catch (err) {
      console.warn(`IndexedDB delete error for key [${key}]:`, err);
    }
  };

  return [value, updateValue, removeValue, loading] as const;
}
