'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { getOptimizedImageUrl, getBlurDataUrl, ImageTransformOptions } from '@/lib/cloudinary/image-pipeline';

interface CloudinaryImageProps {
  r2KeyOrUrl: string;
  alt: string;
  width?: number;
  height?: number;
  priority?: boolean;
  className?: string;
  transformOptions?: ImageTransformOptions;
}

export function CloudinaryImage({
  r2KeyOrUrl,
  alt,
  width = 800,
  height = 800,
  priority = false,
  className = '',
  transformOptions,
}: CloudinaryImageProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  const optimizedSrc = getOptimizedImageUrl(r2KeyOrUrl, {
    width,
    height,
    quality: 'auto',
    format: 'auto',
    ...transformOptions,
  });

  const blurPlaceholder = getBlurDataUrl(10, 10);

  return (
    <div className={`relative overflow-hidden bg-slate-900/40 ${className}`}>
      <Image
        src={error ? 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80' : optimizedSrc}
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        placeholder="blur"
        blurDataURL={blurPlaceholder}
        onLoad={() => setIsLoading(false)}
        onError={() => {
          setIsLoading(false);
          setError(true);
        }}
        className={`w-full h-full object-cover transition-all duration-500 ${
          isLoading ? 'scale-105 blur-sm opacity-60' : 'scale-100 blur-0 opacity-100'
        }`}
      />
      {isLoading && (
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" />
      )}
    </div>
  );
}
