'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  X,
  RotateCcw,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

interface ImageMagnifierLightboxProps {
  images: { cloudinaryUrl: string; alt: string }[];
  selectedIndex: number;
  onSelectIndex: (idx: number) => void;
  productName: string;
}

export function ImageMagnifierLightbox({
  images,
  selectedIndex,
  onSelectIndex,
  productName,
}: ImageMagnifierLightboxProps) {
  const currentImage = images[selectedIndex] || images[0];

  /* Magnifier Lens State */
  const [showMagnifier, setShowMagnifier] = useState(false);
  const [lensPos, setLensPos] = useState({ x: 0, y: 0, bgX: 0, bgY: 0 });

  /* Lightbox Modal State */
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const containerRef = useRef<HTMLDivElement>(null);

  /* Mouse move handler for Magnifier Lens hover */
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const bgX = (x / rect.width) * 100;
    const bgY = (y / rect.height) * 100;

    setLensPos({ x, y, bgX, bgY });
  };

  /* Keyboard shortcut handling in Lightbox */
  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
        setZoomScale(1);
      } else if (e.key === 'ArrowLeft') {
        onSelectIndex(selectedIndex === 0 ? images.length - 1 : selectedIndex - 1);
        setZoomScale(1);
      } else if (e.key === 'ArrowRight') {
        onSelectIndex((selectedIndex + 1) % images.length);
        setZoomScale(1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen, selectedIndex, images.length, onSelectIndex]);

  const handlePrevImage = () => {
    onSelectIndex(selectedIndex === 0 ? images.length - 1 : selectedIndex - 1);
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
  };

  const handleNextImage = () => {
    onSelectIndex((selectedIndex + 1) % images.length);
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
  };

  const handleZoomIn = () => {
    setZoomScale((prev) => Math.min(prev + 0.5, 3.5));
  };

  const handleZoomOut = () => {
    setZoomScale((prev) => {
      const next = Math.max(prev - 0.5, 1);
      if (next === 1) setPanOffset({ x: 0, y: 0 });
      return next;
    });
  };

  const handleResetZoom = () => {
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
  };

  /* Pan Dragging in Lightbox when zoomed in */
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomScale <= 1) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
  };

  const handleDragMove = (e: React.MouseEvent) => {
    if (!isDragging || zoomScale <= 1) return;
    setPanOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div className="space-y-4 select-none">
      {/* Main Image Container with Magnifier Lens */}
      <div
        ref={containerRef}
        onMouseEnter={() => setShowMagnifier(true)}
        onMouseLeave={() => setShowMagnifier(false)}
        onMouseMove={handleMouseMove}
        onClick={() => setLightboxOpen(true)}
        className="relative overflow-hidden rounded-3xl bg-zinc-900 border border-zinc-200 dark:border-zinc-800 aspect-[4/3] cursor-zoom-in group/magnifier shadow-2xl"
      >
        <img
          src={currentImage.cloudinaryUrl}
          alt={currentImage.alt || productName}
          className="w-full h-full object-cover transition-transform duration-300"
        />

        {/* Floating Expand Icon Hint */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white text-xs font-bold shadow-lg opacity-80 group-hover/magnifier:opacity-100 transition-opacity">
          <Maximize2 className="w-3.5 h-3.5" /> Fullscreen View
        </div>

        {/* Magnifier Hover Lens Overlay Box */}
        {showMagnifier && (
          <div
            className="absolute pointer-events-none w-44 h-44 rounded-2xl border-2 border-red-500 shadow-2xl overflow-hidden bg-no-repeat z-30 transition-transform duration-75"
            style={{
              left: `${lensPos.x - 88}px`,
              top: `${lensPos.y - 88}px`,
              backgroundImage: `url("${currentImage.cloudinaryUrl}")`,
              backgroundPosition: `${lensPos.bgX}% ${lensPos.bgY}%`,
              backgroundSize: '280%',
              boxShadow: '0 0 35px rgba(220, 38, 38, 0.4), inset 0 0 15px rgba(0,0,0,0.5)',
            }}
          />
        )}
      </div>

      {/* Thumbnails Row Selector */}
      {images.length > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => onSelectIndex(idx)}
              className={`w-20 h-16 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                selectedIndex === idx
                  ? 'border-red-600 ring-2 ring-red-500/40 shadow-lg scale-105'
                  : 'border-zinc-200 dark:border-zinc-800 opacity-60 hover:opacity-100'
              }`}
            >
              <img src={img.cloudinaryUrl} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] bg-black/95 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-6"
          >
            {/* Lightbox Header Bar */}
            <div className="flex items-center justify-between text-white z-20 border-b border-white/10 pb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-red-500 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> High-Resolution Inspection
                </span>
                <h3 className="text-sm sm:text-base font-extrabold truncate max-w-md">{productName}</h3>
              </div>

              {/* Controls Bar */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleZoomIn}
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={handleZoomOut}
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                {zoomScale > 1 && (
                  <button
                    onClick={handleResetZoom}
                    className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                    title="Reset Zoom"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                <div className="h-6 w-[1px] bg-white/20 mx-1" />
                <button
                  onClick={() => {
                    setLightboxOpen(false);
                    setZoomScale(1);
                  }}
                  className="p-2.5 rounded-xl bg-red-600/90 hover:bg-red-600 text-white transition-colors cursor-pointer shadow-lg shadow-red-600/40"
                  title="Close Lightbox (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Lightbox Center Image Viewport */}
            <div
              className="relative flex-1 flex items-center justify-center overflow-hidden my-4 cursor-grab active:cursor-grabbing"
              onMouseDown={handleMouseDown}
              onMouseMove={handleDragMove}
              onMouseUp={handleMouseUp}
            >
              {/* Previous Image Button */}
              {images.length > 1 && (
                <button
                  onClick={handlePrevImage}
                  className="absolute left-4 z-30 p-3 rounded-full bg-black/60 hover:bg-black/90 border border-white/20 text-white transition-all cursor-pointer shadow-2xl"
                  aria-label="Previous Image"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              )}

              {/* Main Image Frame */}
              <motion.img
                key={currentImage.cloudinaryUrl}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: zoomScale, opacity: 1, x: panOffset.x, y: panOffset.y }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                src={currentImage.cloudinaryUrl}
                alt={productName}
                className="max-h-[75vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl pointer-events-none"
                style={{ transform: `scale(${zoomScale}) translate(${panOffset.x}px, ${panOffset.y}px)` }}
              />

              {/* Next Image Button */}
              {images.length > 1 && (
                <button
                  onClick={handleNextImage}
                  className="absolute right-4 z-30 p-3 rounded-full bg-black/60 hover:bg-black/90 border border-white/20 text-white transition-all cursor-pointer shadow-2xl"
                  aria-label="Next Image"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              )}
            </div>

            {/* Lightbox Bottom Footer & Thumbnail Strip */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-4 z-20">
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Official Sonic High-Def Factory Inspection View
              </div>

              {images.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        onSelectIndex(idx);
                        setZoomScale(1);
                      }}
                      className={`w-14 h-11 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                        selectedIndex === idx
                          ? 'border-red-500 ring-2 ring-red-500/50 scale-105'
                          : 'border-white/20 opacity-50 hover:opacity-100'
                      }`}
                    >
                      <img src={img.cloudinaryUrl} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
