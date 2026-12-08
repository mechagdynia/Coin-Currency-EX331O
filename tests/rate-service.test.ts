import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getRates } from '../src/services/rate-service';

const response = (body: unknown, ok = true, status = 200, updatedAt?: string) => ({
  ok,
  status,
  headers: new Headers(updatedAt ? { 'X-Gateway-Updated-At': updatedAt } : {}),
  json: vi.fn().mockResolvedValue(body)
}) as unknown as Response;

describe('getRates', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  it('zwraca świeży cache bez połączenia', async () => {
    localStorage.setItem('waluta3310:rates:fiat:PLN', JSON.stringify({
      base: 'PLN', rates: { PLN: 1, EUR: 0.23, USD: 0.25 }, fetchedAt: Date.now(), source: 'cache', stale: false
    }));
    const result = await getRates('PLN');
    expect(result.source).toBe('cache');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('odrzuca uszkodzone kursy z pamięci i pobiera nowe', async () => {
    localStorage.setItem('waluta3310:rates:fiat:PLN', JSON.stringify({
      base: 'PLN', rates: { PLN: 1, EUR: -1, USD: 0.25 }, fetchedAt: Date.now(), source: 'cache', stale: false
    }));
    vi.mocked(fetch)
      .mockResolvedValueOnce(response([{ rates: [{ code: 'EUR', mid: 4 }, { code: 'USD', mid: 5 }] }]))
      .mockResolvedValueOnce(response([{ rates: [{ code: 'AFN', mid: 0.05 }] }]));
    const result = await getRates('PLN');
    expect(result.source).toBe('NBP A+B');
    expect(result.rates.EUR).toBe(0.25);
  });

  it('łączy tabele A i B głównego źródła NBP', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(response([{ rates: [{ code: 'EUR', mid: 4 }, { code: 'USD', mid: 5 }] }]))
      .mockResolvedValueOnce(response([{ rates: [{ code: 'AFN', mid: 0.05 }, { code: 'PAB', mid: 4 }] }]));
    const result = await getRates('PLN', true);
    expect(result.source).toBe('NBP A+B');
    expect(result.rates).toMatchObject({ PLN: 1, EUR: 0.25, USD: 0.2, AFN: 20, PAB: 0.25 });
    expect(JSON.parse(localStorage.getItem('waluta3310:rates:fiat:PLN') ?? '{}').source).toBe('NBP A+B');
  });

  it('obsługuje walutę bazową z tabeli B NBP', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(response([{ rates: [{ code: 'EUR', mid: 4 }, { code: 'USD', mid: 5 }] }]))
      .mockResolvedValueOnce(response([{ rates: [{ code: 'AFN', mid: 0.05 }, { code: 'PAB', mid: 4 }] }]));
    const result = await getRates('AFN', true);
    expect(result.source).toBe('NBP A+B');
    expect(result.rates.AFN).toBe(1);
    expect(result.rates.PLN).toBe(0.05);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('przełącza się na Frankfurter po błędzie obu tabel NBP', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(response({}, false, 500))
      .mockResolvedValueOnce(response({}, false, 500))
      .mockResolvedValueOnce(response({ rates: { PLN: 1, EUR: 0.23, USD: 0.25 } }));
    const result = await getRates('PLN', true);
    expect(result.source).toBe('Frankfurter / ECB');
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it('korzysta ze źródła zapasowego, gdy jedna tabela NBP nie działa', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(response([{ rates: [{ code: 'EUR', mid: 4 }, { code: 'USD', mid: 5 }] }]))
      .mockResolvedValueOnce(response({}, false, 500))
      .mockResolvedValueOnce(response({ rates: { PLN: 1, EUR: 0.23, USD: 0.25 } }));
    const result = await getRates('PLN', true);
    expect(result.source).toBe('Frankfurter / ECB');
  });

  it('używa ExchangeRate API po błędzie NBP i Frankfurter', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(response({}, false, 500))
      .mockResolvedValueOnce(response({}, false, 500))
      .mockResolvedValueOnce(response({}, false, 500))
      .mockResolvedValueOnce(response({ rates: { PLN: 1, EUR: 0.23, USD: 0.25 } }));
    const result = await getRates('PLN', true);
    expect(result.source).toBe('ExchangeRate-API');
    expect(fetch).toHaveBeenCalledTimes(4);
  });

  it('normalizuje małe kody czwartego źródła', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(response({}, false, 500))
      .mockResolvedValueOnce(response({}, false, 500))
      .mockResolvedValueOnce(response({}, false, 500))
      .mockResolvedValueOnce(response({}, false, 500))
      .mockResolvedValueOnce(response({ pln: { eur: 0.23, usd: 0.25 } }));
    const result = await getRates('PLN', true);
    expect(result.source).toBe('Currency API');
    expect(result.rates.EUR).toBe(0.23);
  });

  it('wraca do przeterminowanego cache po awarii wszystkich źródeł', async () => {
    localStorage.setItem('waluta3310:rates:fiat:PLN', JSON.stringify({
      base: 'PLN', rates: { PLN: 1, EUR: 0.2, USD: 0.24 }, fetchedAt: 1, source: 'old', stale: false
    }));
    vi.mocked(fetch).mockRejectedValue(new TypeError('offline'));
    const result = await getRates('PLN', true);
    expect(result.stale).toBe(true);
    expect(result.source).toBe('old');
    expect(fetch).toHaveBeenCalledTimes(5);
  });

  it('zgłasza brak kursów bez cache', async () => {
    vi.mocked(fetch).mockRejectedValue(new TypeError('offline'));
    await expect(getRates('PLN', true)).rejects.toThrow('brak danych offline');
  });

  it('pobiera kursy kryptowalut z Coinbase i zapisuje osobny cache', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(response({ data: { rates: { BTC: '1', ETH: '18.5', USDT: '65432.1', EUR: '60000' } } }));
    const result = await getRates('BTC', true, 'crypto');
    expect(result.source).toBe('Coinbase');
    expect(result.rates).toMatchObject({ BTC: 1, ETH: 18.5, USDT: 65432.1 });
    expect(result.rates.EUR).toBeUndefined();
    expect(JSON.parse(localStorage.getItem('waluta3310:rates:crypto:BTC') ?? '{}').source).toBe('Coinbase');
  });

  it('przelicza walutę bazową na krypto przez rzeczywisty kurs USD', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(response({ data: { rates: { BTC: '0.00002', ETH: '0.0005', USDT: '1.001' } } }))
      .mockResolvedValueOnce(response([{ rates: [{ code: 'USD', mid: 4 }, { code: 'EUR', mid: 5 }] }]))
      .mockResolvedValueOnce(response([{ rates: [{ code: 'AFN', mid: 0.05 }] }]));
    const result = await getRates('PLN', true, 'mixed', 'PLN');
    expect(result.source).toBe('Coinbase + NBP A+B');
    expect(result.rates).toMatchObject({ PLN: 1, BTC: 0.000005, ETH: 0.000125, USDT: 0.25025 });
    expect(JSON.parse(localStorage.getItem('waluta3310:rates:mixed:PLN:PLN') ?? '{}').source).toBe('Coinbase + NBP A+B');
  });

  it('przelicza krypto bazowe na wybraną walutę przez USD', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(response({ data: { rates: { BTC: '1', ETH: '18', USDT: '60000', USD: '60000' } } }))
      .mockResolvedValueOnce(response([{ rates: [{ code: 'USD', mid: 4 }, { code: 'EUR', mid: 5 }] }]))
      .mockResolvedValueOnce(response([{ rates: [{ code: 'AFN', mid: 0.05 }] }]));
    const result = await getRates('BTC', true, 'mixed', 'PLN');
    expect(result.rates).toMatchObject({ BTC: 1, ETH: 18, USDT: 60000, PLN: 240000 });
  });

  it('pokazuje starszy czas bramy dla kursu mieszanego i zachowuje status starego cache', async () => {
    localStorage.setItem('waluta3310:rates:fiat:PLN', JSON.stringify({
      base: 'PLN', rates: { PLN: 1, USD: 0.25, EUR: 0.2 }, fetchedAt: 1,
      gatewayUpdatedAt: Date.parse('2026-01-01T10:00:00Z'), source: 'old', stale: false
    }));
    vi.mocked(fetch)
      .mockResolvedValueOnce(response({ data: { rates: { BTC: '0.00002', ETH: '0.0005', USDT: '1' } } }, true, 200, '2026-01-01T11:00:00Z'))
      .mockRejectedValue(new Error('offline'));
    const result = await getRates('PLN', true, 'mixed', 'PLN');
    expect(result.stale).toBe(true);
    expect(result.gatewayUpdatedAt).toBe(Date.parse('2026-01-01T10:00:00Z'));
    expect(result.rates.BTC).toBe(0.000005);
  });

  it('odrzuca nieprawidłowy kod bazy przed połączeniem', async () => {
    await expect(getRates('../', true)).rejects.toThrow('Nieprawidłowy kod waluty');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('kieruje wszystkie źródła walut przez bramę Cloudflare', async () => {
    vi.mocked(fetch).mockResolvedValue(response({}, false, 500));
    await expect(getRates('PLN', true)).rejects.toThrow();
    const urls = vi.mocked(fetch).mock.calls.map(([url]) => String(url));
    expect(urls).toEqual([
      'https://cf-api-gateway.mechagdynia.workers.dev/nbp',
      'https://cf-api-gateway.mechagdynia.workers.dev/nbp-b',
      'https://cf-api-gateway.mechagdynia.workers.dev/frankfurter?base=PLN',
      'https://cf-api-gateway.mechagdynia.workers.dev/exchange-rate?base=PLN',
      'https://cf-api-gateway.mechagdynia.workers.dev/currency?base=PLN'
    ]);
  });

  it('kieruje kursy kryptowalut przez bramę Cloudflare', async () => {
    vi.mocked(fetch).mockResolvedValue(response({ data: { rates: { BTC: '1', ETH: '18', USDT: '60000' } } }));
    await getRates('BTC', true, 'crypto');
    expect(fetch).toHaveBeenCalledWith('https://cf-api-gateway.mechagdynia.workers.dev/coinbase?base=BTC', expect.anything());
  });
});
