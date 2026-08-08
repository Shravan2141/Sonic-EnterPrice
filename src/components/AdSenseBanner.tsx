'use client';

import React, { useEffect } from 'react';
import { Sparkles, DollarSign } from 'lucide-react';

interface AdSenseBannerProps {
  client?: string; // e.g. 'ca-pub-1234567890123456'
  slot?: string;   // e.g. '9876543210'
  format?: 'auto' | 'fluid' | 'rectangle';
  className?: string;
}

export function AdSenseBanner({
  client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '',
  slot = process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID || '',
  format = 'auto',
  className = '',
}: AdSenseBannerProps) {
  useEffect(() => {
    if (client && slot && typeof window !== 'undefined') {
      try {
        // @ts-expect-error Google AdSense window global push
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (err) {
        console.error('AdSense script error:', err);
      }
    }
  }, [client, slot]);

  // If real AdSense credentials are configured, render live Google AdSense Tag
  if (client && slot) {
    return (
      <div className={`my-6 text-center overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/40 p-4 ${className}`}>
        <ins
          className="adsbygoogle"
          style={{ display: 'block' }}
          data-ad-client={client}
          data-ad-slot={slot}
          data-ad-format={format}
          data-full-width-responsive="true"
        />
      </div>
    );
  }

  // Placeholder preview unit before AdSense Publisher ID is attached
  return (
    <div className={`my-6 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-zinc-100/50 dark:bg-zinc-900/40 p-4 text-center flex flex-col sm:flex-row items-center justify-between gap-4 ${className}`}>
      <div className="flex items-center gap-3 text-left">
        <div className="w-9 h-9 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
          <DollarSign className="w-4 h-4" />
        </div>
        <div>
          <h4 className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
            Google AdSense Revenue Placement
            <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Ready for AdSense ID
            </span>
          </h4>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Ad space reserved between hardware categories. Earn passive CPM & CPC revenue.
          </p>
        </div>
      </div>

      <div className="text-[10px] text-zinc-400 font-mono bg-zinc-200/60 dark:bg-zinc-800/60 px-3 py-1.5 rounded-lg shrink-0">
        NEXT_PUBLIC_ADSENSE_CLIENT_ID
      </div>
    </div>
  );
}
