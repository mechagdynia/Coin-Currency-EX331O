import { CURRENCIES } from '../data/currencies';
import { CRYPTOCURRENCIES, isCryptoCode } from '../data/cryptocurrencies';
import type { AssetMode, RateSnapshot } from '../types/currency';
import { readStorage, writeStorage } from './storage';
import { rateRefreshInterval } from './rate-interval';
import { acquireGatewayGrant, GatewayChallengeRequired, GatewayError, v2GatewayRequest, type GatewayGrant, type RefreshTrigger } from './gateway-v2';

const SUPPORTED_CODE = /^[A-Z0-9]{2,10}$/;
const FIAT_CODE = /^[A-Z]{3}$/;
const FIAT_CODES = new Set(CURRENCIES.map((currency) => currency.code));
const CRYPTO_CODES = new Set(CRYPTOCURRENCIES.map((crypto) => crypto.code));
const GATEWAY = 'https://cf-api-gateway.mechagdynia.workers.dev';
const USE_GATEWAY_V2 = import.meta.env.VITE_GATEWAY_V2 === 'true';

const gatewayTime = (response: Response): number | undefined => {
  const value = response.headers?.get('X-Gateway-Updated-At');
  if (!value) return undefined;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? timestamp : undefined;
};
const oldestGatewayTime = (...times: Array<number | undefined>): number | undefined =>
  times.every((time) => time !== undefined) ? Math.min(...times as number[]) : undefined;

const withTimeout = async (url: string, init: RequestInit = {}, timeout = 9500): Promise<Response> => {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeout);
  try {
    return await fetch(url, { ...init, signal: controller.signal, cache: 'no-store' });
  } finally {
    window.clearTimeout(timeoutId);
  }
};

const gatewayFetch = async (path: string, grant?: GatewayGrant): Promise<Response> => {
  const request = grant ? v2GatewayRequest(path, grant) : { url: `${GATEWAY}${path}`, init: {} };
  const response = await withTimeout(request.url, request.init);
  if (grant && (response.status === 401 || response.status === 403 || response.status === 429)) {
    throw new GatewayError(response.status === 401 ? 'SESSION_REQUIRED' : response.status === 403 ? 'REFRESH_REQUIRED' : 'RATE_LIMITED');
  }
  return response;
};

const validateRates = (rates: unknown, base: string): Record<string, number> => {
  if (!rates || typeof rates !== 'object') throw new Error('Nieprawidłowe dane kursów');
  const validated: Record<string, number> = { [base]: 1 };
  for (const [code, value] of Object.entries(rates)) {
    if (SUPPORTED_CODE.test(code) && typeof value === 'number' && Number.isFinite(value) && value > 0) validated[code] = value;
  }
  if (Object.keys(validated).length < 3) throw new Error('Niepełne dane kursów');
  return validated;
};

const isCachedSnapshot = (value: unknown, base: string): value is RateSnapshot => {
  if (!value || typeof value !== 'object') return false;
  const cached = value as Partial<RateSnapshot>;
  if (cached.base !== base || typeof cached.source !== 'string' || typeof cached.stale !== 'boolean'
    || typeof cached.fetchedAt !== 'number' || !Number.isFinite(cached.fetchedAt)
    || cached.fetchedAt < 0 || cached.fetchedAt > Date.now() + 60_000
    || (cached.gatewayUpdatedAt !== undefined && (typeof cached.gatewayUpdatedAt !== 'number' || !Number.isFinite(cached.gatewayUpdatedAt)))) return false;
  try {
    const rates = validateRates(cached.rates, base);
    return cached.rates?.[base] === 1 && Object.keys(rates).length === Object.keys(cached.rates).length;
  } catch {
    return false;
  }
};

async function fromFrankfurter(base: string, grant?: GatewayGrant): Promise<RateSnapshot> {
  const response = await gatewayFetch(`/frankfurter?base=${encodeURIComponent(base)}`, grant);
  if (!response.ok) throw new Error('Frankfurter error');
  const data = await response.json() as { rates: unknown };
  return { base, rates: validateRates(data.rates, base), fetchedAt: Date.now(), gatewayUpdatedAt: gatewayTime(response), source: 'Frankfurter / ECB', stale: false };
}

