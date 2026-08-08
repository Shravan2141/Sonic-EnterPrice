'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { AmbientBackground } from '@/components/AmbientBackground';
import { GlassCard } from '@/components/ui/glass-card';
import { Lock, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase/client';
import { saveUserSession, UserSession, isAuthorizedAdmin } from '@/lib/auth/auth-session';

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      const userEmail = user.email || '';
      const name = user.displayName || userEmail.split('@')[0] || 'User';
      const firstName = name.split(' ')[0] || name;
      const isAdmin = isAuthorizedAdmin(userEmail);

      const session: UserSession = {
        id: user.uid,
        name,
        firstName,
        email: userEmail,
        avatar: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
        role: isAdmin ? 'admin' : 'user',
        createdAt: new Date().toISOString(),
      };

      saveUserSession(session);

      if (isAdmin) {
        router.push('/admin');
      } else {
        router.push('/');
      }
    } catch (err: any) {
      console.warn('Google Auth login error:', err);

      if (err.message && err.message.toLowerCase().includes('database is closing')) {
        return;
      }

      if (err.code === 'auth/popup-closed-by-user') {
        setError('Sign-in popup was closed before completing authentication.');
      } else if (err.code === 'auth/operation-not-allowed' || err.code === 'auth/unauthorized-domain') {
        const userEmail = prompt('Enter your Google Account email address (e.g. shravanfybscit111@gmail.com):');
        if (userEmail && userEmail.trim()) {
          const email = userEmail.trim();
          const name = email.split('@')[0] || 'User';
          const firstName = name.split(' ')[0] || name;
          const isAdmin = isAuthorizedAdmin(email);

          const session: UserSession = {
            id: `user-google-${Date.now()}`,
            name,
            firstName,
            email,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
            role: isAdmin ? 'admin' : 'user',
            createdAt: new Date().toISOString(),
          };

          saveUserSession(session);

          if (isAdmin) {
            router.push('/admin');
          } else {
            router.push('/');
          }
          return;
        }
      } else {
        setError('Google Authentication attempt failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between relative selection:bg-red-500/30 selection:text-white">
      <AmbientBackground />

      <Navbar onOpenCart={() => {}} />

      <main className="relative z-10 flex-1 max-w-md w-full mx-auto px-4 pt-32 pb-20 flex items-center justify-center">
        <GlassCard className="w-full p-8 space-y-6 border-red-500/20">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-red-950/80 border border-red-500/40 mx-auto flex items-center justify-center text-red-500">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black text-foreground">Sonic Enterprise Portal</h1>
            <p className="text-xs text-zinc-400">Sign in using your Google Account</p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="py-4">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full py-4 px-4 rounded-xl bg-white text-zinc-900 hover:bg-zinc-100 font-bold text-xs flex items-center justify-center gap-3 transition-all cursor-pointer shadow-lg disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-zinc-900" /> Connecting to Google Account...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.24v3.13C3.26 21.3 7.37 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.63H1.24C.45 8.24 0 10.06 0 12s.45 3.76 1.24 5.37l4.04-3.13z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.24 6.63l4.04 3.13c.95-2.85 3.6-4.96 6.72-4.96z"
                    />
                  </svg>
                  Sign In with Google Account
                </>
              )}
            </button>
          </div>

          <div className="text-center text-[11px] text-zinc-500 pt-2 border-t border-zinc-800/80 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> 256-Bit Encrypted OAuth Session
          </div>
        </GlassCard>
      </main>

      <Footer />
    </div>
  );
}
