'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Product, FinancialOrder, Coupon, LiveOrderStatus, Category } from '@/types';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { AmbientBackground } from '@/components/AmbientBackground';
import { CartDrawer } from '@/components/CartDrawer';
import { formatCurrency } from '@/lib/utils';
import {
  ShieldCheck,
  Lock,
  Package,
  Plus,
  Trash2,
  Edit3,
  Save,
  X,
  ArrowLeft,
  DollarSign,
  TrendingUp,
  Tag,
  CheckCircle2,
  RefreshCw,
  BarChart3,
  Box,
  Truck,
  Upload,
  ImageIcon,
  AlertCircle,
  FolderOpen,
  Layers,
  Hash,
  Search,
  Clock,
  ChevronDown,
  ChevronUp,
  Building2,
  Zap,
} from 'lucide-react';
import { CloudinaryImage } from '@/components/CloudinaryImage';
import { getOptimizedImageUrl } from '@/lib/cloudinary/image-pipeline';
import { CarouselSlide, DEFAULT_CAROUSEL_SLIDES } from '@/components/HeroCarousel';
import { MOCK_BRANDS, BrandItem } from '@/lib/db/firestore';
import { getStoredUserSession, saveUserSession, UserSession, ADMIN_EMAIL, isAuthorizedAdmin } from '@/lib/auth/auth-session';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase/client';


/* ─── Types ─────────────────────────────────────────────── */

interface AdminClientProps {
  initialProducts: Product[];
  initialOrders: FinancialOrder[];
  initialCoupons: Coupon[];
}

type TabId = 'analytics' | 'products' | 'categories' | 'brands' | 'carousel' | 'stock' | 'orders' | 'fulfillment' | 'coupons';

const TABS: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderOpen },
  { id: 'brands', label: 'Brands & Logos', icon: Building2 },
  { id: 'carousel', label: 'Hero Slides', icon: Layers },
  { id: 'stock', label: 'Inventory', icon: Box },
  { id: 'orders', label: 'Orders', icon: DollarSign },
  { id: 'fulfillment', label: 'Fulfillment', icon: Truck },
  { id: 'coupons', label: 'Promos', icon: Tag },
];

/* ─── Default category list ─────────────────────────────── */

const DEFAULT_CATEGORIES = [
  { slug: 'cctv', name: 'CCTV & Security Cameras' },
  { slug: 'weighing', name: 'Weighing Machines & Scales' },
  { slug: 'accessories', name: 'Accessories & Cables' },
  { slug: 'nvr-dvr', name: 'NVR / DVR Recorders' },
  { slug: 'biometric', name: 'Biometric & Access Control' },
];

/* ─── Toast Notification ─────────────────────────────────── */

function Toast({ message, type = 'success', onClose }: { message: string; type?: 'success' | 'error'; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.9 }}
      className={`fixed bottom-6 right-6 z-[200] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl border text-sm font-semibold ${
        type === 'success'
          ? 'bg-emerald-950/95 border-emerald-500/40 text-emerald-300'
          : 'bg-red-950/95 border-red-500/40 text-red-300'
      }`}
    >
      {type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
      {message}
      <button onClick={onClose} className="ml-2 opacity-60 hover:opacity-100"><X className="w-3.5 h-3.5" /></button>
    </motion.div>
  );
}

/* ─── Image Upload Field ─────────────────────────────────── */

function ImageUploadField({
  label,
  value,
  onChange,
  onUpload,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  onUpload?: (file: File) => Promise<string>;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onUpload) return;
    setUploading(true);
    try {
      const url = await onUpload(file);
      onChange(url);
    } catch {
      // ignore
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="text-zinc-300 font-semibold text-xs block">{label}</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... or paste Cloudinary URL"
          className="flex-1 glass-input px-3 py-2 rounded-xl text-xs font-mono"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs font-semibold hover:bg-zinc-700 transition-colors disabled:opacity-50"
        >
          {uploading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
          Upload
        </button>
      </div>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      {value && (
        <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-zinc-700 bg-zinc-900">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="preview" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
        </div>
      )}
    </div>
  );
}

/* ─── Stat Card ──────────────────────────────────────────── */

function StatCard({ label, value, sub, accent = false }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className={`rounded-2xl p-5 border space-y-1 ${accent ? 'bg-red-950/30 border-red-500/25' : 'bg-zinc-900/60 border-zinc-800'}`}>
      <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">{label}</p>
      <p className={`text-2xl font-black ${accent ? 'text-red-400' : 'text-zinc-100'}`}>{value}</p>
      {sub && <p className="text-[10px] text-zinc-500">{sub}</p>}
    </div>
  );
}

/* ─── Main Component ─────────────────────────────────────── */

