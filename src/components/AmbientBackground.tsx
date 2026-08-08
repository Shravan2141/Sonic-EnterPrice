'use client';

import React from 'react';

export function AmbientBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {/* Base background fill */}
      <div className="absolute inset-0 bg-[#FFFFFF] dark:bg-[#000000] transition-colors duration-300" />

      {/* Titanium White / Silver top light orb */}
      <div className="absolute -top-40 left-1/4 w-[600px] h-[600px] bg-white/5 dark:bg-white/10 rounded-full blur-[140px] opacity-60" />

      {/* Slate Silver right light orb */}
      <div className="absolute top-1/3 -right-40 w-[550px] h-[550px] bg-zinc-400/5 dark:bg-zinc-300/10 rounded-full blur-[160px] opacity-50" />

      {/* Deep Obsidian bottom left light orb */}
      <div className="absolute bottom-10 left-[-100px] w-[500px] h-[500px] bg-zinc-800/10 dark:bg-zinc-700/10 rounded-full blur-[150px] opacity-40" />
    </div>
  );
}
