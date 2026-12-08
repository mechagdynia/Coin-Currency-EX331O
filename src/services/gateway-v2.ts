const V2_ORIGIN = 'https://api.thisissoft.net';
const SESSION_STORAGE_KEY = 'waluta3310:v2-session';
let memorySession: string | null = null;
let sessionRequest: Promise<string> | null = null;

export interface GatewayChallenge {
  id: string;
  question: string;
  expiresIn: number;
  attemptsLeft: number;
}

export interface GatewayGrant {
  sessionToken: string;
  refreshToken: string;
}
export type RefreshTrigger = 'manual' | 'auto' | 'initial';

export class GatewayChallengeRequired extends Error {
  constructor(readonly sessionToken: string, readonly challenge: GatewayChallenge) {
    super('VERIFICATION_REQUIRED');
  }
}

export class GatewayError extends Error {
  constructor(readonly code: string) { super(code); }
}

const readSession = (): string | null => {
  try { return sessionStorage.getItem(SESSION_STORAGE_KEY) || memorySession; } catch { return memorySession; }
};
const saveSession = (token: string | null) => {
  memorySession = token;
  try {
    if (token) sessionStorage.setItem(SESSION_STORAGE_KEY, token);
    else sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch { /* Session remains in memory when storage is unavailable. */ }
};

async function post(path: string, sessionToken?: string, payload?: object): Promise<Record<string, unknown>> {
  const headers: Record<string, string> = {};
  if (sessionToken) headers['X-Session-Token'] = sessionToken;
  if (payload) headers['Content-Type'] = 'application/json';
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 9500);
  let response: Response;
  try {
    response = await fetch(`${V2_ORIGIN}${path}`, {
      method: 'POST', headers, cache: 'no-store', signal: controller.signal,
      ...(payload ? { body: JSON.stringify(payload) } : {})
    });
  } finally { window.clearTimeout(timer); }
  let data: Record<string, unknown>;
  try {
    const body: unknown = await response.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error();
    data = body as Record<string, unknown>;
  } catch { throw new GatewayError('INVALID_RESPONSE'); }
  if (!response.ok) throw new GatewayError(typeof data.code === 'string' ? data.code : 'GATEWAY_ERROR');
  return data;
}

async function session(): Promise<string> {
  const existing = readSession();
  if (existing) return existing;
  if (!sessionRequest) {
    sessionRequest = post('/v2/session').then((data) => {
      if (typeof data.sessionToken !== 'string' || !data.sessionToken || data.sessionToken.length > 8192) throw new GatewayError('INVALID_RESPONSE');
      saveSession(data.sessionToken);
      return data.sessionToken;
    }).finally(() => { sessionRequest = null; });
  }
  return sessionRequest;
}

const grantFrom = (data: Record<string, unknown>, sessionToken: string): GatewayGrant => {
  if (data.allowed !== true || typeof data.refreshToken !== 'string' || !data.refreshToken || data.refreshToken.length > 8192) throw new GatewayError('INVALID_RESPONSE');
  return { sessionToken, refreshToken: data.refreshToken };
};

export async function acquireGatewayGrant(trigger: RefreshTrigger): Promise<GatewayGrant> {
  let sessionToken = await session();
  let result: Record<string, unknown>;
  try {
    result = await post('/v2/refresh', sessionToken, { trigger });
  } catch (error) {
    if (!(error instanceof GatewayError) || error.code !== 'SESSION_REQUIRED') throw error;
    saveSession(null);
    sessionToken = await session();
    result = await post('/v2/refresh', sessionToken, { trigger });
  }
  if (result.allowed === false && result.verificationRequired === true) {
    const candidate = result.challenge;
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) throw new GatewayError('INVALID_RESPONSE');
    const challenge = candidate as Record<string, unknown>;
    if (typeof challenge.id !== 'string' || !challenge.id || challenge.id.length > 256 || typeof challenge.question !== 'string'
      || challenge.question.length > 200 || typeof challenge.expiresIn !== 'number'
      || typeof challenge.attemptsLeft !== 'number') throw new GatewayError('INVALID_RESPONSE');
    throw new GatewayChallengeRequired(sessionToken, {
      id: challenge.id, question: challenge.question, expiresIn: challenge.expiresIn, attemptsLeft: challenge.attemptsLeft
    });
  }
  return grantFrom(result, sessionToken);
}

export async function verifyGatewayChallenge(sessionToken: string, challengeId: string, answer: string): Promise<GatewayGrant> {
  const parsed = Number(answer);
  if (!Number.isSafeInteger(parsed)) throw new GatewayError('INVALID_ANSWER');
  return grantFrom(await post('/v2/refresh/verify', sessionToken, { challengeId, answer: parsed }), sessionToken);
}

export function v2GatewayRequest(path: string, grant: GatewayGrant): { url: string; init: RequestInit } {
  return {
    url: `${V2_ORIGIN}/v2${path}`,
    init: { headers: { 'X-Session-Token': grant.sessionToken, 'X-Refresh-Token': grant.refreshToken } }
  };
}
