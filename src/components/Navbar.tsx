'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Search, Sparkles, Heart, Package, ShieldCheck, Menu, X, LogIn, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getCartFromStorage } from '@/lib/cart/indexeddb-cart';
import { getWishlistFromStorage } from '@/lib/cart/wishlist';
import { getStoredUserSession, UserSession } from '@/lib/auth/auth-session';
import { ThemeToggle } from './ThemeToggle';
import { UserPortalDrawer } from './UserPortalDrawer';
import { GoogleAuthModal } from './GoogleAuthModal';

interface NavbarProps {
  onOpenCart: () => void;
  onOpenWishlist?: () => void;
  onSearchChange?: (term: string) => void;
}

export function Navbar({ onOpenCart, onOpenWishlist, onSearchChange }: NavbarProps) {
  const [cartItemCount, setCartItemCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  /* Auth & User Portal State */
  const [userSession, setUserSession] = useState<UserSession | null>(null);
  const [userPortalOpen, setUserPortalOpen] = useState(false);
  const [googleAuthOpen, setGoogleAuthOpen] = useState(false);

  const updateBadgesAndAuth = async () => {
    const cartItems = await getCartFromStorage();
    const cartTotal = cartItems.reduce((acc, item) => acc + item.quantity, 0);
    setCartItemCount(cartTotal);

    const wishlistItems = await getWishlistFromStorage();
    setWishlistCount(wishlistItems.length);

    const currentSession = getStoredUserSession();
    setUserSession(currentSession);
  };

  useEffect(() => {
    updateBadgesAndAuth();

    const handleCartEvent = () => updateBadgesAndAuth();
    const handleWishlistEvent = () => updateBadgesAndAuth();
    const handleAuthEvent = () => updateBadgesAndAuth();
    const handleScroll = () => setScrolled(window.scrollY > 20);

    window.addEventListener('ecom-cart-update', handleCartEvent);
    window.addEventListener('ecom-wishlist-update', handleWishlistEvent);
    window.addEventListener('ecom-auth-update', handleAuthEvent);
    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('ecom-cart-update', handleCartEvent);
      window.removeEventListener('ecom-wishlist-update', handleWishlistEvent);
      window.removeEventListener('ecom-auth-update', handleAuthEvent);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleSearchInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    if (onSearchChange) {
      onSearchChange(e.target.value);
    }
  };

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${scrolled ? 'glass-nav py-3 shadow-xl' : 'bg-transparent py-5'}`}>
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 mx-auto flex items-center justify-between gap-4">
          {/* Sonic Enterprise Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-zinc-700 via-zinc-800 to-zinc-900 dark:from-zinc-100 dark:via-zinc-200 dark:to-white p-[2px] shadow-lg shadow-black/20 group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-white dark:bg-zinc-950 rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-zinc-900 dark:text-zinc-100 group-hover:rotate-12 transition-transform" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="font-black text-xl tracking-tight text-zinc-900 dark:text-white">
                SONIC<span className="text-zinc-400 dark:text-zinc-500">.</span>ENTERPRISE
              </span>
              <span className="text-[9px] font-bold tracking-widest text-zinc-500 uppercase -mt-1">
                Security & Weighing Machines
              </span>
            </div>
          </Link>

          {/* Quick Search Input */}
          <div className="hidden md:flex items-center flex-1 max-w-sm relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearchInput}
              placeholder="Search cameras, scales, brands..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl glass-input focus:outline-none"
            />
          </div>

          {/* Header Action Buttons */}
          <div className="flex items-center gap-2.5">
            {/* Wishlist Trigger Button */}
            <button
              onClick={onOpenWishlist}
              className="relative p-2 text-xs font-semibold rounded-xl bg-zinc-100 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors flex items-center justify-center cursor-pointer"
              title="Open Saved Wishlist"
              aria-label="Open Wishlist"
            >
              <Heart className="w-4 h-4 text-zinc-800 dark:text-zinc-200" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 text-[10px] font-bold bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 rounded-full flex items-center justify-center shadow-sm">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Light/Dark Theme Switcher */}
            <ThemeToggle />

            {/* Shopping Bag Trigger */}
            <button
              onClick={onOpenCart}
              className="relative flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl glass-button group cursor-pointer"
              aria-label="Open Cart"
            >
              <ShoppingBag className="w-4 h-4 group-hover:rotate-12 transition-transform" />
              <span className="hidden sm:inline">Cart</span>
              {cartItemCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  key={cartItemCount}
                  className="ml-1 px-2 py-0.5 text-xs font-bold bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 rounded-full shadow-md"
                >
                  {cartItemCount}
                </motion.span>
              )}
            </button>

            {/* User Profile Avatar / Google Sign In Button */}
            {userSession ? (
              <button
                onClick={() => setUserPortalOpen(true)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 transition-all cursor-pointer shadow-sm"
                title="Open User Account Portal"
              >
                <img src={userSession.avatar} alt={userSession.name} className="w-6 h-6 rounded-lg object-cover border border-zinc-400/40" />
                <span className="text-xs font-extrabold text-zinc-900 dark:text-white hidden sm:inline">
                  {userSession.firstName}
                </span>
              </button>
            ) : (
              <button
                onClick={() => setGoogleAuthOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-extrabold rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 hover:opacity-90 border border-zinc-700 transition-all shadow-sm cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.24v3.13C3.26 21.3 7.37 24 12 24z" />
                  <path fill="#FBBC05" d="M5.28 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.63H1.24C.45 8.24 0 10.06 0 12s.45 3.76 1.24 5.37l4.04-3.13z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.24 6.63l4.04 3.13c.95-2.85 3.6-4.96 6.72-4.96z" />
                </svg>
                <span className="hidden sm:inline">Sign In with Google</span>
              </button>
            )}

            {/* Admin Link — Strictly visible ONLY if userSession.role === 'admin' */}
            {userSession?.role === 'admin' && (
              <Link
                href="/admin"
                className="hidden lg:flex items-center gap-1 px-3 py-2 text-[11px] font-bold rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-300" /> Admin
              </Link>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl bg-zinc-100 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer Dropdown */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden glass-nav border-t border-zinc-200 dark:border-zinc-800 px-4 py-4 space-y-3"
            >
              <div className="relative">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-3 pointer-events-none" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={handleSearchInput}
                  placeholder="Search products..."
                  className="w-full pl-9 pr-4 py-2 text-xs rounded-xl glass-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 text-xs font-medium">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (userSession) setUserPortalOpen(true);
                    else setGoogleAuthOpen(true);
                  }}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 font-bold"
                >
                  <User className="w-4 h-4 text-red-500" /> {userSession ? 'My Profile' : 'Sign In'}
                </button>
                {userSession?.role === 'admin' && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-red-500/10 dark:bg-red-950/50 border border-red-500/30 text-red-600 dark:text-red-400 font-bold"
                  >
                    <ShieldCheck className="w-4 h-4" /> Admin Portal
                  </Link>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* User Portal Slide-Over Drawer */}
      <UserPortalDrawer
        isOpen={userPortalOpen}
        onClose={() => setUserPortalOpen(false)}
        user={userSession}
        onOpenWishlist={onOpenWishlist}
      />

      {/* Google Sign-In Authentication Modal */}
      <GoogleAuthModal
        isOpen={googleAuthOpen}
        onClose={() => setGoogleAuthOpen(false)}
      />
    </>
  );
}
