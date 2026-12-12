import React from 'react';
import { X, RefreshCw } from 'lucide-react';

function formatBytes(bytes) {
  if (!bytes) return '0 KB';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(2)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

export default function ImagePreview({
  file,
  previewUrl,
  disabled,
  onRemove,
  onChangeRequest,
}) {
  if (!file || !previewUrl) return null;

  return (
    <div className="mx-auto w-full max-w-sm border border-[var(--ink-black)] bg-[var(--paper-surface)] p-4 shadow-[0_6px_0_var(--printer-bevel)]">
      <div className="mb-3 flex items-center justify-between border-b border-dashed border-[var(--border-thin)] pb-2">
        <span className="font-mono-px text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
          READY FOR SPOOL
        </span>
        <span className="font-mono-px text-[10px] text-[var(--ink-muted)]">
          {formatBytes(file.size)}
        </span>
      </div>

      <div className="relative overflow-hidden border border-[var(--border-thin)] bg-[#ebe6da]">
        <img
          src={previewUrl}
          alt="Selected picture preview"
          className="block max-h-72 w-full object-contain"
        />
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <p className="truncate font-mono-px text-[11px] text-[var(--ink-muted)]">
          {file.name}
        </p>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onChangeRequest}
            disabled={disabled}
            className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-thin)] px-2.5 py-1 text-xs text-[var(--ink-black)] transition-colors hover:border-[var(--ink-black)] disabled:opacity-40"
          >
            <RefreshCw className="h-3 w-3" />
            Change
          </button>
          <button
            type="button"
            onClick={onRemove}
            disabled={disabled}
            aria-label="Remove selected picture"
            className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-thin)] px-2.5 py-1 text-xs text-[var(--ink-black)] transition-colors hover:border-[var(--ink-black)] hover:bg-[#ece7db] disabled:opacity-40"
          >
            <X className="h-3 w-3" />
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}