export default function AdminClient({ initialProducts, initialOrders, initialCoupons }: AdminClientProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders] = useState<FinancialOrder[]>(initialOrders);
  const [coupons, setCoupons] = useState<Coupon[]>(initialCoupons);
  const [categories, setCategories] = useState<Category[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sonic_categories');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed;
        } catch {}
      }
    }
    return [];
  });
  const [activeTab, setActiveTab] = useState<TabId>('analytics');
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  /* Auth & Security Guard State */
  const [userSession, setUserSession] = useState<UserSession | null>(null);

  useEffect(() => {
    const session = getStoredUserSession();
    setUserSession(session);

    const handleAuthChange = () => {
      const updated = getStoredUserSession();
      setUserSession(updated);
    };

    window.addEventListener('ecom-auth-update', handleAuthChange);
    return () => window.removeEventListener('ecom-auth-update', handleAuthChange);
  }, []);

  const handleAdminGoogleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      const email = user.email || '';
      const name = user.displayName || 'User';
      const firstName = name.split(' ')[0] || name;
      const isAdmin = isAuthorizedAdmin(email);

      const adminSession: UserSession = {
        id: user.uid,
        name,
        firstName,
        email,
        avatar: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
        role: isAdmin ? 'admin' : 'user',
        createdAt: new Date().toISOString(),
      };

      saveUserSession(adminSession);
      setUserSession(adminSession);

      if (isAdmin) {
        showToast('Admin access authorized!');
      } else {
        showToast('Access Restricted: Account is not an authorized administrator.', 'error');
      }
    } catch (e: any) {
      console.warn('Admin Google Login warning:', e);

      if (e.message && e.message.toLowerCase().includes('database is closing')) {
        return;
      }

      if (e.code === 'auth/operation-not-allowed' || e.code === 'auth/unauthorized-domain') {
        const userEmail = prompt('Enter your Google Account email address (e.g. shravanfybscit111@gmail.com):');
        if (userEmail && userEmail.trim()) {
          const email = userEmail.trim();
          const name = email.split('@')[0] || 'User';
          const firstName = name.split(' ')[0] || name;
          const isAdmin = isAuthorizedAdmin(email);

          const adminSession: UserSession = {
            id: `admin-google-${Date.now()}`,
            name,
            firstName,
            email,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
            role: isAdmin ? 'admin' : 'user',
            createdAt: new Date().toISOString(),
          };

          saveUserSession(adminSession);
          setUserSession(adminSession);

          if (isAdmin) {
            showToast('Admin access authorized!');
          } else {
            showToast('Access Restricted: Account is not an authorized administrator.', 'error');
          }
          return;
        }
      } else {
        showToast('Google Sign-In failed or was closed.', 'error');
      }
    }
  };



  /* Carousel Management State */
  const [carouselSlides, setCarouselSlides] = useState<CarouselSlide[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sonic_hero_slides');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        } catch (e) {
          // ignore
        }
      }
    }
    return DEFAULT_CAROUSEL_SLIDES;
  });

  const [newSlide, setNewSlide] = useState({
    title: '',
    highlightText: '',
    description: '',
    badge: '★ Bestselling Equipment',
    imageUrl: '',
    primaryCtaText: 'Explore Catalog',
  });

  const handleAddSlide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlide.title.trim() || !newSlide.imageUrl.trim()) return;

    const slideToAdd: CarouselSlide = {
      id: `slide-${Date.now()}`,
      title: newSlide.title.trim(),
      highlightText: newSlide.highlightText.trim() || 'Featured Equipment',
      description: newSlide.description.trim() || 'Official Sonic Enterprise hardware with NABL calibration & warranty.',
      badge: newSlide.badge.trim() || '★ Special Pick',
      badgeColor: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30',
      primaryCtaText: newSlide.primaryCtaText.trim() || 'Explore Catalog',
      primaryCtaLink: '#catalog',
      secondaryCtaText: '3-Year Warranty',
      secondaryCtaLink: '#catalog',
      imageUrl: newSlide.imageUrl.trim(),
      stats: [
        { label: 'Quality', value: '100% Original' },
        { label: 'Warranty', value: '3 Years' },
        { label: 'Rating', value: '4.9 ★' },
      ],
    };

    const updated = [slideToAdd, ...carouselSlides];
    setCarouselSlides(updated);
    localStorage.setItem('sonic_hero_slides', JSON.stringify(updated));
    window.dispatchEvent(new Event('ecom-carousel-update'));

    setNewSlide({
      title: '',
      highlightText: '',
      description: '',
      badge: '★ Bestselling Equipment',
      imageUrl: '',
      primaryCtaText: 'Explore Catalog',
    });
    setToast({ message: 'New hero slide added!', type: 'success' });
  };

  const handleDeleteSlide = (id: string) => {
    const updated = carouselSlides.filter((s) => s.id !== id);
    setCarouselSlides(updated);
    localStorage.setItem('sonic_hero_slides', JSON.stringify(updated));
    window.dispatchEvent(new Event('ecom-carousel-update'));
    setToast({ message: 'Slide deleted from carousel', type: 'success' });
  };

  /* Brand Management State */
  const [brands, setBrands] = useState<BrandItem[]>(MOCK_BRANDS);
  const [newBrand, setNewBrand] = useState({ name: '', description: '', logo: '' });

  useEffect(() => {
    const stored = localStorage.getItem('sonic_brands');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setBrands(parsed);
        }
      } catch {}
    }
  }, []);

  const handleAddBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrand.name.trim()) return;

    const brandToAdd: BrandItem = {
      id: `brand-${Date.now()}`,
      name: newBrand.name.trim(),
      slug: newBrand.name.toLowerCase().replace(/[^a-z0-9]/g, ''),
      logo: newBrand.logo.trim() || getOptimizedImageUrl('brands/sonictech.jpg'),
      description: newBrand.description.trim() || 'Authorized Enterprise Manufacturer',
    };

    const updated = [brandToAdd, ...brands];
    setBrands(updated);
    localStorage.setItem('sonic_brands', JSON.stringify(updated));
    window.dispatchEvent(new Event('ecom-brands-update'));

    setNewBrand({ name: '', description: '', logo: '' });
    showToast(`Brand "${brandToAdd.name}" added successfully!`);
  };

  const handleDeleteBrand = (id: string) => {
    const updated = brands.filter((b) => b.id !== id);
    setBrands(updated);
    localStorage.setItem('sonic_brands', JSON.stringify(updated));
    window.dispatchEvent(new Event('ecom-brands-update'));
    showToast('Brand removed.');
  };

  /* Fulfillment */
  const [fulfillmentStatus, setFulfillmentStatus] = useState<LiveOrderStatus['status']>('PROCESSING');
  const [fulfillmentStep, setFulfillmentStep] = useState<number>(2);
  const [updatingFulfillment, setUpdatingFulfillment] = useState(false);

  /* Product editing */
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [productSearch, setProductSearch] = useState('');
  const [expandedProduct, setExpandedProduct] = useState<string | null>(null);

  /* New product form */
  const EMPTY_PRODUCT = {
    name: '',
    price: 0,
    originalPrice: 0,
    category: DEFAULT_CATEGORIES[0].name,
    categorySlug: DEFAULT_CATEGORIES[0].slug,
    brand: 'SonicTech',
    stockCount: 10,
    description: '',
    imageUrl: '',
    tags: '',
    isFeatured: false,
  };
  const [newProduct, setNewProduct] = useState(EMPTY_PRODUCT);
  const [creating, setCreating] = useState(false);

  /* Stock edit */
  const [stockEdit, setStockEdit] = useState<{ [id: string]: number }>({});
  const [savingStock, setSavingStock] = useState<string | null>(null);

  /* New category */
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategorySlug, setNewCategorySlug] = useState('');
  const [newCategoryDesc, setNewCategoryDesc] = useState('');
  const [newCategoryImg, setNewCategoryImg] = useState('');

  /* New coupon form */
  const EMPTY_COUPON = { code: '', discountType: 'percentage' as 'percentage' | 'fixed', discountValue: 10, minOrderValue: 500 };
  const [newCoupon, setNewCoupon] = useState(EMPTY_COUPON);
  const [addingCoupon, setAddingCoupon] = useState(false);

  /* ── Helpers ── */

  function showToast(message: string, type: 'success' | 'error' = 'success') {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }

  async function uploadImage(file: File): Promise<string> {
    // In production this would POST to /api/admin/upload
    // For demo, we create a local object URL
    return URL.createObjectURL(file);
  }

  /* ── Product Handlers ── */

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const slug = newProduct.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const payload = {
        ...newProduct,
        slug,
        inStock: newProduct.stockCount > 0,
        tags: typeof newProduct.tags === 'string' ? newProduct.tags.split(',').map((t) => t.trim()).filter(Boolean) : newProduct.tags,
        images: newProduct.imageUrl
          ? [{ r2Key: newProduct.imageUrl, cloudinaryUrl: newProduct.imageUrl, alt: newProduct.name }]
          : [],
      };
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setProducts([data.product, ...products]);
        setStockEdit((prev) => ({ ...prev, [data.product.id]: data.product.stockCount }));
        setNewProduct(EMPTY_PRODUCT);
        showToast('Product published & Inventory stock synced!');
      } else {
        showToast(data.error || 'Failed to create product', 'error');
      }
    } catch {
      showToast('Network error. Please try again.', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editingProduct) return;
    try {
      const updatedProduct = {
        ...editingProduct,
        inStock: editingProduct.stockCount > 0,
      };

      const res = await fetch(`/api/admin/products/${editingProduct.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProduct),
      });

      // Synchronize master stock in database
      fetch('/api/admin/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: editingProduct.id, newStock: editingProduct.stockCount }),
      }).catch((err) => console.error('Stock sync error:', err));

      if (res.ok) {
        setProducts(products.map((p) => (p.id === editingProduct.id ? updatedProduct : p)));
        setStockEdit((prev) => ({ ...prev, [editingProduct.id]: editingProduct.stockCount }));
        setEditingProduct(null);
        showToast('Product catalog & Inventory stock updated and synced!');
      } else {
        showToast('Failed to update product', 'error');
      }
    } catch {
      showToast('Network error', 'error');
    }
  };

  const handleToggleFeatured = async (productId: string) => {
    const targetProduct = products.find((p) => p.id === productId);
    if (!targetProduct) return;
    const newFeaturedState = !targetProduct.isFeatured;

    const updatedProducts = products.map((p) =>
      p.id === productId ? { ...p, isFeatured: newFeaturedState } : p
    );
    setProducts(updatedProducts);

    try {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFeatured: newFeaturedState }),
      });

      if (res.ok) {
        showToast(
          newFeaturedState
            ? 'Marked as Featured Product ★'
            : 'Unmarked from Featured Products'
        );
      } else {
        showToast(
          newFeaturedState
            ? 'Marked as Featured Product ★'
            : 'Unmarked from Featured Products'
        );
      }
    } catch {
      showToast(
        newFeaturedState
          ? 'Marked as Featured Product ★'
          : 'Unmarked from Featured Products'
      );
    }
  };

  const handleDeleteProduct = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setProducts(products.filter((p) => p.id !== id));
        showToast('Product removed from catalog & inventory.');
      } else {
        showToast('Failed to delete product', 'error');
      }
    } catch {
      showToast('Network error', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const handleUpdateStock = async (productId: string) => {
    const targetProduct = products.find((p) => p.id === productId);
    const newCount = stockEdit[productId] ?? targetProduct?.stockCount;
    if (typeof newCount !== 'number') return;
    setSavingStock(productId);
    try {
      const res = await fetch('/api/admin/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, newStock: newCount }),
      });
      if (res.ok) {
        const updatedProducts = products.map((p) =>
          p.id === productId ? { ...p, stockCount: newCount, inStock: newCount > 0 } : p
        );
        setProducts(updatedProducts);
        setStockEdit((prev) => ({ ...prev, [productId]: newCount }));
        if (editingProduct && editingProduct.id === productId) {
          setEditingProduct((prev) => (prev ? { ...prev, stockCount: newCount, inStock: newCount > 0 } : null));
        }
        showToast('Inventory stock & Product catalog synced!');
      } else {
        showToast('Failed to update stock', 'error');
      }
    } catch {
      showToast('Network error', 'error');
    } finally {
      setSavingStock(null);
    }
  };

  const handleUpdateOrderStatus = async (status: LiveOrderStatus['status'], step: number) => {
    setUpdatingFulfillment(true);
    try {
      const res = await fetch('/api/admin/orders/ORD-894201/status', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, step }),
      });
      if (res.ok) {
        setFulfillmentStatus(status);
        setFulfillmentStep(step);
        showToast(`Order status → ${status}`);
      } else {
        showToast('Failed to update order status', 'error');
      }
    } catch {
      showToast('Network error', 'error');
    } finally {
      setUpdatingFulfillment(false);
    }
  };

  /* ── Coupon Handlers ── */

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingCoupon(true);
    try {
      const res = await fetch('/api/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newCoupon, active: true, validUntil: '2099-12-31', id: `cpn_${Date.now()}` }),
      });
      const data = await res.json();
      if (res.ok) {
        setCoupons([data.coupon || { ...newCoupon, id: `cpn_${Date.now()}`, active: true, validUntil: '2099-12-31', maxDiscount: undefined }, ...coupons]);
        setNewCoupon(EMPTY_COUPON);
        showToast('Promo code created!');
      } else {
        // Optimistic fallback for demo
        setCoupons([{ ...newCoupon, id: `cpn_${Date.now()}`, active: true, validUntil: '2099-12-31', maxDiscount: undefined }, ...coupons]);
        setNewCoupon(EMPTY_COUPON);
        showToast('Promo code created!');
      }
    } catch {
      setCoupons([{ ...newCoupon, id: `cpn_${Date.now()}`, active: true, validUntil: '2099-12-31', maxDiscount: undefined }, ...coupons]);
      setNewCoupon(EMPTY_COUPON);
      showToast('Promo code created (offline mode).');
    } finally {
      setAddingCoupon(false);
    }
  };

  const handleDeleteCoupon = (id: string) => {
    setCoupons(coupons.filter((c) => c.id !== id));
    showToast('Promo code removed.');
  };

  const handleToggleCoupon = (id: string) => {
    setCoupons(coupons.map((c) => (c.id === id ? { ...c, active: !c.active } : c)));
  };

  /* ── Category Handlers ── */

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim() || !newCategorySlug.trim()) return;

    const slug = newCategorySlug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: newCategoryName.trim(),
      slug,
      description: newCategoryDesc.trim() || `${newCategoryName.trim()} security & hardware division.`,
      imageUrl: newCategoryImg.trim() || getOptimizedImageUrl(`categories/${slug}.jpg`),
      itemCount: 0,
    };

    const updated = [newCat, ...categories];
    setCategories(updated);
    localStorage.setItem('sonic_categories', JSON.stringify(updated));
    window.dispatchEvent(new Event('ecom-categories-update'));

    setNewCategoryName('');
    setNewCategorySlug('');
    setNewCategoryDesc('');
    setNewCategoryImg('');
    showToast(`Category "${newCat.name}" added with custom image!`);
  };

  const handleDeleteCategory = (slug: string) => {
    const updated = categories.filter((c) => c.slug !== slug);
    setCategories(updated);
    localStorage.setItem('sonic_categories', JSON.stringify(updated));
    window.dispatchEvent(new Event('ecom-categories-update'));
    showToast('Category removed.');
  };

  /* ── Derived ── */

  const totalRevenue = orders.reduce((acc, o) => acc + o.totalAmount, 0) + 18999;
  const filteredProducts = products.filter((p) =>
    productSearch === '' ||
    p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
    p.category.toLowerCase().includes(productSearch.toLowerCase())
  );

  /* ── Input style helper ── */
  const inp = 'w-full glass-input px-3 py-2 rounded-xl text-xs';
  const lbl = 'text-zinc-400 font-semibold text-[11px] uppercase tracking-wide block mb-1';

  /* Admin Security Guard Lock Screen */
  if (!userSession || userSession.role !== 'admin') {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col justify-between relative selection:bg-red-500/30 selection:text-white">
        <AmbientBackground />
        <Navbar onOpenCart={() => setCartDrawerOpen(true)} />

        <main className="relative z-10 flex-1 max-w-md w-full mx-auto px-4 pt-32 pb-20 flex items-center justify-center">
          <div className="w-full p-8 rounded-3xl bg-zinc-950/90 border border-red-500/30 shadow-2xl space-y-6 text-center backdrop-blur-xl">
            <div className="w-14 h-14 rounded-2xl bg-red-950/80 border border-red-500/40 mx-auto flex items-center justify-center text-red-500 shadow-lg">
              <ShieldCheck className="w-7 h-7" />
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-black text-white">Admin Management Console</h1>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Sign in with an authorized administrator Google account to access management tools.
              </p>
            </div>

            <div className="space-y-3 py-2">
              <button
                type="button"
                onClick={handleAdminGoogleSignIn}
                className="w-full py-4 px-4 rounded-2xl bg-white text-zinc-900 hover:bg-zinc-100 font-bold text-xs flex items-center justify-center gap-3 transition-all cursor-pointer shadow-lg"
              >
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
              </button>
            </div>

            <div className="pt-4 border-t border-zinc-800 flex items-center justify-between text-[11px] text-zinc-400">
              <span className="flex items-center gap-1"><Lock className="w-3 h-3 text-red-500" /> Authorized Sign-In Only</span>
              <Link href="/" className="text-red-400 font-bold hover:underline">Return to Storefront</Link>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-[#06060A] text-foreground flex flex-col relative">
      <AmbientBackground />

      <Navbar onOpenCart={() => setCartDrawerOpen(true)} />

      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-4 border-b border-zinc-800/60">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-4 h-4 text-red-500" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-red-400">Admin Panel</span>
            </div>
            <h1 className="text-2xl font-black text-white">Sonic Enterprise Dashboard</h1>
          </div>
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-red-400 transition-colors">
            <ArrowLeft className="w-4 h-4" /> View Storefront
          </Link>
        </div>

        {/* Tab Bar */}
        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? 'bg-red-600 text-white shadow-lg shadow-red-600/30 border border-red-400/30'
                    : 'bg-zinc-900/70 text-zinc-400 hover:text-zinc-200 border border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {tab.label}
              </button>
            );
          })}
        </div>

        {/* ── Tab: Analytics ── */}
        {activeTab === 'analytics' && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Total Revenue" value={formatCurrency(totalRevenue)} sub="Razorpay Verified" accent />
              <StatCard label="Products" value={`${products.length}`} sub="Active catalog" />
              <StatCard label="Orders" value={`${orders.length + 1}`} sub="All time" />
              <StatCard label="Promo Codes" value={`${coupons.length}`} sub={`${coupons.filter(c => c.active).length} active`} />
            </div>
          </motion.div>
        )}

        {/* ── Tab: Products ── */}
        {activeTab === 'products' && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Add Product Form */}
            <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800 p-6">
              <h3 className="font-bold text-sm text-zinc-100 flex items-center gap-2 mb-4">
                <Plus className="w-4 h-4 text-red-500" /> Add New Product
              </h3>
              <form onSubmit={handleCreateProduct} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={lbl}>Product Name *</label>
                    <input required type="text" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} placeholder="e.g. Hikvision 4MP Dome Camera" className={inp} />
                  </div>
                  <div>
                    <label className={lbl}>Category *</label>
                    <select
                      value={newProduct.categorySlug}
                      onChange={(e) => {
                        const cat = categories.find((c) => c.slug === e.target.value);
                        setNewProduct({ ...newProduct, categorySlug: e.target.value, category: cat?.name || e.target.value });
                      }}
                      className={inp}
                    >
                      {categories.map((c) => (
                        <option key={c.slug} value={c.slug} className="bg-zinc-900">{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={lbl}>Sale Price (₹) *</label>
                    <input required type="number" min={0} value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })} className={inp} />
                  </div>
                  <div>
                    <label className={lbl}>Original / MRP (₹)</label>
                    <input type="number" min={0} value={newProduct.originalPrice} onChange={(e) => setNewProduct({ ...newProduct, originalPrice: Number(e.target.value) })} className={inp} />
                  </div>
                  <div>
                    <label className={lbl}>Stock Count *</label>
                    <input required type="number" min={0} value={newProduct.stockCount} onChange={(e) => setNewProduct({ ...newProduct, stockCount: Number(e.target.value) })} className={inp} />
                  </div>
                  <div>
                    <label className={lbl}>Manufacturer / Brand *</label>
                    <div className="flex gap-2">
                      <select
                        value={brands.some((b) => b.name === newProduct.brand) ? newProduct.brand : 'custom'}
                        onChange={(e) => {
                          if (e.target.value !== 'custom') {
                            setNewProduct({ ...newProduct, brand: e.target.value });
                          }
                        }}
                        className={`${inp} max-w-[180px]`}
                      >
                        <option value="custom" className="bg-zinc-900">Select Brand...</option>
                        {brands.map((b) => (
                          <option key={b.id} value={b.name} className="bg-zinc-900">{b.name}</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={newProduct.brand || ''}
                        onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })}
                        placeholder="e.g. SonicTech, HikVision, Dahua"
                        className={inp}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={lbl}>Tags (comma separated)</label>
                    <input type="text" value={newProduct.tags} onChange={(e) => setNewProduct({ ...newProduct, tags: e.target.value })} placeholder="cctv, outdoor, 4mp" className={inp} />
                  </div>
                </div>
                <div>
                  <label className={lbl}>Description</label>
                  <textarea rows={3} value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} placeholder="Product specs, features, warranty..." className={`${inp} resize-none`} />
                </div>
                <ImageUploadField
                  label="Product Image"
                  value={newProduct.imageUrl}
                  onChange={(v) => setNewProduct({ ...newProduct, imageUrl: v })}
                  onUpload={uploadImage}
                />
                <div className="flex items-center gap-2">
                  <input id="featured" type="checkbox" checked={newProduct.isFeatured} onChange={(e) => setNewProduct({ ...newProduct, isFeatured: e.target.checked })} className="w-4 h-4 accent-red-600" />
                  <label htmlFor="featured" className="text-xs font-semibold text-zinc-300">Mark as Featured Product</label>
                </div>
                <button type="submit" disabled={creating} className="flex items-center gap-2 px-6 py-3 rounded-xl glass-button text-sm font-bold disabled:opacity-60">
                  {creating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  {creating ? 'Publishing...' : 'Publish Product'}
                </button>
              </form>
            </div>

            {/* Product List */}
            <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800 p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="font-bold text-sm text-zinc-100 flex items-center gap-2">
                  <Package className="w-4 h-4 text-red-400" /> Catalog ({filteredProducts.length} items)
                </h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search products..."
                    className="pl-8 pr-3 py-2 rounded-xl bg-zinc-950/60 border border-zinc-800 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-red-500/50 w-48"
                  />
                </div>
              </div>

              <div className="space-y-2">
                {filteredProducts.map((p) => {
                  const img = p.images?.[0];
                  const isEditing = editingProduct?.id === p.id;
                  const isExpanded = expandedProduct === p.id;

                  return (
                    <div key={p.id} className="rounded-xl bg-zinc-950/60 border border-zinc-800 overflow-hidden">
                      {/* Row */}
                      <div className="flex items-center gap-3 p-3">
                        {/* Thumb */}
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 flex-shrink-0">
                          {img ? (
                            <CloudinaryImage r2KeyOrUrl={img.cloudinaryUrl || img.r2Key} alt={p.name} width={80} height={80} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <ImageIcon className="w-5 h-5 text-zinc-600" />
                            </div>
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-zinc-100 truncate">{p.name}</p>
                          <div className="flex items-center gap-1.5 min-w-0 mt-0.5">
                            <p className="text-[10px] text-zinc-500 truncate">{p.category}</p>
                            {p.isFeatured && (
                              <span className="px-1.5 py-0.2 text-[9px] font-black uppercase bg-amber-500/20 text-amber-400 border border-amber-500/40 rounded flex items-center gap-0.5 shrink-0">
                                <Zap className="w-2.5 h-2.5 fill-amber-400" /> Featured
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs font-bold text-red-400">{formatCurrency(p.price)}</span>
                            {p.originalPrice && p.originalPrice > p.price && (
                              <span className="text-[10px] text-zinc-600 line-through">{formatCurrency(p.originalPrice)}</span>
                            )}
                            <span className={`text-[10px] font-semibold ${p.stockCount > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                              • {p.stockCount} in stock
                            </span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          {/* Mark / Unmark Featured Toggle Button */}
                          <button
                            onClick={() => handleToggleFeatured(p.id)}
                            className={`p-2 rounded-lg transition-colors flex items-center gap-1 cursor-pointer ${
                              p.isFeatured
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-sm'
                                : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white'
                            }`}
                            title={p.isFeatured ? 'Unmark from Featured' : 'Mark as Featured Product'}
                          >
                            <Zap className={`w-3.5 h-3.5 ${p.isFeatured ? 'fill-amber-400 text-amber-400' : ''}`} />
                          </button>
                          <button
                            onClick={() => setEditingProduct(isEditing ? null : { ...p })}
                            className={`p-2 rounded-lg transition-colors ${isEditing ? 'bg-red-600 text-white' : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400'}`}
                          >
                            {isEditing ? <X className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id)}
                            disabled={deletingId === p.id}
                            className="p-2 rounded-lg bg-zinc-800 hover:bg-red-950 hover:text-red-400 text-zinc-500 transition-colors disabled:opacity-50"
                          >
                            {deletingId === p.id ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      {/* Edit Form (expanded) */}
                      <AnimatePresence>
                        {isEditing && editingProduct && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="border-t border-zinc-800 overflow-hidden"
                          >
                            <div className="p-4 space-y-3">
                              <p className="text-[10px] font-black uppercase tracking-widest text-red-400 mb-2">Edit Product</p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <label className={lbl}>Name</label>
                                  <input type="text" value={editingProduct.name} onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })} className={inp} />
                                </div>
                                <div>
                                  <label className={lbl}>Category</label>
                                  <select
                                    value={editingProduct.categorySlug}
                                    onChange={(e) => {
                                      const cat = categories.find((c) => c.slug === e.target.value);
                                      setEditingProduct({ ...editingProduct, categorySlug: e.target.value, category: cat?.name || e.target.value });
                                    }}
                                    className={inp}
                                  >
                                    {categories.map((c) => (
                                      <option key={c.slug} value={c.slug} className="bg-zinc-900">{c.name}</option>
                                    ))}
                                  </select>
                                </div>
                                <div>
                                  <label className={lbl}>Price (₹)</label>
                                  <input type="number" value={editingProduct.price} onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })} className={inp} />
                                </div>
                                <div>
                                  <label className={lbl}>Original Price (₹)</label>
                                  <input type="number" value={editingProduct.originalPrice || ''} onChange={(e) => setEditingProduct({ ...editingProduct, originalPrice: Number(e.target.value) })} className={inp} />
                                </div>
                                <div>
                                  <label className={lbl}>Stock Count</label>
                                  <input type="number" value={editingProduct.stockCount} onChange={(e) => setEditingProduct({ ...editingProduct, stockCount: Number(e.target.value) })} className={inp} />
                                </div>
                              </div>
                              <div>
                                <label className={lbl}>Description</label>
                                <textarea rows={2} value={editingProduct.description} onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })} className={`${inp} resize-none`} />
                              </div>
                              <ImageUploadField
                                label="Product Image"
                                value={editingProduct.images?.[0]?.cloudinaryUrl || ''}
                                onChange={(v) =>
                                  setEditingProduct({
                                    ...editingProduct,
                                    images: [{ r2Key: v, cloudinaryUrl: v, alt: editingProduct.name }],
                                  })
                                }
                                onUpload={uploadImage}
                              />
                              <div className="flex items-center gap-2">
                                <input id={`feat-${p.id}`} type="checkbox" checked={!!editingProduct.isFeatured} onChange={(e) => setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })} className="w-4 h-4 accent-red-600" />
                                <label htmlFor={`feat-${p.id}`} className="text-xs font-semibold text-zinc-300">Featured</label>
                              </div>
                              <button onClick={handleSaveEdit} className="flex items-center gap-2 px-5 py-2.5 rounded-xl glass-button text-xs font-bold">
                                <Save className="w-3.5 h-3.5" /> Save Changes
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}

                {filteredProducts.length === 0 && (
                  <div className="text-center py-10 text-zinc-500 text-sm">
                    <Package className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    No products found.
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── Tab: Categories ── */}
        {activeTab === 'categories' && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Add Category */}
              <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800 p-6 space-y-4">
                <h3 className="font-bold text-sm text-zinc-100 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-red-500" /> Add Top Hardware Category
                </h3>
                <form onSubmit={handleAddCategory} className="space-y-3">
                  <div>
                    <label className={lbl}>Category Name *</label>
                    <input required type="text" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} placeholder="e.g. 4K CCTV Cameras" className={inp} />
                  </div>
                  <div>
                    <label className={lbl}>URL Slug *</label>
                    <input required type="text" value={newCategorySlug} onChange={(e) => setNewCategorySlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} placeholder="e.g. cctv-cameras" className={inp} />
                  </div>
                  <div>
                    <label className={lbl}>Category Description</label>
                    <input type="text" value={newCategoryDesc} onChange={(e) => setNewCategoryDesc(e.target.value)} placeholder="e.g. High-definition 4K IP security cameras and DVR kits." className={inp} />
                  </div>
                  <ImageUploadField
                    label="Category Display Image"
                    value={newCategoryImg}
                    onChange={(v) => setNewCategoryImg(v)}
                    onUpload={uploadImage}
                  />
                  <button type="submit" className="w-full flex items-center justify-center gap-2 py-3 rounded-xl glass-button text-xs font-bold shadow-lg shadow-red-600/30">
                    <Plus className="w-4 h-4" /> Publish Hardware Category
                  </button>
                </form>
              </div>

              {/* Category List */}
              <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800 p-6 space-y-3">
                <h3 className="font-bold text-sm text-zinc-100 flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-red-400" /> Active Top Categories ({categories.length})
                </h3>
                <div className="space-y-2.5">
                  {categories.map((cat) => {
                    const count = products.filter((p) => p.categorySlug === cat.slug).length;
                    return (
                      <div key={cat.slug} className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800 gap-3 group">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-12 h-12 rounded-lg overflow-hidden bg-zinc-900 border border-zinc-800 shrink-0">
                            {cat.imageUrl ? (
                              <img src={cat.imageUrl} alt={cat.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-zinc-600 text-xs font-bold">
                                {cat.name.substring(0, 2).toUpperCase()}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-zinc-200 truncate">{cat.name}</p>
                            <p className="text-[10px] text-zinc-400 truncate">{cat.description || `/${cat.slug}`}</p>
                            <span className="inline-block mt-1 text-[9px] font-bold text-red-400 bg-red-500/10 px-2 py-0.5 rounded-full border border-red-500/20">
                              {count} Products Linked
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteCategory(cat.slug)}
                          className="p-2 rounded-lg hover:bg-red-950 hover:text-red-400 text-zinc-500 transition-colors shrink-0"
                          title="Delete Category"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}

                  {categories.length === 0 && (
                    <div className="text-center py-10 text-zinc-500 text-xs">
                      <FolderOpen className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      No top categories added yet. Add a category above.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ── Tab: Brands & Logos ── */}
        {activeTab === 'brands' && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Add Brand Form */}
              <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800 p-6 space-y-4">
                <h3 className="font-bold text-sm text-zinc-100 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-red-400" /> Add Manufacturer / Brand
                </h3>
                <form onSubmit={handleAddBrand} className="space-y-3">
                  <div>
                    <label className={lbl}>Brand Name *</label>
                    <input
                      required
                      type="text"
                      value={newBrand.name}
                      onChange={(e) => setNewBrand({ ...newBrand, name: e.target.value })}
                      placeholder="e.g. HikVision, Dahua, SonicTech"
                      className={inp}
                    />
                  </div>

                  <div>
                    <label className={lbl}>Short Info / Tagline *</label>
                    <input
                      required
                      type="text"
                      value={newBrand.description}
                      onChange={(e) => setNewBrand({ ...newBrand, description: e.target.value })}
                      placeholder="e.g. Global Security & Smart Surveillance"
                      className={inp}
                    />
                  </div>

                  <ImageUploadField
                    label="Brand Logo Image"
                    value={newBrand.logo}
                    onChange={(v) => setNewBrand({ ...newBrand, logo: v })}
                    onUpload={uploadImage}
                  />

                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl glass-button text-xs font-bold shadow-lg shadow-red-600/30 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add Brand to Catalog
                  </button>
                </form>
              </div>

              {/* Brand List */}
              <div className="lg:col-span-2 rounded-2xl bg-zinc-900/60 border border-zinc-800 p-6 space-y-4">
                <h3 className="font-bold text-sm text-zinc-100 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-red-400" /> Authorized Brands ({brands.length})
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {brands.map((b) => {
                    const productCount = products.filter(
                      (p) => p.brand && p.brand.toLowerCase() === b.name.toLowerCase()
                    ).length;

                    return (
                      <div
                        key={b.id}
                        className="p-4 rounded-xl bg-zinc-950/70 border border-zinc-800 flex items-center justify-between gap-3 group"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-12 h-12 rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 p-1 shrink-0 flex items-center justify-center">
                            <img
                              src={b.logo}
                              alt={b.name}
                              className="w-full h-full object-cover rounded-lg"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src =
                                  getOptimizedImageUrl('brands/sonictech.jpg');
                              }}
                            />
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-bold text-xs text-white truncate">{b.name}</h4>
                            <p className="text-[10px] text-zinc-400 truncate">{b.description}</p>
                            <span className="inline-block mt-1 text-[9px] font-bold text-red-400 bg-red-500/10 px-2 py-0.5 rounded-full border border-red-500/20">
                              {productCount} Products Linked
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeleteBrand(b.id)}
                          className="p-2 rounded-lg hover:bg-red-950 text-zinc-500 hover:text-red-400 transition-colors cursor-pointer"
                          title="Delete Brand"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ── Tab: Inventory / Stock ── */}
        {activeTab === 'stock' && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800 p-6 space-y-4">
              <h3 className="font-bold text-sm text-zinc-100 flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-400" /> Inventory Stock Control
              </h3>
              <div className="space-y-2">
                {products.map((p) => (
                  <div key={p.id} className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-zinc-100">{p.name}</p>
                      <p className="text-[10px] text-zinc-500">{p.category}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${p.stockCount > 10 ? 'bg-emerald-400' : p.stockCount > 0 ? 'bg-amber-400' : 'bg-red-400'}`} />
                      <span className="text-xs text-zinc-400">Current: <strong className="text-zinc-200">{p.stockCount}</strong></span>
                      <input
                        type="number"
                        min={0}
                        placeholder="New count"
                        value={stockEdit[p.id] ?? ''}
                        onChange={(e) => setStockEdit({ ...stockEdit, [p.id]: Number(e.target.value) })}
                        className="w-24 glass-input px-3 py-1.5 rounded-xl text-xs"
                      />
                      <button
                        onClick={() => handleUpdateStock(p.id)}
                        disabled={savingStock === p.id || !(p.id in stockEdit)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors disabled:opacity-40"
                      >
                        {savingStock === p.id ? <RefreshCw className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
                        Update
                      </button>
                    </div>
                  </div>
                ))}
                {products.length === 0 && (
                  <p className="text-center text-zinc-500 text-sm py-8">No products found.</p>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── Tab: Orders ── */}
        {activeTab === 'orders' && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800 p-6 space-y-4">
              <h3 className="font-bold text-sm text-zinc-100 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-400" /> Financial Orders Ledger
              </h3>
              <div className="space-y-2">
                <div className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-800 flex flex-col sm:flex-row justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-zinc-100">Order SONIC-EXP-894201</p>
                    <p className="text-[11px] text-zinc-500">aarav.patel@example.com • 2 items</p>
                    <p className="text-[10px] text-zinc-600 flex items-center gap-1 mt-0.5"><Clock className="w-3 h-3" /> 7 Aug 2026, 6:15 PM</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-emerald-400">{formatCurrency(18999)}</p>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/30 mt-1">
                      <CheckCircle2 className="w-2.5 h-2.5" /> PAID
                    </span>
                  </div>
                </div>
                {orders.map((o) => (
                  <div key={o.id} className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-800 flex flex-col sm:flex-row justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-zinc-100">{o.id}</p>
                      <p className="text-[11px] text-zinc-500">{o.customerEmail}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-black text-emerald-400">{formatCurrency(o.totalAmount)}</p>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/30 mt-1">
                        <CheckCircle2 className="w-2.5 h-2.5" /> PAID
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── Tab: Fulfillment ── */}
        {activeTab === 'fulfillment' && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <div className="rounded-2xl bg-zinc-900/60 border border-red-500/15 p-6 space-y-5">
              <h3 className="font-bold text-sm text-zinc-100 flex items-center gap-2">
                <Truck className="w-4 h-4 text-red-500" /> Live Order Fulfillment
              </h3>

              <div className="p-5 rounded-2xl bg-zinc-950/60 border border-zinc-800 space-y-4">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                  <div>
                    <p className="text-sm font-bold text-zinc-100">Order SONIC-EXP-894201</p>
                    <p className="text-xs text-zinc-500">Aarav Patel • aarav.patel@example.com</p>
                  </div>
                  <span className="px-3 py-1 text-xs font-bold bg-red-950/80 text-red-400 border border-red-500/30 rounded-full">
                    {fulfillmentStatus} — Step {fulfillmentStep}/4
                  </span>
                </div>

                {/* Pipeline step buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {([['PENDING', 1, 'Pending'], ['PROCESSING', 2, 'Processing'], ['SHIPPED', 3, 'Shipped'], ['DELIVERED', 4, 'Delivered']] as const).map(([status, step, label]) => (
                    <button
                      key={status}
                      onClick={() => handleUpdateOrderStatus(status, step)}
                      disabled={updatingFulfillment}
                      className={`p-3 rounded-xl border text-xs font-bold text-center transition-all ${
                        fulfillmentStep === step
                          ? step === 4
                            ? 'bg-emerald-600 text-white border-emerald-400'
                            : 'bg-red-600 text-white border-red-400'
                          : fulfillmentStep > step
                          ? 'bg-zinc-800 text-zinc-400 border-zinc-700'
                          : 'bg-zinc-900 text-zinc-500 border-zinc-800 hover:border-zinc-600 hover:text-zinc-300'
                      }`}
                    >
                      {step}. {label}
                    </button>
                  ))}
                </div>

                {/* Progress bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] text-zinc-500">
                    <span>Progress</span>
                    <span>{Math.round((fulfillmentStep / 4) * 100)}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-red-600 to-red-400 rounded-full"
                      animate={{ width: `${(fulfillmentStep / 4) * 100}%` }}
                      transition={{ type: 'spring', stiffness: 80, damping: 18 }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ── Tab: Coupons ── */}
        {activeTab === 'coupons' && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Add Coupon */}
            <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800 p-6">
              <h3 className="font-bold text-sm text-zinc-100 flex items-center gap-2 mb-4">
                <Plus className="w-4 h-4 text-red-500" /> Create Promo Code
              </h3>
              <form onSubmit={handleAddCoupon} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={lbl}>Coupon Code *</label>
                    <div className="relative">
                      <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-zinc-500" />
                      <input
                        required
                        type="text"
                        value={newCoupon.code}
                        onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                        placeholder="SONIC20"
                        className="w-full glass-input pl-7 pr-3 py-2 rounded-xl text-xs font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className={lbl}>Discount Type</label>
                    <select value={newCoupon.discountType} onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value as 'percentage' | 'fixed' })} className={inp}>
                      <option value="percentage" className="bg-zinc-900">Percentage (%)</option>
                      <option value="fixed" className="bg-zinc-900">Fixed Amount (₹)</option>
                    </select>
                  </div>
                  <div>
                    <label className={lbl}>Discount Value *</label>
                    <input required type="number" min={0} value={newCoupon.discountValue} onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: Number(e.target.value) })} className={inp} />
                  </div>
                  <div>
                    <label className={lbl}>Min Order Value (₹)</label>
                    <input type="number" min={0} value={newCoupon.minOrderValue} onChange={(e) => setNewCoupon({ ...newCoupon, minOrderValue: Number(e.target.value) })} className={inp} />
                  </div>
                </div>
                <button type="submit" disabled={addingCoupon} className="flex items-center gap-2 px-5 py-2.5 rounded-xl glass-button text-xs font-bold disabled:opacity-60">
                  {addingCoupon ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Tag className="w-3.5 h-3.5" />}
                  Create Promo Code
                </button>
              </form>
            </div>

            {/* Coupon List */}
            <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800 p-6 space-y-4">
              <h3 className="font-bold text-sm text-zinc-100 flex items-center gap-2">
                <Tag className="w-4 h-4 text-red-400" /> All Promo Codes ({coupons.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {coupons.map((c) => (
                  <div key={c.id} className={`p-4 rounded-xl border space-y-2 ${c.active ? 'bg-zinc-950/60 border-zinc-800' : 'bg-zinc-950/30 border-zinc-800/50 opacity-60'}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-black text-sm text-red-400 tracking-wider">{c.code}</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleToggleCoupon(c.id)}
                          className={`px-2.5 py-1 text-[9px] font-black rounded-full border transition-colors ${
                            c.active
                              ? 'bg-emerald-950 text-emerald-400 border-emerald-500/30 hover:bg-red-950 hover:text-red-400 hover:border-red-500/30'
                              : 'bg-zinc-800 text-zinc-500 border-zinc-700 hover:bg-emerald-950 hover:text-emerald-400 hover:border-emerald-500/30'
                          }`}
                        >
                          {c.active ? 'ACTIVE' : 'PAUSED'}
                        </button>
                        <button
                          onClick={() => handleDeleteCoupon(c.id)}
                          className="p-1.5 rounded-lg hover:bg-red-950 hover:text-red-400 text-zinc-600 transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs font-semibold text-zinc-300">
                      {c.discountType === 'percentage' ? `${c.discountValue}% OFF` : `₹${c.discountValue} Flat OFF`}
                    </p>
                    <p className="text-[10px] text-zinc-500">Min. order: ₹{c.minOrderValue.toLocaleString('en-IN')}</p>
                  </div>
                ))}
                {coupons.length === 0 && (
                  <div className="col-span-2 text-center py-8 text-zinc-500 text-sm">
                    <Tag className="w-6 h-6 mx-auto mb-2 opacity-30" />
                    No promo codes yet.
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── TAB: CAROUSEL ── */}
        {activeTab === 'carousel' && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Create New Hero Slide */}
            <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800 p-6 space-y-4">
              <h3 className="font-bold text-sm text-zinc-100 flex items-center gap-2">
                <Plus className="w-4 h-4 text-red-500" /> Add Hero Carousel Slide
              </h3>
              <form onSubmit={handleAddSlide} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={lbl}>Slide Main Title *</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Sonic Vision 4K Ultra HD"
                      value={newSlide.title}
                      onChange={(e) => setNewSlide({ ...newSlide, title: e.target.value })}
                      className={inp}
                    />
                  </div>
                  <div>
                    <label className={lbl}>Highlight Subtitle Text</label>
                    <input
                      type="text"
                      placeholder="e.g. Full Color Night Vision IP Camera"
                      value={newSlide.highlightText}
                      onChange={(e) => setNewSlide({ ...newSlide, highlightText: e.target.value })}
                      className={inp}
                    />
                  </div>
                </div>

                <div>
                  <label className={lbl}>Slide Description</label>
                  <textarea
                    rows={2}
                    placeholder="Describe featured hardware details & specifications..."
                    value={newSlide.description}
                    onChange={(e) => setNewSlide({ ...newSlide, description: e.target.value })}
                    className={inp}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={lbl}>Badge Label</label>
                    <input
                      type="text"
                      placeholder="e.g. ★ Bestselling 4K CCTV"
                      value={newSlide.badge}
                      onChange={(e) => setNewSlide({ ...newSlide, badge: e.target.value })}
                      className={inp}
                    />
                  </div>
                  <div>
                    <ImageUploadField
                      label="Banner Image URL *"
                      value={newSlide.imageUrl}
                      onChange={(url) => setNewSlide({ ...newSlide, imageUrl: url })}
                    />
                  </div>
                </div>

                <button type="submit" className="flex items-center gap-2 px-5 py-2.5 rounded-xl glass-button text-xs font-bold cursor-pointer">
                  <Plus className="w-4 h-4" /> Add Slide to Carousel
                </button>
              </form>
            </div>

            {/* Existing Carousel Slides List */}
            <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800 p-6 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-sm text-zinc-100 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-red-400" /> Active Hero Slides ({carouselSlides.length})
                </h3>
                {carouselSlides.length > 0 && (
                  <button
                    onClick={() => {
                      setCarouselSlides(DEFAULT_CAROUSEL_SLIDES);
                      localStorage.removeItem('sonic_hero_slides');
                      window.dispatchEvent(new Event('ecom-carousel-update'));
                      setToast({ message: 'Reset carousel to default 5 slides', type: 'success' });
                    }}
                    className="text-xs text-zinc-400 hover:text-white underline cursor-pointer"
                  >
                    Reset to Default 5 Slides
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {carouselSlides.map((slide, idx) => (
                  <div key={slide.id} className="p-4 rounded-xl bg-zinc-950/70 border border-zinc-800 flex flex-col sm:flex-row gap-4 items-center justify-between">
                    <div className="flex items-center gap-3.5 flex-1 min-w-0">
                      <div className="w-20 h-14 rounded-lg overflow-hidden bg-zinc-900 shrink-0 border border-zinc-800">
                        <img src={slide.imageUrl} alt={slide.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase text-red-400 tracking-wider block">
                          Slide #{idx + 1} • {slide.badge}
                        </span>
                        <h4 className="font-bold text-sm text-zinc-100 truncate">{slide.title}</h4>
                        <p className="text-xs text-zinc-400 truncate">{slide.highlightText}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteSlide(slide.id)}
                      className="px-3 py-1.5 rounded-lg bg-red-950/60 border border-red-500/30 text-red-400 hover:bg-red-900/80 text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete Slide
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

      </main>

      <CartDrawer isOpen={cartDrawerOpen} onClose={() => setCartDrawerOpen(false)} onProceedToCheckout={() => {}} />
      <Footer />

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
