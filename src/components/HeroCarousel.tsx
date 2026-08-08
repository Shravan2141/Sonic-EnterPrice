'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ExternalLink, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export interface CarouselSlide {
  id: string;
  imageUrl: string;
  linkUrl?: string;
  linkType?: 'internal' | 'external';
  title?: string;
}

export const DEFAULT_CAROUSEL_SLIDES: CarouselSlide[] = [];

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
    setSlides([]);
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
    }, 5000);
    return () => clearInterval(interval);
  }, [isPaused, slides.length]);

  if (slides.length === 0) {
    return null;
  }

  const activeIndex = currentIndex >= slides.length ? 0 : currentIndex;
  const slide = slides[activeIndex];

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  const linkTarget = slide.linkUrl || '#catalog';
  const isExternal = slide.linkType === 'external' || linkTarget.startsWith('http://') || linkTarget.startsWith('https://');

  const handleInternalClick = (e: React.MouseEvent) => {
    if (linkTarget.startsWith('#')) {
      e.preventDefault();
      const el = document.getElementById(linkTarget.substring(1));
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const renderSlideContent = () => (
    <div className="relative w-full h-56 sm:h-80 md:h-[420px] rounded-3xl overflow-hidden border border-zinc-800/80 shadow-2xl group/slide">
      {/* Slide Image - Full Edge-to-Edge Cover */}
      <img
        src={slide.imageUrl}
        alt={slide.title || 'Hero Banner'}
        className="w-full h-full object-cover rounded-3xl transition-transform duration-700 ease-out group-hover/slide:scale-102"
      />

      {/* Subtle Redirect Badge */}
      {slide.linkUrl && (
        <div className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/75 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold shadow-xl">
          {isExternal ? (
            <>
              External Link <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
            </>
          ) : (
            <>
              Explore Link <ArrowRight className="w-3.5 h-3.5 text-red-400" />
            </>
          )}
        </div>
      )}
    </div>
  );

  return (
    <section className="max-w-5xl mx-auto my-4 sm:my-6 px-4">
      <div
        className="relative group/carousel cursor-pointer"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id || activeIndex}
            initial={{ opacity: 0, scale: 0.98, x: 30 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.98, x: -30 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            {isExternal ? (
              <a
                href={linkTarget}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full"
              >
                {renderSlideContent()}
              </a>
            ) : (
              <Link
                href={linkTarget.startsWith('#') ? '#' : linkTarget}
                onClick={handleInternalClick}
                className="block w-full"
              >
                {renderSlideContent()}
              </Link>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Carousel Prev/Next Arrows */}
        {slides.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/60 hover:bg-black backdrop-blur-md border border-zinc-800 text-white transition-all opacity-0 group-hover/carousel:opacity-100 cursor-pointer shadow-lg"
              aria-label="Previous Slide"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              onClick={handleNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/60 hover:bg-black backdrop-blur-md border border-zinc-800 text-white transition-all opacity-0 group-hover/carousel:opacity-100 cursor-pointer shadow-lg"
              aria-label="Next Slide"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Slide Dots Indicator */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10">
              {slides.map((s, idx) => (
                <button
                  key={s.id || idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentIndex(idx);
                  }}
                  className={`h-2 rounded-full transition-all shrink-0 cursor-pointer ${
                    activeIndex === idx
                      ? 'w-7 bg-red-600 shadow-md shadow-red-600/50'
                      : 'w-2 bg-zinc-600 hover:bg-zinc-300'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
