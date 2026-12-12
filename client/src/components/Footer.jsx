import React from 'react';

function formatStat(val) {
  return typeof val === 'number'
    ? new Intl.NumberFormat('en-US').format(val)
    : '—';
}

export default function Footer({ stats }) {
  return (
    <footer
      id="about"
      className="no-print mx-auto mt-auto w-full max-w-2xl px-5 pt-6 pb-10 text-center"
    >
      <p className="text-sm text-[var(--ink-black)]">
        Leave your favourite memory for someone.
      </p>

      <div className="font-mono-px mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-[var(--ink-muted)]">
        <span>PX-58 THERMAL</span>
        <span aria-hidden="true">·</span>
        <span>{formatStat(stats?.totalExchanged)} exchanged</span>
        <span aria-hidden="true">·</span>
        <span>{formatStat(stats?.totalUploaded)} uploaded</span>
        <span aria-hidden="true">·</span>
        <span>{formatStat(stats?.pendingCount)} waiting</span>
      </div>

      <p className="mx-auto mt-3 max-w-md text-[11px] leading-relaxed text-[var(--ink-muted)]">
        No accounts or personal tracking. EXIF &amp; location metadata are
        stripped server-side, and each photograph is delivered once.
      </p>
    </footer>
  );
}
