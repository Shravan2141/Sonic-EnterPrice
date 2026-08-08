'use client';

export const ADMIN_EMAIL = 'shravanfybscit111@gmail.com';

export interface UserSession {
  id: string;
  name: string;
  firstName: string;
  email: string;
  avatar: string;
  role: 'user' | 'admin';
  createdAt: string;
}

export function isAuthorizedAdmin(email?: string | null): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
}


export function getStoredUserSession(): UserSession | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem('sonic_user_session');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {}
  }
  return null;
}

export function saveUserSession(session: UserSession): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('sonic_user_session', JSON.stringify(session));
  window.dispatchEvent(new Event('ecom-auth-update'));
}

export function clearUserSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('sonic_user_session');
  window.dispatchEvent(new Event('ecom-auth-update'));
}
