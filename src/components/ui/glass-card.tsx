'use client';

import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  enableTilt?: boolean;
  enableSpotlight?: boolean;
  onClick?: () => void;
}

export function GlassCard({
  children,
  className = '',
  enableTilt = true,
  enableSpotlight = true,
  onClick,
}: GlassCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  // Mouse position relative to card element
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Spring physics smooth motion values
  const mouseX = useSpring(x, { stiffness: 300, damping: 30 });
  const mouseY = useSpring(y, { stiffness: 300, damping: 30 });

  // 3D Tilt rotations
  const rotateX = useTransform(mouseY, [-150, 150], [8, -8]);
  const rotateY = useTransform(mouseX, [-150, 150], [-8, 8]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    x.set(e.clientX - centerX);
    y.set(e.clientY - centerY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const spotlightBg = useTransform(
    [mouseX, mouseY],
    ([latestX, latestY]: number[]) =>
      `radial-gradient(400px circle at ${(latestX || 0) + 150}px ${(latestY || 0) + 150}px, rgba(99,102,241,0.15), transparent 80%)`
  );

  return (
    <motion.div
      ref={ref}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX: enableTilt ? rotateX : 0,
        rotateY: enableTilt ? rotateY : 0,
        transformStyle: 'preserve-3d',
      }}
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={`relative overflow-hidden rounded-2xl bg-slate-900/50 backdrop-blur-2xl border border-white/10 shadow-2xl transition-shadow hover:shadow-indigo-500/10 ${className}`}
    >
      {/* Specular Top Edge Refraction Highlight */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent z-20 pointer-events-none" />

      {/* Mouse Radial Spotlight Follow Effect */}
      {enableSpotlight && (
        <motion.div
          className="pointer-events-none absolute -inset-px z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: spotlightBg,
          }}
        />
      )}

      <div className="relative z-20">{children}</div>
    </motion.div>
  );
}
