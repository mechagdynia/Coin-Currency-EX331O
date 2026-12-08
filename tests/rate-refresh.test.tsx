import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const getRatesMock = vi.hoisted(() => vi.fn());
vi.mock('../src/services/rate-service', () => ({ getRates: getRatesMock }));
import { useRates } from '../src/hooks/useRates';

describe('automatic rate refresh', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    getRatesMock.mockReset();
    getRatesMock.mockImplementation(async (base: string) => ({
      base, rates: { USD: 1, EUR: 0.9, PLN: 4 }, source: 'test',
      fetchedAt: Date.now(), stale: false
    }));
  });
  afterEach(() => vi.useRealTimers());

  it('refreshes crypto after five minutes and resets its deadline', async () => {
    const { result } = renderHook(() => useRates('BTC', 'crypto'));
    await act(async () => {});
    expect(result.current.nextRefreshAt).toBe(Date.now() + 300_000);
    await act(async () => { await vi.advanceTimersByTimeAsync(299_000); });
    expect(getRatesMock).toHaveBeenCalledTimes(1);
    await act(async () => { await vi.advanceTimersByTimeAsync(1_000); });
    expect(getRatesMock).toHaveBeenLastCalledWith('BTC', true, 'crypto', 'USD', undefined, 'auto');
    expect(result.current.nextRefreshAt).toBe(Date.now() + 300_000);
  });

  it('uses one hour for fiat and does not schedule stale data', async () => {
    const { result, unmount } = renderHook(() => useRates('PLN', 'fiat'));
    await act(async () => {});
    expect(result.current.nextRefreshAt).toBe(Date.now() + 3_600_000);
    unmount();
    getRatesMock.mockResolvedValueOnce({ base: 'PLN', rates: {}, fetchedAt: 1, source: 'cache', stale: true });
    const stale = renderHook(() => useRates('PLN', 'fiat'));
    await act(async () => {});
    expect(stale.result.current.status).toBe('offline');
    expect(stale.result.current.nextRefreshAt).toBeUndefined();
  });
});
