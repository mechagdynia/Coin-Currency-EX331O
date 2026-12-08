import { COPY, type Language } from '../i18n';

interface CalculatorDisplayProps {
  base: string;
  expression: string;
  amount: number | null;
  language: Language;
  onSwap: () => void;
}

export function CalculatorDisplay({ base, expression, amount, language, onSwap }: CalculatorDisplayProps) {
  const copy = COPY[language];
  const formattedAmount = amount === null ? null : new Intl.NumberFormat(language, Math.abs(amount) > 0 && Math.abs(amount) < 0.000000000001
    ? { notation: 'scientific', maximumSignificantDigits: 6 }
    : { maximumFractionDigits: 12 }).format(amount);
  return (
    <section className="calculator-display" aria-label={copy.calculatorDisplay}>
      <div className="base-label"><span>BASE</span><strong>{base}</strong></div>
      <div className="expression" aria-live="polite">
        <span className="expression-input">{expression}</span>
        <span className="expression-result">{amount !== null && Number.isFinite(amount) ? `= ${formattedAmount}` : copy.error}</span>
      </div>
      <button type="button" className="swap-button" onClick={onSwap} aria-label={copy.swapBase}>SWAP <span aria-hidden="true">⇄</span></button>
    </section>
  );
}
