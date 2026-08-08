'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ShoppingCart, Check, Zap, Eye, Maximize2, X, Building2 } from 'lucide-react';
import { Product } from '@/types';
import { CloudinaryImage } from './CloudinaryImage';
import { formatCurrency } from '@/lib/utils';
import { addToCartStorage } from '@/lib/cart/indexeddb-cart';
import { WishlistButton } from './WishlistButton';
import { ImageMagnifierLightbox } from './ImageMagnifierLightbox';
import { getOptimizedImageUrl } from '@/lib/cloudinary/image-pipeline';

interface ProductCardProps {
  product: Product;
  onOpenCart?: () => void;
}

export function ProductCard({ product, onOpenCart }: ProductCardProps) {
  const [added, setAdded] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [hovered, setHovered] = useState(false);

  const primaryImage = product.images?.[0] || {
    r2Key: 'products/placeholder.jpg',
    cloudinaryUrl: getOptimizedImageUrl('products/cctv-bullet-1.jpg'),
    alt: product.name,
  };

  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) * 100
        )
      : null;

  const stockStatus =
    product.stockCount <= 0
      ? { label: 'Out of Stock', color: 'text-red-600 dark:text-red-400', dot: 'bg-red-500' }
      : product.stockCount <= 5
      ? { label: `Only ${product.stockCount} left`, color: 'text-amber-600 dark:text-amber-400', dot: 'bg-amber-500 dark:bg-amber-400' }
      : { label: 'In Stock', color: 'text-emerald-600 dark:text-emerald-400', dot: 'bg-emerald-500 dark:bg-emerald-400' };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await addToCartStorage(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
    if (onOpenCart) onOpenCart();
  };

  return (
    <>
      <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 280, damping: 28 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="relative flex flex-col overflow-hidden rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-white/90 dark:bg-zinc-950/60 backdrop-blur-xl group"
      style={{
        boxShadow: hovered
          ? '0 16px 40px rgba(0,0,0,0.18), 0 0 0 1px rgba(255,255,255,0.2), 0 0 24px rgba(0,0,0,0.1)'
          : '0 4px 16px rgba(0,0,0,0.06)',
        transition: 'box-shadow 0.3s ease',
      }}
    >
      {/* ── Image Section (Aspect 16/10 for reduced height) ── */}
      <div
        className="relative overflow-hidden bg-zinc-100 dark:bg-zinc-900"
        style={{ aspectRatio: '16/10' }}
      >
        {/* Clickable image area */}
        <Link
          href={`/products/${product.slug}`}
          aria-label={`View ${product.name}`}
          className="block w-full h-full"
          tabIndex={-1}
        >
          <CloudinaryImage
            r2KeyOrUrl={primaryImage.cloudinaryUrl || primaryImage.r2Key}
            alt={primaryImage.alt || product.name}
            width={600}
            height={375}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
          />
          {/* Vignette */}
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
        </Link>

        {/* Quick View button */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.18 }}
              className="absolute inset-x-0 bottom-2.5 flex items-center justify-center z-20 pointer-events-none"
            >
              <Link
                href={`/products/${product.slug}`}
                className="pointer-events-auto inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-zinc-900/85 dark:bg-white/15 backdrop-blur-md border border-white/20 text-white text-[10px] font-semibold hover:bg-zinc-900 transition-colors shadow-md"
              >
                <Eye className="w-3 h-3" /> Quick View
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Badges top-left */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10 pointer-events-none">
          {product.isFeatured && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider bg-red-600 text-white rounded-full shadow-md">
              <Zap className="w-2.5 h-2.5" /> Featured
            </span>
          )}
          {discountPct && (
            <span className="px-2 py-0.5 text-[9px] font-black uppercase bg-amber-500 text-zinc-900 rounded-full shadow-sm">
              -{discountPct}%
            </span>
          )}
        </div>

        {/* Wishlist top-right */}
        <div className="absolute top-2.5 right-2.5 z-20">
          <WishlistButton product={product} size="sm" />
        </div>

        {/* Quick Zoom Inspection Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setQuickViewOpen(true);
          }}
          className="absolute bottom-2.5 right-2.5 z-20 px-2.5 py-1 rounded-full bg-black/70 hover:bg-black text-white text-[10px] font-bold backdrop-blur-md border border-white/20 opacity-0 group-hover/card:opacity-100 transition-all flex items-center gap-1 shadow-lg cursor-pointer"
          title="Zoom & Quick Inspect"
        >
          <Maximize2 className="w-3 h-3 text-white" /> Zoom
        </button>
      </div>

      {/* ── Compact Card Body ── */}
      <div className="flex flex-col flex-1 p-3.5 gap-2">
        {/* Brand + Category + Rating + Stock Row */}
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
            {/* Brand Badge */}
            <span className="text-[9px] font-extrabold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700/80 px-2 py-0.5 rounded-md flex items-center gap-1 truncate max-w-[110px]">
              <Building2 className="w-2.5 h-2.5 text-zinc-400 shrink-0" />
              <span className="truncate">{product.brand || 'SonicTech'}</span>
            </span>

            {/* Category Badge */}
            <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100 bg-zinc-100 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700/80 px-2 py-0.5 rounded-md truncate max-w-[110px]">
              {product.category}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Inline Compact Stock Indicator */}
            <div className="flex items-center gap-1">
              <span className={`w-1.5 h-1.5 rounded-full ${stockStatus.dot}`} />
              <span className={`text-[9px] font-semibold ${stockStatus.color}`}>
                {stockStatus.label}
              </span>
            </div>
            {/* Rating */}
            <div className="flex items-center gap-0.5">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span className="text-[10px] font-bold text-zinc-800 dark:text-zinc-200">{product.rating}</span>
            </div>
          </div>
        </div>

        {/* Title & Description */}
        <div className="flex-1 min-h-[44px]">
          <Link href={`/products/${product.slug}`} className="group/title">
            <h3 className="font-bold text-[13px] leading-tight text-zinc-900 dark:text-zinc-100 group-hover/title:text-red-600 dark:group-hover/title:text-red-400 transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>
          <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 line-clamp-1 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Divider */}
        <div className="h-px bg-zinc-200 dark:bg-white/10 my-0.5" />

        {/* Price + Add to Cart */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-base font-black text-zinc-900 dark:text-white tracking-tight">
              {formatCurrency(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-[10px] text-zinc-400 line-through leading-none">
                {formatCurrency(product.originalPrice)}
              </span>
            )}
          </div>

          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={handleAddToCart}
            disabled={!product.inStock || product.stockCount <= 0}
            className={`relative flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-bold
              transition-all duration-300 overflow-hidden cursor-pointer
              disabled:opacity-40 disabled:cursor-not-allowed
              ${
                added
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'bg-gradient-to-br from-red-600 to-red-700 text-white shadow-md shadow-red-600/30 hover:from-red-500 hover:to-red-600 hover:shadow-red-500/40'
              }`}
          >
            {/* Gloss shine */}
            <span className="absolute inset-x-0 top-0 h-1/2 bg-white/10 rounded-t-xl pointer-events-none" />
            <AnimatePresence mode="wait">
              {added ? (
                <motion.span
                  key="added"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="flex items-center gap-1"
                >
                  <Check className="w-3 h-3" /> Added!
                </motion.span>
              ) : (
                <motion.span
                  key="add"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="flex items-center gap-1"
                >
                  <ShoppingCart className="w-3 h-3" /> Add
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </motion.article>

    {/* Quick View & Image Magnifier Inspection Modal */}
    <AnimatePresence>
      {quickViewOpen && (
        <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative w-full max-w-4xl bg-zinc-950 border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4 overflow-y-auto max-h-[90vh]"
          >
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-zinc-400">
                  Quick Inspect
                </span>
                <span className="text-xs text-zinc-600">•</span>
                <span className="text-xs font-bold text-zinc-300">
                  {product.category}
                </span>
              </div>
              <button
                onClick={() => setQuickViewOpen(false)}
                className="p-1.5 rounded-xl text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <ImageMagnifierLightbox
                images={
                  product.images?.length
                    ? product.images.map((img) => ({ cloudinaryUrl: img.cloudinaryUrl, alt: img.alt }))
                    : [{ cloudinaryUrl: primaryImage.cloudinaryUrl, alt: product.name }]
                }
                selectedIndex={selectedImageIndex}
                onSelectIndex={setSelectedImageIndex}
                productName={product.name}
              />

              <div className="space-y-4">
                {/* Brand Badge + Category Pill */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-zinc-100 bg-zinc-900 border border-zinc-700/80 rounded-lg flex items-center gap-1.5 shadow-sm">
                    <Building2 className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Brand: {product.brand || 'SonicTech'}</span>
                  </span>

                  <span className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-zinc-300 bg-zinc-900/60 border border-zinc-800 rounded-lg">
                    {product.category}
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-extrabold text-white">{product.name}</h3>
                <p className="text-xs text-zinc-300 leading-relaxed">{product.description}</p>
                <div className="text-2xl font-black text-white">{formatCurrency(product.price)}</div>
                <button
                  onClick={handleAddToCart}
                  className="w-full py-3.5 rounded-xl glass-button text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-black/40"
                >
                  <ShoppingCart className="w-4 h-4" /> Add to Cart
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
    </>
  );
}
