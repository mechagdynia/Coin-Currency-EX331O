import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ getRates: vi.fn(), verify: vi.fn() }));
vi.mock('../src/services/rate-service', () => ({ getRates: mocks.getRates }));
vi.mock('../src/services/gateway-v2', async (importOriginal) => ({
  ...await importOriginal<typeof import('../src/services/gateway-v2')>(),
  verifyGatewayChallenge: mocks.verify
}));
import { GatewayChallengeRequired, GatewayError } from '../src/services/gateway-v2';
import App from '../src/App';

describe('server verification flow', () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.setItem('waluta3310:language', JSON.stringify('en'));
    localStorage.setItem('waluta3310:currencies', JSON.stringify(['PLN', 'EUR', 'USD']));
    localStorage.setItem('waluta3310:base', JSON.stringify('PLN'));
    mocks.getRates.mockReset();
    mocks.verify.mockReset();
  });

  it('shows the challenge, displays an incorrect answer and resumes with the server grant', async () => {
    const snapshot = { base: 'PLN', rates: { PLN: 1, EUR: 0.25, USD: 0.2 }, fetchedAt: Date.now(), source: 'test', stale: false };
    const challenge = new GatewayChallengeRequired('session', { id: 'id', question: '2 × 3 + 1 = ?', expiresIn: 90, attemptsLeft: 3 });
    const grant = { sessionToken: 'session', refreshToken: 'grant' };
    mocks.getRates.mockResolvedValueOnce(snapshot).mockRejectedValueOnce(challenge).mockResolvedValueOnce(snapshot);
    mocks.verify.mockRejectedValueOnce(new GatewayError('WRONG_ANSWER')).mockResolvedValueOnce(grant);
    const user = userEvent.setup();
    render(<App />);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Refresh rates' })).toBeEnabled());
    await user.click(screen.getByRole('button', { name: 'Refresh rates' }));
    expect(await screen.findByRole('dialog', { name: 'Verification' })).toBeInTheDocument();
    const answer = screen.getByRole('textbox', { name: 'Answer' });
    await user.type(answer, '8');
    await user.click(screen.getByRole('button', { name: 'Verify' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect answer.');
    await user.clear(answer);
    await user.type(answer, '7');
    await user.click(screen.getByRole('button', { name: 'Verify' }));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Verification' })).not.toBeInTheDocument());
    expect(mocks.verify).toHaveBeenLastCalledWith('session', 'id', '7');
    expect(mocks.getRates).toHaveBeenLastCalledWith('PLN', true, 'fiat', 'USD', grant, 'manual');
  });
});
