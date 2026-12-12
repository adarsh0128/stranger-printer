import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Printer,
  Flag,
  AlertCircle,
  Eye,
  Upload,
  Loader2,
} from 'lucide-react';
import LoadingAnimation from './LoadingAnimation.jsx';

function formatTimestamp(isoString) {
  if (!isoString) return 'JUST NOW';
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return 'JUST NOW';
  }
}

export default function PictureDisplay({
  image,
  queueEmpty,
  hasPrintedOnce,
  loading,
  error,
  reporting,
  reported,
  onClickPrintButton,
  onClickLeaveButton,
  onPhysicalPrint,
  onReport,
}) {
  const [thermalMono, setThermalMono] = useState(false);

  return (
    <section
      id="receive"
      className="no-print mx-auto flex w-full max-w-4xl flex-col items-center px-4 pt-4 pb-12"
    >
      {/* Centered Action Bar matching screenshot structure with curved handwritten notes */}
      <div className="relative mt-2 grid w-full max-w-[360px] grid-cols-2 items-start gap-x-3 gap-y-2 md:flex md:w-auto md:max-w-none md:items-center md:justify-center md:gap-4">
        {/* Left CTA: Print picture */}
        <div className="relative flex flex-col items-center">
          <button
            type="button"
            onClick={onClickPrintButton}
            disabled={loading}
            className="inline-flex h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--ink-black)] bg-[var(--printer-slate)] px-5 text-sm font-semibold text-[#faf7f0] shadow-[0_3px_0_#111311] transition-all hover:-translate-y-0.5 hover:bg-[#1b201d] active:translate-y-0 disabled:cursor-wait disabled:opacity-75 md:w-[178px]"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Printing...</span>
              </>
            ) : (
              <span>Print picture</span>
            )}
          </button>

          {/* Desktop left-flanking note + curved arrow */}
          <div className="pointer-events-none mt-2 flex flex-col items-center md:absolute md:top-10 md:-left-[235px] md:mt-0 md:w-[210px] md:items-end">
            <svg
              viewBox="0 0 80 42"
              className="hidden h-9 w-16 text-[var(--ink-black)] md:mr-2 md:block"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M12 36 C 14 14, 42 10, 72 13"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                d="M64 7 L73 13 L64 19"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <p className="font-handwritten -rotate-2 text-center text-[20px] leading-[1.05] text-[var(--ink-black)] md:rotate-3 md:text-right md:text-[23px]">
              A stranger&apos;s picture
              <br />
              is waiting for you
            </p>
          </div>
        </div>

        {/* Right CTA: Leave a picture */}
        <div className="relative flex flex-col items-center">
          <button
            type="button"
            onClick={onClickLeaveButton}
            disabled={loading}
            className="inline-flex h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border-[1.5px] border-[var(--ink-black)] bg-[var(--paper-surface)] px-5 text-sm font-semibold text-[var(--ink-black)] shadow-[0_3px_0_var(--border-thin)] transition-all hover:-translate-y-0.5 hover:bg-[var(--printer-terracotta)] hover:text-[#faf7f0] active:translate-y-0 disabled:opacity-60 md:w-[178px]"
          >
            <span>Leave a picture</span>
          </button>

          {/* Desktop right-flanking note + curved arrow */}
          <div className="pointer-events-none mt-2 flex flex-col items-center md:absolute md:top-10 md:-right-[235px] md:mt-0 md:w-[210px] md:items-start">
            <svg
              viewBox="0 0 80 42"
              className="hidden h-9 w-16 text-[var(--ink-black)] md:ml-2 md:block"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M6 12 C 36 10, 58 18, 62 36"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                d="M54 29 L62 37 L68 27"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <p className="font-handwritten rotate-2 text-center text-[20px] leading-[1.05] text-[var(--ink-black)] md:-rotate-3 md:text-left md:text-[23px]">
              Drop one picture
              <br />
              for the next stranger
            </p>
          </div>
        </div>
      </div>

      {/* Original Two-Tone Field-Recorder Inspired PX-58 Thermal Printer Stage */}
      <div className="relative mt-10 flex w-full flex-col items-center md:mt-20">
        {/* Top Paper Roll Cartridge & Smoked Window */}
        <div className="relative z-10 flex w-[230px] flex-col items-center">
          <div className="h-[54px] w-[204px] rounded-t-xl border-[1.5px] border-b-0 border-[var(--ink-black)] bg-gradient-to-b from-[#fcf9f2] via-[#f4efe3] to-[#dfd7c6] shadow-inner">
            <div className="mx-3 mt-2 h-1.5 rounded-full bg-white/70" />
          </div>
          {/* Smoked olive-tinted cartridge collar */}
          <div className="flex h-3 w-[224px] items-center justify-between rounded-t-md border-[1.5px] border-b-0 border-[var(--ink-black)] bg-[#3d443e] px-2">
            <span className="h-1 w-6 rounded-full bg-white/20" />
            <span className="h-1 w-6 rounded-full bg-white/20" />
          </div>
        </div>

        {/* Printer Chassis (Matte Forest Slate + Warm Putty + Terracotta Accent) */}
        <div
          className={`relative z-20 w-[336px] max-w-full rounded-2xl border-[1.5px] border-[var(--ink-black)] bg-[var(--printer-putty)] shadow-[0_18px_36px_-18px_rgba(24,23,21,0.38),0_6px_0_#cfc6b3] ${
            loading ? 'printer-vibrating' : ''
          }`}
        >
          {/* Knurled copper side thumbwheel */}
          <div
            aria-hidden="true"
            className="knurled-wheel absolute top-11 -right-2.5 h-14 w-2.5 rounded-r-md border border-l-0 border-[var(--ink-black)] shadow-xs"
          />

          {/* Upper Matte Slate Control Deck */}
          <div className="rounded-t-[14px] border-b-[1.5px] border-[var(--ink-black)] bg-[var(--printer-slate)] px-5 pt-4 pb-4 text-[#e9e3d5]">
            <div className="flex items-center justify-between">
              {/* Perforated dot grille */}
              <div className="grid grid-cols-5 gap-1" aria-hidden="true">
                {Array.from({ length: 15 }).map((_, i) => (
                  <span
                    key={i}
                    className="h-1 w-1 rounded-full bg-[#131714]"
                  />
                ))}
              </div>

              {/* Engraved Model Plate */}
              <div className="rounded-xs border border-white/15 bg-[#1b201d] px-2.5 py-0.5">
                <span className="font-mono-px text-[9px] font-semibold uppercase tracking-[0.22em] text-[#dcd5c5]">
                  PX-58 THERMAL
                </span>
              </div>

              {/* Status LED + Brass Rivet */}
              <div className="flex items-center gap-2.5">
                <span
                  title={loading ? 'Printing' : 'Standby'}
                  className={`h-2.5 w-2.5 rounded-full border border-black/40 transition-all ${
                    loading
                      ? 'bg-[#4be07a] shadow-[0_0_10px_#4be07a]'
                      : 'bg-[#e39b4b]'
                  }`}
                />
                <span className="h-2.5 w-2.5 rounded-full border border-black/40 bg-[#9b8d74]" />
              </div>
            </div>
          </div>

          {/* Lower Warm Putty Deck + Terracotta Release Latch + Paper Slot */}
          <div className="relative px-5 pt-3.5 pb-4">
            <div className="mb-3 flex items-center justify-between">
              {/* Terracotta paper release latch */}
              <div className="flex items-center gap-2">
                <span className="h-3 w-8 rounded-sm border border-[var(--ink-black)] bg-[var(--printer-terracotta)] shadow-[0_1.5px_0_var(--ink-black)]" />
                <span className="font-mono-px text-[9px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                  FEED / 58MM
                </span>
              </div>

              {/* Circular tactile dial */}
              <div className="flex items-center gap-2">
                <span className="font-mono-px text-[9px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  {loading ? 'ACTIVE' : image ? 'PRINTED' : 'READY'}
                </span>
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[var(--ink-black)] bg-[#dad1bf] shadow-inner">
                  <span className="h-2.5 w-0.5 rounded-full bg-[var(--ink-black)]" />
                </span>
              </div>
            </div>

            {/* Recessed Paper Output Slot & Serrated Tear Bar */}
            <div className="relative h-4 rounded-sm border border-[var(--ink-black)] bg-[#151513] shadow-inner">
              <div className="px-teeth-bar absolute inset-x-1 -bottom-[5px] h-[6px]" />
            </div>
          </div>
        </div>

        {/* Soft Floor Shadow under Printer */}
        <div
          aria-hidden="true"
          className="-mt-1 h-4 w-[280px] rounded-full bg-[#181715]/10 blur-sm"
        />

        {/* Thermal Receipt Paper Emerging Below Slot */}
        <div className="relative z-10 -mt-5 w-[248px] sm:w-[272px]">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="printing"
                initial={{ opacity: 0.7, y: -18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              >
                <LoadingAnimation />
              </motion.div>
            ) : error ? (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                className="thermal-serrated-bottom border-x border-[var(--border-thin)] bg-[var(--paper-surface)] px-5 pt-7 pb-6 text-center shadow-md"
              >
                <AlertCircle className="mx-auto mb-2 h-5 w-5 text-[var(--printer-terracotta)]" />
                <p className="text-xs font-medium text-[var(--ink-black)]">
                  Feed interrupted
                </p>
                <p className="mt-1 text-[11px] text-[var(--ink-muted)]">
                  {error}
                </p>
              </motion.div>
            ) : reported ? (
              <motion.div
                key="reported"
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                className="thermal-serrated-bottom border-x border-[var(--border-thin)] bg-[var(--paper-surface)] px-5 pt-7 pb-6 text-center shadow-md"
              >
                <p className="font-mono-px text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                  FLAGGED &amp; REMOVED
                </p>
                <p className="mt-2 text-xs text-[var(--ink-black)]">
                  This picture has been removed from circulation.
                </p>
              </motion.div>
            ) : hasPrintedOnce && queueEmpty && !image ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="thermal-serrated-bottom border-x border-[var(--border-thin)] bg-[var(--paper-surface)] px-5 pt-8 pb-7 text-center shadow-md"
              >
                <p className="font-mono-px text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                  SPOOL EMPTY · 0 WAITING
                </p>
                <p className="font-editorial mt-2 text-2xl leading-tight text-[var(--ink-black)]">
                  No pictures left in the roll.
                </p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--ink-muted)]">
                  Leave one for the next stranger, and check back soon.
                </p>
                <button
                  type="button"
                  onClick={onClickLeaveButton}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--ink-black)] bg-[var(--printer-terracotta)] px-4 py-1.5 text-xs font-medium text-[#faf7f0] transition-transform hover:-translate-y-0.5"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Leave a picture
                </button>
              </motion.div>
            ) : image ? (
              <motion.div
                key={image.receiptCode}
                initial={{ opacity: 0, y: -32, clipPath: 'inset(0 0 100% 0)' }}
                animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="thermal-serrated-bottom border-x border-[var(--border-thin)] bg-[var(--paper-surface)] px-4 pt-7 pb-6 shadow-[0_14px_30px_-14px_rgba(24,23,21,0.22)]"
              >
                <div className="mb-2.5 flex items-center justify-between border-b border-dashed border-[var(--border-thin)] pb-2">
                  <span className="font-mono-px text-[10px] font-medium text-[var(--ink-black)]">
                    #{image.receiptCode}
                  </span>
                  <span className="font-mono-px text-[9px] uppercase tracking-wider text-[var(--ink-muted)]">
                    {formatTimestamp(image.uploadedAt)}
                  </span>
                </div>

                <div className="relative overflow-hidden border border-[var(--ink-black)] bg-[#ece6da]">
                  <img
                    src={image.imageUrl}
                    alt="Anonymous memory sent by a stranger"
                    className={`block max-h-[320px] w-full object-cover transition-all duration-300 ${
                      thermalMono ? 'grayscale contrast-125' : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setThermalMono((prev) => !prev)}
                    className="font-mono-px absolute right-2 bottom-2 inline-flex cursor-pointer items-center gap-1 border border-[var(--ink-black)] bg-[var(--paper-surface)]/90 px-2 py-0.5 text-[9px] uppercase tracking-wider text-[var(--ink-black)] hover:bg-[var(--ink-black)] hover:text-[var(--paper-surface)]"
                  >
                    <Eye className="h-2.5 w-2.5" />
                    {thermalMono ? 'Color' : 'Thermal'}
                  </button>
                </div>

                <div className="mt-3 border-t border-dashed border-[var(--border-thin)] pt-2.5 text-center">
                  <p className="font-handwritten text-[21px] leading-tight text-[var(--ink-black)]">
                    A memory from someone you don&apos;t know.
                  </p>
                  <p className="font-mono-px mt-1.5 text-[9px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    DELIVERED ONCE · ANONYMOUS
                  </p>
                </div>
              </motion.div>
            ) : (
              /* Initial idle state: blank thermal paper tongue waiting for user click */
              <motion.div
                key="idle-paper"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="thermal-serrated-bottom flex h-[86px] flex-col items-center justify-end border-x border-[var(--border-thin)] bg-[var(--paper-surface)] px-4 pb-4 text-center shadow-[0_10px_20px_-14px_rgba(24,23,21,0.2)]"
              >
                <span className="font-mono-px text-[9px] uppercase tracking-[0.2em] text-[var(--ink-muted)]/75">
                  CLICK PRINT PICTURE ABOVE
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Receipt utility actions shown only after a picture has been printed */}
        {image && !loading && !error && !reported && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="mt-7 flex flex-wrap items-center justify-center gap-3"
          >
            <button
              type="button"
              onClick={onPhysicalPrint}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--ink-black)] bg-[var(--paper-surface)] px-4 py-2 text-xs font-medium text-[var(--ink-black)] transition-colors hover:bg-[var(--ink-black)] hover:text-[var(--paper-surface)]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print physical receipt
            </button>

            <button
              type="button"
              onClick={onReport}
              disabled={reporting}
              className="font-mono-px inline-flex cursor-pointer items-center gap-1.5 px-3 py-2 text-[11px] uppercase tracking-wider text-[var(--ink-muted)] transition-colors hover:text-[var(--printer-terracotta)] disabled:opacity-50"
            >
              <Flag className="h-3 w-3" />
              {reporting ? 'Flagging...' : 'Report'}
            </button>
          </motion.div>
        )}
      </div>
    </section>
  );
}
