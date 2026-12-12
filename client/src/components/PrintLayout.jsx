import React from 'react';

function formatPrintDate(isoString) {
  const date = isoString ? new Date(isoString) : new Date();
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function PrintLayout({ image }) {
  if (!image) return null;

  return (
    <aside className="print-only-sheet" aria-hidden="true">
      <div
        style={{
          borderBottom: '1px dashed #000',
          paddingBottom: '6px',
          marginBottom: '8px',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.16em' }}>
          PX-58 THERMAL
        </div>
        <div style={{ fontSize: '9px', marginTop: '2px' }}>
          STRANGER PRINTER · ANONYMOUS
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '8px',
          marginBottom: '6px',
        }}
      >
        <span>#{image.receiptCode}</span>
        <span>{formatPrintDate(image.deliveredAt || image.uploadedAt)}</span>
      </div>

      <img src={image.imageUrl} alt="Printed stranger memory" />

      <div
        style={{
          borderTop: '1px dashed #000',
          marginTop: '8px',
          paddingTop: '6px',
          textAlign: 'center',
        }}
      >
        <p style={{ fontSize: '10px', margin: '0 0 4px 0' }}>
          A memory from someone you don&apos;t know.
        </p>
        <p style={{ fontSize: '8px', margin: 0, letterSpacing: '0.08em' }}>
          LEAVE YOUR FAVOURITE MEMORY FOR SOMEONE.
        </p>
      </div>
    </aside>
  );
}
