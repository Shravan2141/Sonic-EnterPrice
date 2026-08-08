'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';

export interface CarouselSlide {
  id: string;
  badge: string;
  badgeColor: string;
  title: string;
  highlightText: string;
  description: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
  imageUrl: string;
  stats: { label: string; value: string }[];
}

export const DEFAULT_CAROUSEL_SLIDES: CarouselSlide[] = [
  {
    id: 'slide-1',
    badge: '★ #1 Bestselling 4K CCTV',
    badgeColor: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30',
    title: 'Sonic Vision 4K Ultra HD',
    highlightText: 'Color Night Vision IP Camera',
    description: 'Industrial grade 8MP 4K surveillance camera with human & vehicle AI motion tracking, IP67 weatherproof metal housing, and remote mobile live view.',
    primaryCtaText: 'Explore 4K Cameras',
    primaryCtaLink: '#catalog',
    secondaryCtaText: '3-Year Warranty',
    secondaryCtaLink: '#catalog',
    imageUrl: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=1200&auto=format&fit=crop&q=80',
    stats: [
      { label: 'Resolution', value: '4K 8MP' },
      { label: 'Night Vision', value: 'Full Color' },
      { label: 'Rating', value: '4.9 ★' },
    ],
  },
  {
    id: 'slide-2',
    badge: '★ Heavy Industrial Leader',
    badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    title: '500kg Industrial Platform Scale',
    highlightText: 'Certified Accuracy & Dual LED',
    description: 'Heavy duty stainless steel weighing platform scale with dual LED displays, 48-hour battery backup, and official NABL calibration certificate.',
    primaryCtaText: 'View Industrial Scales',
    primaryCtaLink: '#catalog',
    secondaryCtaText: 'Get Bulk Quote',
    secondaryCtaLink: '#catalog',
    imageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=1200&auto=format&fit=crop&q=80',
    stats: [
      { label: 'Capacity', value: '500 KG' },
      { label: 'Battery Run', value: '48 Hours' },
      { label: 'Accuracy', value: '±50g' },
    ],
  },
  {
    id: 'slide-3',
    badge: '★ 360° Outdoor Smart Dome',
    badgeColor: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
    title: '360° Wireless PTZ Smart Dome',
    highlightText: 'Auto Human Motion Tracking',
    description: 'Pan-Tilt-Zoom outdoor smart WiFi dome camera with 360° auto-tracking coverage, 5MP Super HD clarity, spotlight siren alarm, and cloud recording.',
    primaryCtaText: 'Shop PTZ Domes',
    primaryCtaLink: '#catalog',
    secondaryCtaText: 'Siren Alarm',
    secondaryCtaLink: '#catalog',
    imageUrl: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=1200&auto=format&fit=crop&q=80',
    stats: [
      { label: 'Pan / Tilt', value: '355° / 90°' },
      { label: 'Resolution', value: '5MP HD' },
      { label: 'Audio', value: '2-Way Mic' },
    ],
  },
  {
    id: 'slide-4',
    badge: '★ Retail Supermarket Standard',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    title: 'Barcode Thermal Billing Counter',
    highlightText: 'Fast Dual Display Printing',
    description: 'All-in-one electronic weighing counter scale with built-in thermal barcode label printer, 10,000 PLU memory storage, and Tally ERP sync.',
    primaryCtaText: 'Browse Billing Scales',
    primaryCtaLink: '#catalog',
    secondaryCtaText: 'PLU Memory',
    secondaryCtaLink: '#catalog',
    imageUrl: 'https://images.unsplash.com/photo-1556742049-0a67daf4005a?w=1200&auto=format&fit=crop&q=80',
    stats: [
      { label: 'Capacity', value: '35 KG' },
      { label: 'PLU Memory', value: '10,000' },
      { label: 'Printer', value: 'Thermal 80mm' },
    ],
  },
  {
    id: 'slide-5',
    badge: '★ AI Biometric Security',
    badgeColor: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
    title: 'Touchless AI Face & Fingerprint',
    highlightText: 'Smart Attendance Lock Terminal',
    description: 'Instant 0.2s facial recognition & optical fingerprint door access control system with cloud attendance reporting, battery backup, and mobile app unlock.',
    primaryCtaText: 'Shop Biometric Systems',
    primaryCtaLink: '#catalog',
    secondaryCtaText: 'Free Setup',
    secondaryCtaLink: '#catalog',
    imageUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&auto=format&fit=crop&q=80',
    stats: [
      { label: 'Speed', value: '<0.2s' },
      { label: 'Storage', value: '5,000 Faces' },
      { label: 'Security', value: 'AES 256' },
    ],
  },
];

