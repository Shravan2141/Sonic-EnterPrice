'use client';

export interface UserSession {
  id: string;
  name: string;
  firstName: string;
  email: string;
  avatar: string;
  role: 'user' | 'admin';
  createdAt: string;
}

export const DEFAULT_DEMO_USER: UserSession = {
  id: 'user-google-001',
  name: 'Rahul Sharma',
  firstName: 'Rahul',
  email: 'rahul.sharma@gmail.com',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  role: 'user',
  createdAt: new Date().toISOString(),
};

export const DEFAULT_ADMIN_USER: UserSession = {
  id: 'user-admin-001',
  name: 'Sonic Enterprise Admin',
  firstName: 'Admin',
  email: 'admin@sonicenterprise.com',
  avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
  role: 'admin',
  createdAt: new Date().toISOString(),
};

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
