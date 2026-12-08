import { useCallback, useEffect, useRef, useState } from 'react';
import { getRates } from '../services/rate-service';
import { rateRefreshInterval } from '../services/rate-interval';
import { GatewayChallengeRequired, GatewayError, verifyGatewayChallenge, type GatewayGrant, type RefreshTrigger } from '../services/gateway-v2';
import type { AssetMode, RateSnapshot, RateStatus } from '../types/currency';

export function useRates(base: string, mode: AssetMode, mixedFiat = 'USD') {
  const [snapshot, setSnapshot] = useState<RateSnapshot | null>(null);
  const [snapshotKey, setSnapshotKey] = useState('');
  const [status, setStatus] = useState<RateStatus>('loading');
  const [error, setError] = useState('');
  const [verification, setVerification] = useState<GatewayChallengeRequired | null>(null);
  const [verificationBusy, setVerificationBusy] = useState(false);
  const [verificationError, setVerificationError] = useState('');
  const requestId = useRef(0);
  const storedSnapshotKey = useRef('');
  const currentKey = `${mode}:${base}:${mode === 'mixed' ? mixedFiat : ''}`;
  const currentSnapshot = snapshotKey === currentKey ? snapshot : null;

  const refresh = useCallback(async (force = false, grant?: GatewayGrant, trigger: RefreshTrigger = force ? 'manual' : 'initial') => {
    const currentRequest = ++requestId.current;
    setStatus('loading');
    setError('');
    try {
      const result = await getRates(base, force, mode, mixedFiat, grant, trigger);
      if (currentRequest !== requestId.current) return;
      setSnapshot(result);
      setSnapshotKey(currentKey);
      storedSnapshotKey.current = currentKey;
      setVerification(null);
      setStatus(result.stale || !navigator.onLine ? 'offline' : 'online');
    } catch (reason) {
      if (currentRequest !== requestId.current) return;
      if (reason instanceof GatewayChallengeRequired) {
        if (storedSnapshotKey.current !== currentKey) setSnapshot(null);
        setVerification(reason);
        setVerificationError('');
        setStatus('offline');
        setSnapshotKey(currentKey);
        return;
      }
      setSnapshot(null);
      setSnapshotKey(currentKey);
      storedSnapshotKey.current = currentKey;
      setStatus('error');
      setError(reason instanceof Error ? reason.message : 'Nieznany błąd połączenia');
    }
  }, [base, mixedFiat, mode, currentKey]);

  const submitVerification = useCallback(async (answer: string) => {
    if (!verification || verificationBusy) return;
    setVerificationBusy(true);
    setVerificationError('');
    try {
      const grant = await verifyGatewayChallenge(verification.sessionToken, verification.challenge.id, answer);
      setVerification(null);
      await refresh(true, grant);
    } catch (reason) {
      setVerificationError(reason instanceof GatewayError ? reason.code : 'GATEWAY_ERROR');
    } finally {
      setVerificationBusy(false);
    }
  }, [verification, verificationBusy, refresh]);

  const cancelVerification = useCallback(() => {
    setVerification(null);
    setVerificationError('');
    setStatus(currentSnapshot ? 'offline' : 'error');
  }, [currentSnapshot]);

  useEffect(() => {
    void refresh();
    return () => { requestId.current++; };
  }, [refresh]);

  const nextRefreshAt = status === 'online' && currentSnapshot && currentSnapshot.base === base
    ? currentSnapshot.fetchedAt + rateRefreshInterval(mode)
    : undefined;

  useEffect(() => {
    if (nextRefreshAt === undefined) return;
    const timer = window.setTimeout(() => void refresh(true, undefined, 'auto'), Math.max(0, nextRefreshAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [nextRefreshAt, refresh]);

  useEffect(() => {
    const handleOffline = () => setStatus((current) => current === 'error' ? current : 'offline');
    const handleOnline = () => void refresh(true, undefined, 'auto');
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, [refresh]);

  return { snapshot: currentSnapshot, status: snapshotKey === currentKey ? status : 'loading' as const, error, refresh, nextRefreshAt,
    verification, verificationBusy, verificationError, submitVerification, cancelVerification };
}
