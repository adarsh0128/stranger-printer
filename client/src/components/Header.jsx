import React from 'react';

export default function Header({ totalExchanged, pendingCount }) {
  const formattedTotal =
    typeof totalExchanged === 'number'
      ? new Intl.NumberFormat('en-US').format(totalExchanged)
      : '—';

  return (
    <header className="no-print mx-auto w-full max-w-4xl px-5 pt-7 pb-2 text-center">
      <div className="flex flex-col items-center gap-2">
        <div className="inline-flex items-center gap-2 font-mono-px text-[11px] uppercase tracking-[0.2em] text-[var(--ink-muted)]">
          <span>Stranger Printer</span>
          <span aria-hidden="true">·</span>
          <span>PX-58</span>
        </div>

        <div
          className="inline-flex items-center gap-2 text-xs text-[var(--ink-muted)]"
          aria-label="Total pictures printed so far"
        >
          <span
            className="h-1.5 w-1.5 rounded-full bg-[#4be07a]"
            aria-hidden="true"
          />
          <span>
            <strong className="font-medium text-[var(--ink-black)]">
              {formattedTotal}
            </strong>{' '}
            {totalExchanged === 1 ? 'picture' : 'pictures'} printed so far
          </span>
          {typeof pendingCount === 'number' && (
            <span className="font-mono-px text-[11px] text-[var(--ink-muted)]">
              ({pendingCount} waiting)
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
