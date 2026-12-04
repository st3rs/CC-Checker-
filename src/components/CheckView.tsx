import React, { useMemo, useState } from 'react';
import {
  CheckStatus,
  detectNetwork,
  formatCardDigits,
  validateCard,
  ValidationSettings,
} from '../utils/cardValidator';
import { AppSection } from './Header';
import { ModeTabs } from './ModeTabs';
import { NetworkLogo } from './NetworkLogo';

interface CheckViewProps {
  cardNumber: string;
  expiry: string;
  cvv: string;
  onCardNumberChange: (val: string) => void;
  onExpiryChange: (val: string) => void;
  onCvvChange: (val: string) => void;
  onClear: () => void;
  onSelectMode: (mode: AppSection) => void;
  settings: ValidationSettings;
}

function statusClass(status: CheckStatus): string {
  if (status === 'pass') return 'text-pass';
  if (status === 'fail') return 'text-fail';
  return 'text-muted';
}

function statusLabel(status: CheckStatus): string {
  if (status === 'pass') return 'Pass';
  if (status === 'fail') return 'Fail';
  return '—';
}

export const CheckView: React.FC<CheckViewProps> = ({
  cardNumber,
  expiry,
  cvv,
  onCardNumberChange,
  onExpiryChange,
  onCvvChange,
  onClear,
  onSelectMode,
  settings,
}) => {
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () => validateCard(cardNumber, expiry, cvv, settings),
    [cardNumber, expiry, cvv, settings]
  );

  const handleNumberInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (!settings.autoFormatInput) {
      onCardNumberChange(raw);
      return;
    }
    const digits = raw.replace(/\D/g, '').slice(0, 19);
    const net = detectNetwork(digits);
    onCardNumberChange(digits ? formatCardDigits(digits, net) : '');
  };

  const handleExpiryInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (!settings.autoFormatInput) {
      onExpiryChange(raw.slice(0, 5));
      return;
    }
    const prevDigits = expiry.replace(/\D/g, '');
    const nextDigits = raw.replace(/\D/g, '').slice(0, 4);
    if (nextDigits.length <= 2) {
      if (nextDigits.length === 2 && prevDigits.length < 2) {
        onExpiryChange(nextDigits + '/');
      } else {
        onExpiryChange(nextDigits);
      }
    } else {
      onExpiryChange(`${nextDigits.slice(0, 2)}/${nextDigits.slice(2)}`);
    }
  };

  const handleCvvInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
    onCvvChange(digits);
  };

  const handleCopy = () => {
    if (result.formattedNumber === '—') return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(result.formattedNumber).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  const loadPreset = (num: string, exp: string, code: string) => {
    onCardNumberChange(num);
    onExpiryChange(exp);
    onCvvChange(code);
  };

  const displayFormatted = settings.maskMiddleDigits
    ? result.maskedFormattedNumber
    : result.formattedNumber;

  return (
    <main className="flex-1 px-lg sm:px-xl py-lg sm:py-2xl">
      <div className="w-full mx-auto flex flex-col gap-lg" style={{ maxWidth: '640px' }}>
        <ModeTabs activeMode="check" onSelectMode={onSelectMode} />

        <section className="rounded bg-panel border border-border p-lg flex flex-col gap-lg">
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-md text-muted">Card number</span>
            <input
              id="card-number-input"
              type="text"
              inputMode="numeric"
              value={cardNumber}
              onChange={handleNumberInput}
              placeholder="4111 1111 1111 1111"
              aria-invalid={result.invalidFields.number || undefined}
              className={`w-full min-h-11 px-md py-sm rounded bg-ground border text-text placeholder-muted font-mono text-mono-input tabular-nums focus:border-accent focus:outline focus:outline-2 focus:outline-accent focus:outline-offset-2 focus:ring-0 ${
                result.invalidFields.number ? 'border-fail' : 'border-border'
              }`}
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-md items-end">
            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-md text-muted">Expiry (MM/YY)</span>
              <input
                id="expiry-input"
                type="text"
                inputMode="numeric"
                value={expiry}
                onChange={handleExpiryInput}
                placeholder="MM/YY"
                aria-invalid={result.invalidFields.expiry || undefined}
                className={`w-full min-h-11 px-md py-sm rounded bg-ground border text-text placeholder-muted font-mono text-mono-md tabular-nums focus:border-accent focus:outline focus:outline-2 focus:outline-accent focus:outline-offset-2 focus:ring-0 ${
                  result.invalidFields.expiry ? 'border-fail' : 'border-border'
                }`}
              />
            </label>

            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-md text-muted">CVV</span>
              <input
                id="cvv-input"
                type="text"
                inputMode="numeric"
                value={cvv}
                onChange={handleCvvInput}
                placeholder="3 or 4 digits"
                aria-invalid={result.invalidFields.cvv || undefined}
                className={`w-full min-h-11 px-md py-sm rounded bg-ground border text-text placeholder-muted font-mono text-mono-md tabular-nums focus:border-accent focus:outline focus:outline-2 focus:outline-accent focus:outline-offset-2 focus:ring-0 ${
                  result.invalidFields.cvv ? 'border-fail' : 'border-border'
                }`}
              />
            </label>

            <button
              id="clear-btn"
              type="button"
              onClick={onClear}
              className="w-full min-h-11 px-lg rounded bg-elevated border border-border text-text font-body text-body-strong transition-colors duration-state-change ease-state-change hover:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              Clear
            </button>
          </div>
        </section>

        {result.verdict === 'waiting' && (
          <div className="rounded bg-panel border border-border border-l-4 border-l-muted px-lg py-md flex flex-wrap items-center justify-between gap-md">
            <div className="flex flex-col gap-xs">
              <span className="font-title text-title-sm text-text">Waiting for input</span>
              <span className="font-body text-body-md text-muted">{result.summaryMessage}</span>
            </div>
            <span className="inline-flex items-center gap-xs px-sm py-xs rounded bg-panel border border-border font-body text-body-strong text-muted shrink-0">
              Unknown
            </span>
          </div>
        )}

        {result.verdict === 'valid' && (
          <div className="rounded bg-pass-container border border-border border-l-4 border-l-pass px-lg py-md flex flex-wrap items-center justify-between gap-md">
            <div className="flex flex-col gap-xs">
              <span className="font-title text-title-sm text-pass">Valid structure</span>
              <span className="font-body text-body-md text-on-pass-container">
                {result.summaryMessage}
              </span>
            </div>
            <span className="inline-flex items-center gap-xs px-sm py-xs rounded bg-panel border border-border font-body text-body-strong text-text shrink-0">
              {result.network && <NetworkLogo network={result.network.name} />}
              <span>{result.network?.name ?? 'Unknown'}</span>
            </span>
          </div>
        )}

        {result.verdict === 'failed' && (
          <div className="w-full rounded bg-fail-container border border-fail px-lg py-lg flex flex-col gap-sm">
            <div className="flex flex-wrap items-center justify-between gap-md">
              <span className="font-title text-title-md text-fail">
                Validation failed — {result.errorCount} structural{' '}
                {result.errorCount === 1 ? 'error' : 'errors'}
              </span>
              <span className="inline-flex items-center gap-xs px-sm py-xs rounded bg-panel border border-border font-body text-body-strong text-text shrink-0">
                {result.network && <NetworkLogo network={result.network.name} />}
                <span>{result.network?.name ?? 'Unknown'}</span>
              </span>
            </div>
            <p className="font-body text-body-md text-on-fail-container text-pretty">
              {result.summaryMessage}
            </p>
          </div>
        )}

        <section
          aria-label="Structural checklist"
          className="rounded bg-panel border border-border divide-y divide-border overflow-hidden"
        >
          {/* Row 1: Digits and length */}
          {result.checks.digitsLength.status === 'fail' ? (
            <div className="border-l-4 border-l-fail bg-elevated px-lg py-md flex items-start justify-between gap-lg">
              <div className="flex flex-col gap-xs">
                <span className="font-body text-body-strong text-text">Digits and length</span>
                <span className="font-label text-label-md text-fail">
                  {result.checks.digitsLength.detail}
                </span>
              </div>
              <span className="font-body text-body-strong text-fail shrink-0">Fail</span>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-lg px-lg py-md">
              <span className="font-body text-body-md text-text">Digits and length</span>
              <div className="flex items-center gap-md">
                <span className="font-mono text-mono-md text-muted tabular-nums">
                  {result.checks.digitsLength.value}
                </span>
                <span className={`font-body text-body-strong ${statusClass(result.checks.digitsLength.status)}`}>
                  {statusLabel(result.checks.digitsLength.status)}
                </span>
              </div>
            </div>
          )}

          {/* Row 2: Network */}
          {result.checks.network.status === 'fail' ? (
            <div className="border-l-4 border-l-fail bg-elevated px-lg py-md flex items-start justify-between gap-lg">
              <div className="flex flex-col gap-xs">
                <span className="font-body text-body-strong text-text">Network</span>
                <span className="font-label text-label-md text-fail">
                  {result.checks.network.detail}
                </span>
              </div>
              <span className="font-body text-body-strong text-fail shrink-0">Fail</span>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-lg px-lg py-md">
              <span className="font-body text-body-md text-text">Network</span>
              <div className="flex items-center gap-md">
                {result.checks.network.name ? (
                  result.verdict === 'failed' ? (
                    <span className="inline-flex items-center gap-xs px-sm py-xs rounded bg-elevated border border-border font-body text-body-strong text-text">
                      <NetworkLogo network={result.checks.network.name} />
                      <span>{result.checks.network.name}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-xs font-body text-body-md text-muted">
                      <NetworkLogo network={result.checks.network.name} />
                      <span>{result.checks.network.name}</span>
                    </span>
                  )
                ) : (
                  <span className="font-mono text-mono-md text-muted">—</span>
                )}
                <span className={`font-body text-body-strong ${statusClass(result.checks.network.status)}`}>
                  {statusLabel(result.checks.network.status)}
                </span>
              </div>
            </div>
          )}

          {/* Row 3: Length matches network */}
          {result.checks.lengthMatchesNetwork.status === 'fail' ? (
            <div className="border-l-4 border-l-fail bg-elevated px-lg py-md flex items-start justify-between gap-lg">
              <div className="flex flex-col gap-xs">
                <span className="font-body text-body-strong text-text">Length matches network</span>
                <span className="font-label text-label-md text-fail">
                  {result.checks.lengthMatchesNetwork.detail}
                </span>
              </div>
              <span className="font-body text-body-strong text-fail shrink-0">Fail</span>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-lg px-lg py-md">
              <span className="font-body text-body-md text-text">Length matches network</span>
              <div className="flex items-center gap-md">
                <span className="font-mono text-mono-md text-muted tabular-nums">
                  {result.checks.lengthMatchesNetwork.value}
                </span>
                <span className={`font-body text-body-strong ${statusClass(result.checks.lengthMatchesNetwork.status)}`}>
                  {statusLabel(result.checks.lengthMatchesNetwork.status)}
                </span>
              </div>
            </div>
          )}

          {/* Row 4: Luhn */}
          {result.checks.luhn.status === 'fail' ? (
            <div className="border-l-4 border-l-fail bg-elevated px-lg py-md flex items-start justify-between gap-lg">
              <div className="flex flex-col gap-xs">
                <span className="font-body text-body-strong text-text">Luhn</span>
                <span className="font-label text-label-md text-fail">
                  {result.checks.luhn.detail}
                </span>
              </div>
              <span className="font-body text-body-strong text-fail shrink-0">Fail</span>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-lg px-lg py-md">
              <span className="font-body text-body-md text-text">Luhn</span>
              <div className="flex items-center gap-md">
                <span className="font-mono text-mono-md text-muted tabular-nums">
                  {result.checks.luhn.value}
                </span>
                <span className={`font-body text-body-strong ${statusClass(result.checks.luhn.status)}`}>
                  {statusLabel(result.checks.luhn.status)}
                </span>
              </div>
            </div>
          )}

          {/* Row 5: Expiry */}
          {result.checks.expiry.status === 'fail' ? (
            <div className="border-l-4 border-l-fail bg-elevated px-lg py-md flex items-start justify-between gap-lg">
              <div className="flex flex-col gap-xs">
                <span className="font-body text-body-strong text-text">Expiry</span>
                <span className="font-label text-label-md text-fail">
                  {result.checks.expiry.detail}
                </span>
              </div>
              <span className="font-body text-body-strong text-fail shrink-0">Fail</span>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-lg px-lg py-md">
              <span className="font-body text-body-md text-text">Expiry</span>
              <div className="flex items-center gap-md">
                <span className="font-mono text-mono-md text-muted tabular-nums">
                  {result.checks.expiry.value}
                </span>
                <span className={`font-body text-body-strong ${statusClass(result.checks.expiry.status)}`}>
                  {statusLabel(result.checks.expiry.status)}
                </span>
              </div>
            </div>
          )}

          {/* Row 6: CVV */}
          {result.checks.cvv.status === 'fail' ? (
            <div className="border-l-4 border-l-fail bg-elevated px-lg py-md flex items-start justify-between gap-lg">
              <div className="flex flex-col gap-xs">
                <span className="font-body text-body-strong text-text">CVV</span>
                <span className="font-label text-label-md text-fail">
                  {result.checks.cvv.detail}
                </span>
              </div>
              <span className="font-body text-body-strong text-fail shrink-0">Fail</span>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-lg px-lg py-md">
              <span className="font-body text-body-md text-text">CVV</span>
              <div className="flex items-center gap-md">
                <span className="font-mono text-mono-md text-muted tabular-nums">
                  {result.checks.cvv.value}
                </span>
                <span className={`font-body text-body-strong ${statusClass(result.checks.cvv.status)}`}>
                  {statusLabel(result.checks.cvv.status)}
                </span>
              </div>
            </div>
          )}
        </section>

        <div className="rounded border border-dashed border-border bg-panel px-lg py-md flex flex-wrap items-center justify-between gap-md">
          <div className="flex flex-col gap-xs min-w-0">
            <span className="font-label text-label-md text-muted">Formatted number</span>
            <span className="font-mono text-mono-input text-text tabular-nums break-all">
              {displayFormatted}
            </span>
          </div>
          <button
            id="copy-btn"
            type="button"
            onClick={handleCopy}
            disabled={result.formattedNumber === '—'}
            className="min-h-11 px-lg rounded bg-elevated border border-border text-text font-body text-body-strong transition-colors duration-state-change ease-state-change hover:border-accent disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 shrink-0"
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-sm text-label-md font-label text-muted px-xs">
          <span>Samples:</span>
          <button
            type="button"
            onClick={() => loadPreset('4111 1111 1111 1111', '08/28', '742')}
            className="underline decoration-border underline-offset-4 hover:text-text hover:decoration-accent transition-colors duration-state-change"
          >
            Valid Visa
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => loadPreset('5500 0055 5555 5558', '03/24', '12')}
            className="underline decoration-border underline-offset-4 hover:text-text hover:decoration-accent transition-colors duration-state-change"
          >
            Failed Mastercard
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => loadPreset('3782 822463 10005', '05/29', '8431')}
            className="underline decoration-border underline-offset-4 hover:text-text hover:decoration-accent transition-colors duration-state-change"
          >
            Valid Amex
          </button>
        </div>
      </div>
    </main>
  );
};
