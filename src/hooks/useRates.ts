import { useCallback, useEffect, useRef, useState } from 'react';
import { getRates } from '../services/rate-service';
import { rateRefreshInterval } from '../services/rate-interval';
import type { AssetMode, RateSnapshot, RateStatus } from '../types/currency';

export function useRates(base: string, mode: AssetMode, mixedFiat = 'USD') {
  const [snapshot, setSnapshot] = useState<RateSnapshot | null>(null);
  const [snapshotKey, setSnapshotKey] = useState('');
  const [status, setStatus] = useState<RateStatus>('loading');
  const [error, setError] = useState('');
  const requestId = useRef(0);
  const currentKey = `${mode}:${base}:${mode === 'mixed' ? mixedFiat : ''}`;
  const currentSnapshot = snapshotKey === currentKey ? snapshot : null;

  const refresh = useCallback(async (force = false) => {
    const currentRequest = ++requestId.current;
    setStatus('loading');
    setError('');
    try {
      const result = mode === 'mixed'
        ? await getRates(base, force, mode, mixedFiat)
        : await getRates(base, force, mode);
      if (currentRequest !== requestId.current) return;
      setSnapshot(result);
      setSnapshotKey(currentKey);
      setStatus(result.stale || !navigator.onLine ? 'offline' : 'online');
    } catch (reason) {
      if (currentRequest !== requestId.current) return;
      setSnapshot(null);
      setSnapshotKey(currentKey);
      setStatus('error');
      setError(reason instanceof Error ? reason.message : 'Nieznany błąd połączenia');
    }
  }, [base, mixedFiat, mode, currentKey]);

  useEffect(() => {
    void refresh();
    return () => { requestId.current++; };
  }, [refresh]);

  const nextRefreshAt = status === 'online' && currentSnapshot && currentSnapshot.base === base
    ? currentSnapshot.fetchedAt + rateRefreshInterval(mode)
    : undefined;

  useEffect(() => {
    if (nextRefreshAt === undefined) return;
    const timer = window.setTimeout(() => void refresh(true), Math.max(0, nextRefreshAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [nextRefreshAt, refresh]);

  useEffect(() => {
    const handleOffline = () => setStatus((current) => current === 'error' ? current : 'offline');
    const handleOnline = () => void refresh(true);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, [refresh]);

  return { snapshot: currentSnapshot, status: snapshotKey === currentKey ? status : 'loading' as const, error, refresh, nextRefreshAt };
}
