'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UserSession,
  clearUserSession,
  saveUserSession,
  DEFAULT_ADMIN_USER,
} from '@/lib/auth/auth-session';
import {
  User,
  X,
  Package,
  Heart,
  LogOut,
  ShieldCheck,
  MapPin,
  Mail,
  CheckCircle2,
  Clock,
  ExternalLink,
  Lock,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';

interface UserPortalDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserSession | null;
  onOpenWishlist?: () => void;
}

export function UserPortalDrawer({
  isOpen,
  onClose,
  user,
  onOpenWishlist,
}: UserPortalDrawerProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'addresses'>('profile');

  if (!user) return null;

  const handleSignOut = () => {
    clearUserSession();
    onClose();
  };

  const handleToggleAdminRole = () => {
    if (user.role === 'admin') {
      const updated: UserSession = { ...user, role: 'user' };
      saveUserSession(updated);
    } else {
      const updated: UserSession = { ...user, role: 'admin' };
      saveUserSession(updated);
    }
  };

  // Mock orders list for the signed-in user
  const userOrders = [
    {
      id: 'order_rzp_mock_894201',
      date: 'Aug 7, 2026',
      total: 17998,
      status: 'PROCESSING',
      itemsCount: 2,
      productName: 'Sonic Vision 4K Ultra HD IP Bullet Camera',
      trackingId: 'AWB984710293',
    },
    {
      id: 'order_rzp_mock_773104',
      date: 'Jul 28, 2026',
      total: 12999,
      status: 'DELIVERED',
      itemsCount: 1,
      productName: 'Sonic Precision Industrial Weighing Scale (500kg)',
      trackingId: 'AWB810293810',
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[250]"
          />

          {/* Slide-over Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 220 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-zinc-950/95 border-l border-zinc-800 backdrop-blur-xl z-[250] flex flex-col justify-between shadow-2xl overflow-y-auto text-foreground"
          >
            {/* User Profile Header Header */}
            <div className="p-6 border-b border-zinc-800 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-red-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-red-500" /> Account Portal
                </span>
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800 transition-colors cursor-pointer"
                  aria-label="Close portal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* User Identity Card */}
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800">
                <div className="relative w-14 h-14 rounded-2xl overflow-hidden border-2 border-red-500/40 shrink-0">
                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-extrabold text-base text-white truncate">{user.name}</h3>
                  <p className="text-xs text-zinc-400 truncate">{user.email}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/20 text-[9px] font-bold text-red-400 uppercase tracking-wider">
                      {user.role === 'admin' ? '🛡️ Administrator' : 'Verified Member'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Portal Navigation Tabs */}
              <div className="flex bg-zinc-900/60 p-1 rounded-xl border border-zinc-800">
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === 'profile'
                      ? 'bg-red-600 text-white shadow-md'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <User className="w-3.5 h-3.5" /> Profile
                </button>
                <button
                  onClick={() => setActiveTab('orders')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === 'orders'
                      ? 'bg-red-600 text-white shadow-md'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Package className="w-3.5 h-3.5" /> Orders ({userOrders.length})
                </button>
                <button
                  onClick={() => setActiveTab('addresses')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === 'addresses'
                      ? 'bg-red-600 text-white shadow-md'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" /> Address
                </button>
              </div>
            </div>

            {/* Portal Body Content */}
            <div className="p-6 space-y-6 flex-1 overflow-y-auto">
              {activeTab === 'profile' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-3">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-zinc-300">
                      Personal Credentials
                    </h4>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between py-1 border-b border-zinc-800">
                        <span className="text-zinc-400">Full Name</span>
                        <span className="font-bold text-white">{user.name}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-zinc-800">
                        <span className="text-zinc-400">Google Email</span>
                        <span className="font-mono text-zinc-300">{user.email}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-zinc-800">
                        <span className="text-zinc-400">User Account ID</span>
                        <span className="font-mono text-zinc-500 text-[11px]">{user.id}</span>
                      </div>
                    </div>
                  </div>

                  {/* Shortcuts */}
                  <div className="space-y-2">
                    {onOpenWishlist && (
                      <button
                        onClick={() => {
                          onClose();
                          onOpenWishlist();
                        }}
                        className="w-full p-3.5 rounded-xl bg-zinc-900/60 hover:bg-zinc-900 border border-zinc-800 text-xs font-bold text-zinc-200 flex items-center justify-between cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <Heart className="w-4 h-4 text-red-500" /> Saved Wishlist Items
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-zinc-500" />
                      </button>
                    )}

                    {user.role === 'admin' && (
                      <Link
                        href="/admin"
                        onClick={onClose}
                        className="w-full p-3.5 rounded-xl bg-red-600/10 hover:bg-red-600/20 border border-red-500/30 text-xs font-bold text-red-400 flex items-center justify-between cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-red-500" /> Open Admin Management Panel
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-red-400" />
                      </Link>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'orders' && (
                <div className="space-y-3">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-zinc-300">
                    Order History ({userOrders.length})
                  </h4>

                  {userOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-2 text-xs"
                    >
                      <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                        <span className="font-mono text-zinc-400 font-semibold">{ord.id}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-black border ${
                            ord.status === 'DELIVERED'
                              ? 'bg-emerald-950 text-emerald-400 border-emerald-500/30'
                              : 'bg-amber-950 text-amber-400 border-amber-500/30'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </div>

                      <p className="font-bold text-white line-clamp-1">{ord.productName}</p>

                      <div className="flex justify-between items-center text-zinc-400 pt-1">
                        <span>Date: {ord.date}</span>
                        <span className="font-black text-white text-sm">₹{ord.total.toLocaleString('en-IN')}</span>
                      </div>

                      <div className="text-[10px] text-zinc-500 font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3 text-red-500" /> Tracking AWB: {ord.trackingId}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'addresses' && (
                <div className="space-y-3">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-zinc-300">
                    Saved Shipping Addresses
                  </h4>
                  <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-red-500" /> Primary Office Address
                      </span>
                      <span className="text-[9px] font-bold text-emerald-400 bg-emerald-950 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                        DEFAULT
                      </span>
                    </div>
                    <p className="text-zinc-400 leading-relaxed text-[11px]">
                      Plot 42, Sonic Industrial Hub, Phase-IV, GIDC Electronics Zone, Sector 25, Gandhinagar, Gujarat - 382024
                    </p>
                    <p className="text-[10px] font-mono text-zinc-500">Contact: +91 98765 43210</p>
                  </div>
                </div>
              )}
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-6 border-t border-zinc-800 space-y-3 bg-zinc-950">
              {/* Admin Mode Quick Switch Toggle (For Testing / Demo) */}
              <button
                onClick={handleToggleAdminRole}
                className="w-full py-2.5 rounded-xl border border-zinc-800 text-xs font-bold text-zinc-400 hover:text-white flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Lock className="w-3.5 h-3.5 text-amber-500" />
                {user.role === 'admin' ? 'Switch Role to Customer User' : 'Grant Admin Privileges (Demo)'}
              </button>

              <button
                onClick={handleSignOut}
                className="w-full py-3 rounded-xl bg-red-600/20 hover:bg-red-600 border border-red-500/40 text-red-300 hover:text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-lg"
              >
                <LogOut className="w-4 h-4" /> Sign Out from Account
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
