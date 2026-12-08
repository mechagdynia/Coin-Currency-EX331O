import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { VerificationDialog, type VerificationDialogLabels } from '../src/components/VerificationDialog';

const labels: VerificationDialogLabels = {
  title: 'Weryfikacja', instructions: 'Podaj wynik działania', answer: 'Wynik', submit: 'Sprawdź', cancel: 'Anuluj'
};

describe('VerificationDialog', () => {
  it('submits the entered answer without checking it in the browser', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<VerificationDialog prompt="2 + 3 = ?" labels={labels} onSubmit={onSubmit} onCancel={vi.fn()} />);
    expect(screen.getByRole('textbox', { name: 'Wynik' })).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Sprawdź' })).toBeDisabled();
    await user.type(screen.getByRole('textbox', { name: 'Wynik' }), '7');
    await user.click(screen.getByRole('button', { name: 'Sprawdź' }));
    expect(onSubmit).toHaveBeenCalledWith('7');
  });

  it('escapes an untrusted prompt and supports cancellation with Escape', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(<VerificationDialog prompt={'<img src=x onerror=alert(1)>'} labels={labels} onSubmit={vi.fn()} onCancel={onCancel} />);
    expect(screen.getByText('<img src=x onerror=alert(1)>')).toBeInTheDocument();
    expect(document.querySelector('.verification-prompt img')).toBeNull();
    await user.keyboard('{Escape}');
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
