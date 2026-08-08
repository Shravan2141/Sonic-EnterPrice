'use client';

import React, { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { Product } from '@/types';
import {
  addToWishlistStorage,
  removeFromWishlistStorage,
  isInWishlistStorage,
} from '@/lib/cart/wishlist';

interface WishlistButtonProps {
  product: Product;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function WishlistButton({ product, className = '', size = 'md' }: WishlistButtonProps) {
  const [inWishlist, setInWishlist] = useState(false);

  useEffect(() => {
    isInWishlistStorage(product.id).then(setInWishlist);

    const handleUpdate = () => {
      isInWishlistStorage(product.id).then(setInWishlist);
    };

    window.addEventListener('ecom-wishlist-update', handleUpdate);
    return () => window.removeEventListener('ecom-wishlist-update', handleUpdate);
  }, [product.id]);

  const toggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inWishlist) {
      await removeFromWishlistStorage(product.id);
      setInWishlist(false);
    } else {
      await addToWishlistStorage(product);
      setInWishlist(true);
    }
  };

  const iconSizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  const btnSizes = {
    sm: 'p-1.5 rounded-lg',
    md: 'p-2 rounded-xl',
    lg: 'p-3 rounded-2xl',
  };

  return (
    <motion.button
      whileTap={{ scale: 0.85 }}
      whileHover={{ scale: 1.1 }}
      onClick={toggleWishlist}
      className={`${btnSizes[size]} backdrop-blur-md transition-all border ${
        inWishlist
          ? 'bg-red-950/80 border-red-500/50 text-red-500 shadow-lg shadow-red-500/20'
          : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-red-400 hover:border-red-500/30'
      } ${className}`}
      aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
    >
      <Heart className={`${iconSizes[size]} ${inWishlist ? 'fill-red-500' : ''}`} />
    </motion.button>
  );
}
