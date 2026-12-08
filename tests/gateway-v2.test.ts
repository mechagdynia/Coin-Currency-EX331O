import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const response = (body: unknown, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  headers: new Headers(),
  json: async () => body
}) as Response;

describe('gateway v2 protocol', () => {
  beforeEach(() => {
    vi.resetModules();
    sessionStorage.clear();
    vi.stubGlobal('fetch', vi.fn());
  });
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

  it('creates a session, receives a challenge and exchanges an answer for a grant', async () => {
    const api = await import('../src/services/gateway-v2');
    vi.mocked(fetch)
      .mockResolvedValueOnce(response({ sessionToken: 'test-session' }, 201))
      .mockResolvedValueOnce(response({ allowed: false, verificationRequired: true, challenge: {
        id: 'test-id', question: '7 × 8 + 3 = ?', expiresIn: 90, attemptsLeft: 3
      } }))
      .mockResolvedValueOnce(response({ allowed: true, refreshToken: 'test-grant' }));
    const error = await api.acquireGatewayGrant('manual').catch((reason: unknown) => reason);
    expect(JSON.parse(String(vi.mocked(fetch).mock.calls[1][1]?.body))).toEqual({ trigger: 'manual' });
    expect(error).toBeInstanceOf(api.GatewayChallengeRequired);
    expect((error as InstanceType<typeof api.GatewayChallengeRequired>).challenge.id).toBe('test-id');
    const grant = await api.verifyGatewayChallenge('test-session', 'test-id', '59');
    expect(grant).toEqual({ sessionToken: 'test-session', refreshToken: 'test-grant' });
    const verifyCall = vi.mocked(fetch).mock.calls[2];
    expect(verifyCall[0]).toBe('https://api.thisissoft.net/v2/refresh/verify');
    expect(JSON.parse(String(verifyCall[1]?.body))).toEqual({ challengeId: 'test-id', answer: 59 });
  });

  it('does not silently allow an incorrect answer or malformed grant', async () => {
    const api = await import('../src/services/gateway-v2');
    vi.mocked(fetch).mockResolvedValueOnce(response({ error: true, code: 'WRONG_ANSWER' }, 400));
    await expect(api.verifyGatewayChallenge('s', 'c', '1')).rejects.toMatchObject({ code: 'WRONG_ANSWER' });
    vi.mocked(fetch).mockResolvedValueOnce(response({ sessionToken: 's' }, 201))
      .mockResolvedValueOnce(response({ allowed: true }));
    await expect(api.acquireGatewayGrant('initial')).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });

  it.each(['initial', 'auto'] as const)('sends the %s trigger to the gateway', async (trigger) => {
    const api = await import('../src/services/gateway-v2');
    vi.mocked(fetch).mockResolvedValueOnce(response({ sessionToken: 's' }, 201))
      .mockResolvedValueOnce(response({ allowed: true, refreshToken: 'g' }));
    await api.acquireGatewayGrant(trigger);
    expect(JSON.parse(String(vi.mocked(fetch).mock.calls[1][1]?.body))).toEqual({ trigger });
  });

  it('uses one grant for both NBP requests in v2 mode', async () => {
    vi.stubEnv('VITE_GATEWAY_V2', 'true');
    const { getRates } = await import('../src/services/rate-service');
    vi.mocked(fetch)
      .mockResolvedValueOnce(response({ sessionToken: 'test-session' }, 201))
      .mockResolvedValueOnce(response({ allowed: true, refreshToken: 'test-grant' }))
      .mockResolvedValueOnce(response([{ rates: [{ code: 'USD', mid: 4 }, { code: 'EUR', mid: 5 }] }]))
      .mockResolvedValueOnce(response([{ rates: [{ code: 'AFN', mid: 0.05 }] }]));
    const snapshot = await getRates('PLN', true);
    expect(snapshot.rates.USD).toBe(0.25);
    expect(vi.mocked(fetch).mock.calls.map(([url]) => url)).toEqual([
      'https://api.thisissoft.net/v2/session', 'https://api.thisissoft.net/v2/refresh',
      'https://api.thisissoft.net/v2/nbp', 'https://api.thisissoft.net/v2/nbp-b'
    ]);
    expect(vi.mocked(fetch).mock.calls[2][1]?.headers).toEqual({
      'X-Session-Token': 'test-session', 'X-Refresh-Token': 'test-grant'
    });
  });
});