export function HeroCarousel() {
  const [slides, setSlides] = useState<CarouselSlide[]>(DEFAULT_CAROUSEL_SLIDES);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const loadSlides = () => {
    try {
      const saved = localStorage.getItem('sonic_hero_slides');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSlides(parsed);
          return;
        }
      }
    } catch (e) {
      console.error('Failed to load slides from localStorage:', e);
    }
    setSlides(DEFAULT_CAROUSEL_SLIDES);
  };

  useEffect(() => {
    loadSlides();
    const handleUpdate = () => loadSlides();
    window.addEventListener('ecom-carousel-update', handleUpdate);
    return () => window.removeEventListener('ecom-carousel-update', handleUpdate);
  }, []);

  useEffect(() => {
    if (isPaused || slides.length === 0) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [isPaused, slides.length]);

  const activeIndex = currentIndex >= slides.length ? 0 : currentIndex;
  const slide = slides[activeIndex] || DEFAULT_CAROUSEL_SLIDES[0];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  const handleCardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('a') || target.closest('input')) {
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const halfWidth = rect.width / 2;

    if (clickX < halfWidth) {
      handlePrev();
    } else {
      handleNext();
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className="relative overflow-hidden rounded-3xl glass-card border border-red-500/20 shadow-2xl group/carousel cursor-pointer select-none max-h-[460px]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={slide.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className="grid grid-cols-1 lg:grid-cols-12 min-h-[380px] sm:min-h-[420px] max-h-[460px]"
        >
          {/* Content Left (7 cols) */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-4 z-10">
            <div className="space-y-3">
              {/* Badge */}
              <div className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full border text-xs font-bold ${slide.badgeColor}`}>
                <Sparkles className="w-3.5 h-3.5" />
                {slide.badge}
              </div>

              {/* Title */}
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-zinc-900 dark:text-white leading-[1.15]">
                {slide.title} <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 dark:from-red-500 dark:via-rose-400 dark:to-amber-400">
                  {slide.highlightText}
                </span>
              </h1>

              {/* Description */}
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 max-w-xl leading-relaxed">
                {slide.description}
              </p>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              {(slide.stats || []).map((stat) => (
                <div key={stat.label} className="p-3 rounded-2xl bg-white/70 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 backdrop-blur-md">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block">
                    {stat.label}
                  </span>
                  <span className="text-sm font-extrabold text-red-600 dark:text-red-400">
                    {stat.value}
                  </span>
                </div>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => {
                  const section = document.getElementById('catalog');
                  section?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-6 py-3.5 rounded-xl glass-button text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer shadow-lg shadow-red-600/30"
              >
                {slide.primaryCtaText} <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  const section = document.getElementById('catalog');
                  section?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-5 py-3.5 rounded-xl bg-zinc-100 dark:bg-zinc-900/80 border border-zinc-300 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:border-red-500/40 text-xs sm:text-sm font-bold transition-all cursor-pointer"
              >
                {slide.secondaryCtaText}
              </button>
            </div>
          </div>

          {/* Banner Image Right (5 cols) */}
          <div className="lg:col-span-5 relative overflow-hidden min-h-[260px] lg:min-h-full">
            <img
              src={slide.imageUrl}
              alt={slide.title}
              className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover/carousel:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-zinc-950/90 via-zinc-950/40 to-transparent dark:from-zinc-950 dark:via-zinc-950/50" />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent lg:hidden" />

            {/* Quality Seal floating badge */}
            <div className="absolute bottom-4 right-4 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold shadow-xl">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Official Sonic Enterprise Hardware
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Prev / Next Controls */}
      {slides.length > 1 && (
        <>
          <button
            onClick={handlePrev}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/40 hover:bg-black/80 backdrop-blur-md border border-white/20 text-white transition-all opacity-0 group-hover/carousel:opacity-100 cursor-pointer"
            aria-label="Previous Slide"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            onClick={handleNext}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/40 hover:bg-black/80 backdrop-blur-md border border-white/20 text-white transition-all opacity-0 group-hover/carousel:opacity-100 cursor-pointer"
            aria-label="Next Slide"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Slide Dots & Thumbnails Indicator */}
          <div className="absolute bottom-4 left-6 lg:left-12 z-20 flex items-center gap-2 max-w-[70vw] lg:max-w-md overflow-x-auto scrollbar-none py-1">
            {slides.map((s, idx) => (
              <button
                key={s.id || idx}
                onClick={() => setCurrentIndex(idx)}
                className={`h-2.5 rounded-full transition-all shrink-0 cursor-pointer ${
                  activeIndex === idx
                    ? 'w-9 bg-red-600 shadow-md shadow-red-600/50'
                    : 'w-3 bg-white/40 hover:bg-white/80'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