async function fromExchangeRateApi(base: string, grant?: GatewayGrant): Promise<RateSnapshot> {
  const response = await gatewayFetch(`/exchange-rate?base=${encodeURIComponent(base)}`, grant);
  if (!response.ok) throw new Error('ExchangeRate API error');
  const data = await response.json() as { rates: unknown };
  return { base, rates: validateRates(data.rates, base), fetchedAt: Date.now(), gatewayUpdatedAt: gatewayTime(response), source: 'ExchangeRate-API', stale: false };
}

async function fromCurrencyApi(base: string, grant?: GatewayGrant): Promise<RateSnapshot> {
  const lower = base.toLowerCase();
  const response = await gatewayFetch(`/currency?base=${encodeURIComponent(base)}`, grant);
  if (!response.ok) throw new Error('Currency API error');
  const data = await response.json() as Record<string, unknown>;
  const raw = data[lower] as Record<string, number> | undefined;
  const upperRates = Object.fromEntries(Object.entries(raw ?? {}).map(([code, value]) => [code.toUpperCase(), value]));
  return { base, rates: validateRates(upperRates, base), fetchedAt: Date.now(), gatewayUpdatedAt: gatewayTime(response), source: 'Currency API', stale: false };
}

async function fromNbp(base: string, grant?: GatewayGrant): Promise<RateSnapshot> {
  const responses = await Promise.allSettled([
    gatewayFetch('/nbp', grant),
    gatewayFetch('/nbp-b', grant)
  ]);
  const gatewayFailure = responses.find((result) => result.status === 'rejected' && result.reason instanceof GatewayError);
  if (gatewayFailure?.status === 'rejected') throw gatewayFailure.reason;
  if (responses.some((result) => result.status !== 'fulfilled' || !result.value.ok)) {
    throw new Error('Niekompletne tabele NBP');
  }
  const plnPerUnit: Record<string, number> = { PLN: 1 };
  const times: Array<number | undefined> = [];
  for (const result of responses) {
    if (result.status !== 'fulfilled' || !result.value.ok) continue;
    const data = await result.value.json() as Array<{ rates: Array<{ code: string; mid: number }> }>;
    times.push(gatewayTime(result.value));
    for (const rate of data[0]?.rates ?? []) plnPerUnit[rate.code] = rate.mid;
  }
  if (!plnPerUnit[base]) throw new Error('NBP does not support base');
  const baseInPln = plnPerUnit[base];
  const rates = Object.fromEntries(Object.entries(plnPerUnit).map(([code, plnValue]) => [code, baseInPln / plnValue]));
  return { base, rates: validateRates(rates, base), fetchedAt: Date.now(), gatewayUpdatedAt: oldestGatewayTime(...times), source: 'NBP A+B', stale: false };
}

async function coinbaseRates(base: string, grant?: GatewayGrant): Promise<{ rates: Record<string, number>; gatewayUpdatedAt?: number }> {
  const response = await gatewayFetch(`/coinbase?base=${encodeURIComponent(base)}`, grant);
  if (!response.ok) throw new Error('Coinbase error');
  const data = await response.json() as { data?: { rates?: Record<string, string> } };
  const rates = Object.fromEntries(
    Object.entries(data.data?.rates ?? {})
      .map(([code, value]): [string, number] => [code, Number(value)])
      .filter(([code, value]) => SUPPORTED_CODE.test(code) && Number.isFinite(value) && value > 0)
  );
  if (Object.keys(rates).length < 3) throw new Error('Coinbase data error');
  return { rates, gatewayUpdatedAt: gatewayTime(response) };
}

async function fromCoinbase(base: string, grant?: GatewayGrant): Promise<RateSnapshot> {
  const raw = await coinbaseRates(base, grant);
  const rates = Object.fromEntries(Object.entries(raw.rates).filter(([code]) => CRYPTO_CODES.has(code)));
  return { base, rates: validateRates(rates, base), fetchedAt: Date.now(), gatewayUpdatedAt: raw.gatewayUpdatedAt, source: 'Coinbase', stale: false };
}

