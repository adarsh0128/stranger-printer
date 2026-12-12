import React from 'react';
import { motion } from 'framer-motion';

export default function LoadingAnimation() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="thermal-serrated-bottom mx-auto w-full max-w-[330px] border-x border-t border-[var(--border-thin)] bg-[var(--paper-surface)] px-5 pt-6 pb-8 shadow-sm"
    >
      <div className="mb-4 flex items-center justify-between border-b border-dashed border-[var(--border-thin)] pb-2.5">
        <span className="font-mono-px text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
          PX-58 FEEDING...
        </span>
        <motion.span
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.1, repeat: Infinity }}
          className="h-2 w-2 rounded-full bg-[#4be07a]"
        />
      </div>

      {/* Thermal photo skeleton */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border border-[var(--border-thin)] bg-[#ebe6da]">
        <motion.div
          animate={{ y: ['-100%', '100%'] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
          className="h-12 w-full bg-gradient-to-b from-transparent via-white/60 to-transparent"
        />
      </div>

      <div className="mt-4 space-y-2">
        <div className="h-2.5 w-3/4 animate-pulse bg-[#e6e0d3]" />
        <div className="h-2 w-1/2 animate-pulse bg-[#ece7dc]" />
      </div>

      <p className="font-mono-px mt-5 text-center text-[11px] text-[var(--ink-muted)]">
        Waiting for a stranger&apos;s picture...
      </p>
    </div>
  );
}
