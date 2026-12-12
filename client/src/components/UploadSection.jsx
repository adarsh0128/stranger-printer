import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Check, AlertCircle, ImagePlus, X } from 'lucide-react';
import ImagePreview from './ImagePreview.jsx';
import { uploadPicture } from '../services/api.js';

const MAX_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

export default function UploadSection({ isOpen, onClose, onUploadSuccess }) {
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!isOpen) return undefined;

    function handleKeyDown(e) {
      if (e.key === 'Escape' && !uploading) {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, uploading, onClose]);

  function clearSelection() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl('');
    setProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function handleFileCandidate(file) {
    setErrorMessage('');
    setConfirmation(null);

    if (!file) return;

    const mime = (file.type || '').toLowerCase();
    const hasAllowedExt = /\.(jpe?g|png|webp)$/i.test(file.name || '');

    if (!ALLOWED_TYPES.has(mime) && !hasAllowedExt) {
      setErrorMessage(
        'Unsupported file format. Please choose a JPG, JPEG, PNG, or WEBP image.'
      );
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setErrorMessage('This picture exceeds the 10 MB maximum file size.');
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const objectUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(objectUrl);
  }

  function onInputChange(e) {
    const file = e.target.files?.[0];
    handleFileCandidate(file);
  }

  function onDragOver(e) {
    e.preventDefault();
    if (!uploading) {
      setIsDragging(true);
    }
  }

  function onDragLeave(e) {
    e.preventDefault();
    setIsDragging(false);
  }

  function onDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    if (uploading) return;
    const file = e.dataTransfer?.files?.[0];
    handleFileCandidate(file);
  }

  async function handleSubmit() {
    if (!selectedFile || uploading) return;

    setUploading(true);
    setProgress(0);
    setErrorMessage('');

    try {
      const response = await uploadPicture(selectedFile, (pct) => {
        setProgress(pct);
      });

      clearSelection();
      setConfirmation({
        receiptCode: response?.data?.receiptCode || 'PX-QUEUED',
        message: response?.message || 'Your picture is now waiting for someone.',
      });

      if (typeof onUploadSuccess === 'function') {
        await onUploadSuccess();
      }
    } catch (err) {
      setErrorMessage(err?.message || 'Upload failed. Please try another picture.');
    } finally {
      setUploading(false);
    }
  }

  function handleResetConfirmation() {
    setConfirmation(null);
    setErrorMessage('');
  }

  function handleCloseModal() {
    if (uploading) return;
    setErrorMessage('');
    onClose();
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="leave-picture-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={handleCloseModal}
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#181715]/45 px-4 py-6 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border-[1.5px] border-[var(--ink-black)] bg-[var(--paper-surface)] p-6 shadow-[0_20px_50px_-15px_rgba(24,23,21,0.4)] sm:p-7"
          >
            <button
              type="button"
              onClick={handleCloseModal}
              disabled={uploading}
              aria-label="Close upload dialog"
              className="absolute top-4 right-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border-thin)] text-[var(--ink-muted)] transition-colors hover:border-[var(--ink-black)] hover:text-[var(--ink-black)] disabled:opacity-40"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="pr-8">
              <p className="font-mono-px text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
                PX-58 SPOOL · ANONYMOUS DROP
              </p>
              <h2
                id="leave-picture-title"
                className="font-editorial mt-2 text-3xl leading-[1.02] text-[var(--ink-black)] sm:text-4xl"
              >
                Drop one picture
                <br />
                for the next stranger.
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                EXIF and location metadata are stripped automatically. Delivered
                once to one random visitor.
              </p>
            </div>

            <div className="mt-6">
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={onInputChange}
                className="sr-only"
                id="stranger-upload-input"
              />

              <AnimatePresence mode="wait">
                {confirmation ? (
                  <motion.div
                    key="confirmed"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="border border-dashed border-[var(--ink-black)] bg-[var(--bg-cream)] px-5 py-7 text-center"
                  >
                    <motion.div
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                      className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--ink-black)] bg-[#4be07a]/35"
                    >
                      <Check className="h-5 w-5 text-[var(--ink-black)]" strokeWidth={2} />
                    </motion.div>

                    <p className="font-mono-px text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                      RECEIPT #{confirmation.receiptCode} · QUEUED
                    </p>

                    <h3 className="font-editorial mt-2 text-3xl text-[var(--ink-black)]">
                      Your picture is now waiting for someone.
                    </h3>

                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleResetConfirmation}
                        className="cursor-pointer rounded-full border border-[var(--ink-black)] px-4 py-2 text-xs font-medium text-[var(--ink-black)] transition-colors hover:bg-[#e5dfd0]"
                      >
                        Leave another
                      </button>
                      <button
                        type="button"
                        onClick={handleCloseModal}
                        className="cursor-pointer rounded-full border border-[var(--ink-black)] bg-[var(--printer-slate)] px-5 py-2 text-xs font-medium text-[#faf7f0]"
                      >
                        Done
                      </button>
                    </div>
                  </motion.div>
                ) : selectedFile ? (
                  <motion.div
                    key="preview"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <ImagePreview
                      file={selectedFile}
                      previewUrl={previewUrl}
                      disabled={uploading}
                      onRemove={clearSelection}
                      onChangeRequest={() => fileInputRef.current?.click()}
                    />

                    {uploading && (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between font-mono-px text-[11px] text-[var(--ink-muted)]">
                          <span>OPTIMIZING &amp; SPOOLING...</span>
                          <span>{progress}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full border border-[var(--ink-black)] bg-[var(--bg-cream)]">
                          <div
                            className="h-full bg-[var(--printer-terracotta)] transition-all duration-150"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={uploading}
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--ink-black)] bg-[var(--printer-terracotta)] px-6 py-3 text-sm font-semibold text-[#faf7f0] shadow-[0_3px_0_var(--ink-black)] transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Upload className="h-4 w-4" strokeWidth={1.8} />
                      {uploading ? 'Sending to spool...' : 'Leave a picture'}
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="dropzone"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onDragOver={onDragOver}
                    onDragLeave={onDragLeave}
                    onDrop={onDrop}
                    className={`rounded-xl border border-dashed px-5 py-9 text-center transition-colors ${
                      isDragging
                        ? 'border-[var(--ink-black)] bg-[#e8e1d2]'
                        : 'border-[var(--ink-black)]/45 bg-[var(--bg-cream)]/60 hover:border-[var(--ink-black)]'
                    }`}
                  >
                    <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-thin)] bg-[var(--paper-surface)]">
                      <ImagePlus className="h-5 w-5 text-[var(--ink-black)]" strokeWidth={1.5} />
                    </div>

                    <p className="text-sm font-medium text-[var(--ink-black)]">
                      Drag and drop a photograph here
                    </p>
                    <p className="font-mono-px mt-1 text-[11px] text-[var(--ink-muted)]">
                      JPG, JPEG, PNG, WEBP · Max 10 MB
                    </p>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--ink-black)] bg-[var(--printer-slate)] px-5 py-2.5 text-xs font-medium text-[#faf7f0] transition-transform hover:-translate-y-0.5"
                    >
                      Select a picture
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {errorMessage && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2 rounded-lg border border-[var(--ink-black)] bg-[#fff5f2] px-3.5 py-2.5 text-xs text-[var(--ink-black)]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--printer-terracotta)]" />
                  <span>{errorMessage}</span>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
