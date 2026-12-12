import React, { useState } from 'react';
import Header from '../components/Header.jsx';
import PictureDisplay from '../components/PictureDisplay.jsx';
import UploadSection from '../components/UploadSection.jsx';
import PrintLayout from '../components/PrintLayout.jsx';
import Footer from '../components/Footer.jsx';
import { useRandomImage } from '../hooks/useRandomImage.js';

export default function Home() {
  const [uploadOpen, setUploadOpen] = useState(false);

  const {
    image,
    queueEmpty,
    hasPrintedOnce,
    loading,
    error,
    stats,
    reporting,
    reported,
    printNextPicture,
    refreshStats,
    flagCurrentImage,
  } = useRandomImage();

  function handlePhysicalPrint() {
    if (!image) return;
    window.print();
  }

  return (
    <div id="top" className="paper-grain flex min-h-screen flex-col">
      <Header
        totalExchanged={stats?.totalExchanged}
        pendingCount={stats?.pendingCount}
      />

      <main className="flex flex-1 flex-col items-center justify-center py-4">
        <PictureDisplay
          image={image}
          queueEmpty={queueEmpty}
          hasPrintedOnce={hasPrintedOnce}
          loading={loading}
          error={error}
          reporting={reporting}
          reported={reported}
          onClickPrintButton={printNextPicture}
          onClickLeaveButton={() => setUploadOpen(true)}
          onPhysicalPrint={handlePhysicalPrint}
          onReport={flagCurrentImage}
        />
      </main>

      <Footer stats={stats} />

      <UploadSection
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploadSuccess={refreshStats}
      />

      <PrintLayout image={image} />
    </div>
  );
}
