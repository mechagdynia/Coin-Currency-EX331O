import { useEffect, useRef, useState } from 'react';
import { COPY, LANGUAGES, LANGUAGE_FLAGS, LAST_UPDATE, STALE_RATES, type Language } from '../i18n';
import { flagAsset } from '../data/currencies';
import type { RateStatus } from '../types/currency';
import { formatRateDate } from '../utils/format';

interface StatusBarProps {
  status: RateStatus;
  gatewayUpdatedAt?: number;
  nextRefreshAt?: number;
  onRefresh: () => void;
  onReport: () => void;
  theme: 'retro' | 'modern';
  language: Language;
  onToggleTheme: () => void;
  onChangeLanguage: (language: Language) => void;
}

export function StatusBar({ status, gatewayUpdatedAt, nextRefreshAt, onRefresh, onReport, theme, language, onToggleTheme, onChangeLanguage }: StatusBarProps) {
  const [languageOpen, setLanguageOpen] = useState(false);
  const [now, setNow] = useState(Date.now);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (nextRefreshAt === undefined) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [nextRefreshAt]);
  useEffect(() => {
    if (!languageOpen) return;
    dialogRef.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLanguageOpen(false);
        triggerRef.current?.focus();
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const buttons = Array.from(dialogRef.current.querySelectorAll<HTMLButtonElement>('button'));
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [languageOpen]);
  const copy = COPY[language];
  const seconds = nextRefreshAt === undefined ? 0 : Math.max(0, Math.ceil((nextRefreshAt - now) / 1000));
  const countdown = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const label = `${LAST_UPDATE[language]}: ${gatewayUpdatedAt ? formatRateDate(gatewayUpdatedAt, language) : '—'}`;

  return (
    <div className="status-bar" aria-live="polite">
      <span className="status-label" title={label}>{label}</span>
      {status === 'offline' && <span className="stale-indicator" role="img" aria-label={STALE_RATES[language]} title={STALE_RATES[language]}>!</span>}
      {nextRefreshAt !== undefined && <span className="refresh-countdown" aria-hidden="true" title={copy.refresh}>↻ {countdown}</span>}
      {status === 'error' && <button className="text-action" onClick={onReport}>{copy.report}</button>}
      <button ref={triggerRef} className="language-button" type="button" onClick={() => setLanguageOpen(true)} aria-label={copy.language} aria-haspopup="dialog">
        <img className="language-flag" src={flagAsset(LANGUAGE_FLAGS[language])} alt="" />
        {language.toUpperCase()} <span aria-hidden="true">▾</span>
      </button>
      {languageOpen && (
        <div className="language-backdrop" onClick={() => { setLanguageOpen(false); triggerRef.current?.focus(); }}>
          <div ref={dialogRef} className="language-dialog" role="dialog" aria-modal="true" aria-labelledby="language-title" onClick={(event) => event.stopPropagation()}>
            <header><h2 id="language-title">{copy.language}</h2><button type="button" className="language-close" onClick={() => { setLanguageOpen(false); triggerRef.current?.focus(); }} aria-label={copy.close}>×</button></header>
            <div className="language-list" aria-label={copy.language}>
              {Object.entries(LANGUAGES).map(([code, name]) => (
                <button key={code} type="button" aria-pressed={language === code} lang={code} onClick={() => { onChangeLanguage(code as Language); setLanguageOpen(false); triggerRef.current?.focus(); }}>
                  <span className="language-name"><img className="language-flag" src={flagAsset(LANGUAGE_FLAGS[code as Language])} alt="" />{name}</span>
                  <span aria-hidden="true">{language === code ? '✓' : ''}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      <button className="theme-button" type="button" onClick={onToggleTheme} aria-label={theme === 'retro' ? copy.modernTheme : copy.retroTheme}>
        <span aria-hidden="true">{theme === 'retro' ? '◐' : '▦'}</span>
        <span>{theme === 'retro' ? 'MODERN' : '3310'}</span>
      </button>
      <button className="refresh-button" type="button" onClick={onRefresh} disabled={status === 'loading'} aria-label={copy.refresh}>
        <span aria-hidden="true" className={status === 'loading' ? 'spin' : ''}>↻</span>
      </button>
    </div>
  );
}