async function fromMixed(base: string, fiat: string, force: boolean, grant?: GatewayGrant): Promise<RateSnapshot> {
  if (!FIAT_CODES.has(fiat) || (!isCryptoCode(base) && base !== fiat)) throw new Error('Nieprawidłowy zestaw mieszany');
  if (isCryptoCode(base)) {
    const [raw, fiatSnapshot] = await Promise.all([coinbaseRates(base, grant), getRates('USD', force, 'fiat', 'USD', grant)]);
    const fiatPerUsd = fiatSnapshot.rates[fiat];
    const usdPerBase = raw.rates.USD;
    if (!fiatPerUsd || !usdPerBase) throw new Error('Brak kursu pośredniego');
    const cryptoRates = Object.fromEntries(Object.entries(raw.rates).filter(([code]) => CRYPTO_CODES.has(code)));
    return {
      base,
      rates: validateRates({ ...cryptoRates, [fiat]: usdPerBase * fiatPerUsd }, base),
      fetchedAt: Date.now(),
      gatewayUpdatedAt: oldestGatewayTime(raw.gatewayUpdatedAt, fiatSnapshot.gatewayUpdatedAt),
      source: `Coinbase + ${fiatSnapshot.source}`,
      stale: fiatSnapshot.stale
    };
  }
  const [raw, fiatSnapshot] = await Promise.all([coinbaseRates('USD', grant), getRates(fiat, force, 'fiat', 'USD', grant)]);
  const usdPerFiat = fiatSnapshot.rates.USD;
  if (!usdPerFiat) throw new Error('Brak kursu pośredniego');
  const cryptoRates = Object.fromEntries(
    Object.entries(raw.rates)
      .filter(([code]) => CRYPTO_CODES.has(code))
      .map(([code, value]) => [code, value * usdPerFiat])
  );
  return {
    base,
    rates: validateRates({ ...cryptoRates, [fiat]: 1 }, base),
    fetchedAt: Date.now(),
    gatewayUpdatedAt: oldestGatewayTime(raw.gatewayUpdatedAt, fiatSnapshot.gatewayUpdatedAt),
    source: `Coinbase + ${fiatSnapshot.source}`,
    stale: fiatSnapshot.stale
  };
}

export async function getRates(base: string, force = false, mode: AssetMode = 'fiat', mixedFiat = 'USD', existingGrant?: GatewayGrant, trigger: RefreshTrigger = force ? 'manual' : 'initial'): Promise<RateSnapshot> {
  if (!SUPPORTED_CODE.test(base) || (mode === 'fiat' && !FIAT_CODE.test(base))) throw new Error('Nieprawidłowy kod waluty');
  const cacheKey = mode === 'mixed' ? `rates:${mode}:${base}:${mixedFiat}` : `rates:${mode}:${base}`;
  const stored = readStorage<unknown>(cacheKey, null);
  const cached = isCachedSnapshot(stored, base) ? stored : null;
  const cacheTtl = rateRefreshInterval(mode);
  if (!force && cached && !cached.stale && Date.now() - cached.fetchedAt < cacheTtl) return cached;

  let grant = existingGrant;
  if (!grant && USE_GATEWAY_V2) {
    try { grant = await acquireGatewayGrant(trigger); }
    catch (reason) {
      if (reason instanceof GatewayChallengeRequired) throw reason;
      if (cached) return { ...cached, stale: true };
      throw reason;
    }
  }
  const providers: Array<() => Promise<RateSnapshot>> = mode === 'crypto'
    ? [() => fromCoinbase(base, grant)]
    : mode === 'mixed'
      ? [() => fromMixed(base, mixedFiat, force, grant)]
      : [() => fromNbp(base, grant), () => fromFrankfurter(base, grant), () => fromExchangeRateApi(base, grant), () => fromCurrencyApi(base, grant)];

  for (const provider of providers) {
    try {
      const snapshot = await provider();
      writeStorage(cacheKey, snapshot);
      return snapshot;
    } catch (reason) {
      if (reason instanceof GatewayError) throw reason;
      if (import.meta.env.DEV) console.warn('Nie udało się pobrać kursów:', reason);
    }
  }

  if (cached) return { ...cached, stale: true };
  throw new Error('Nie udało się pobrać kursów i brak danych offline');
}
