import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';

export interface VerificationDialogLabels {
  title: string;
  instructions: string;
  answer: string;
  submit: string;
  cancel: string;
}

interface VerificationDialogProps {
  // The prompt must be supplied by the gateway; it never includes the answer.
  prompt: string;
  labels: VerificationDialogLabels;
  busy?: boolean;
  error?: string;
  onSubmit: (answer: string) => void;
  onCancel: () => void;
}

export function VerificationDialog({ prompt, labels, busy = false, error, onSubmit, onCancel }: VerificationDialogProps) {
  const [answer, setAnswer] = useState('');
  const dialogRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    inputRef.current?.focus();
    return () => previousFocus?.focus();
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape' && !busy) {
      event.preventDefault();
      onCancel();
      return;
    }
    if (event.key !== 'Tab' || !dialogRef.current) return;
    const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('input:not(:disabled), button:not(:disabled)'));
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = answer.trim();
    if (!busy && /^-?\d{1,12}$/.test(trimmed)) onSubmit(trimmed);
  };

  return (
    <div className="verification-backdrop">
      <section ref={dialogRef} className="verification-dialog" role="dialog" aria-modal="true"
        aria-labelledby="verification-title" aria-describedby="verification-instructions" onKeyDown={handleKeyDown}>
        <h2 id="verification-title">{labels.title}</h2>
        <p id="verification-instructions">{labels.instructions}</p>
        <div className="verification-prompt">{prompt}</div>
        <form onSubmit={submit}>
          <label htmlFor="verification-answer">{labels.answer}</label>
          <input ref={inputRef} id="verification-answer" type="text" inputMode="numeric"
            autoComplete="off" maxLength={13} value={answer} disabled={busy}
            onChange={(event) => setAnswer(event.target.value)} />
          {error && <p className="verification-error" role="alert">{error}</p>}
          <div className="verification-actions">
            <button type="button" onClick={onCancel} disabled={busy}>{labels.cancel}</button>
            <button type="submit" disabled={busy || !/^-?\d{1,12}$/.test(answer.trim())}>{labels.submit}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
