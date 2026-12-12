import { useCallback, useEffect, useRef, useState } from 'react';
import {
  fetchExchangeStats,
  fetchNextRandomImage,
  reportDeliveredImage,
} from '../services/api.js';

export function useRandomImage() {
  const [image, setImage] = useState(null);
  const [queueEmpty, setQueueEmpty] = useState(false);
  const [hasPrintedOnce, setHasPrintedOnce] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reporting, setReporting] = useState(false);
  const [reported, setReported] = useState(false);
  const [stats, setStats] = useState({
    totalUploaded: null,
    totalDelivered: null,
    totalExchanged: null,
    pendingCount: null,
  });

  const inFlightRef = useRef(false);

  const refreshStats = useCallback(async () => {
    try {
      const res = await fetchExchangeStats();
      if (res?.data) {
        setStats(res.data);
      }
    } catch {
      // Non-blocking stats refresh
    }
  }, []);

  /**
   * Fetches and claims one random stranger picture ONLY when the user clicks "Print picture".
   */
  const printNextPicture = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setLoading(true);
    setError('');
    setReported(false);
    setHasPrintedOnce(true);

    try {
      // Brief minimum feed timing so the thermal print animation feels tactile
      const [res] = await Promise.all([
        fetchNextRandomImage(),
        new Promise((resolve) => setTimeout(resolve, 650)),
      ]);

      if (res?.available && res?.data) {
        setImage(res.data);
        setQueueEmpty(false);
      } else {
        setImage(null);
        setQueueEmpty(true);
      }
      await refreshStats();
    } catch (err) {
      setError(err?.message || 'Unable to connect to the Stranger Printer spool.');
    } finally {
      setLoading(false);
      inFlightRef.current = false;
    }
  }, [refreshStats]);

  const flagCurrentImage = useCallback(async () => {
    if (!image?.receiptCode || reporting || reported) return;
    setReporting(true);
    try {
      await reportDeliveredImage(image.receiptCode, 'user_reported');
      setReported(true);
      setImage(null);
      await refreshStats();
    } catch (err) {
      setError(err?.message || 'Could not flag this picture.');
    } finally {
      setReporting(false);
    }
  }, [image, reporting, reported, refreshStats]);

  useEffect(() => {
    refreshStats();
  }, [refreshStats]);

  return {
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
  };
}
