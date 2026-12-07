import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  MinusCircle,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  CheckStatus,
  detectNetwork,
  formatCardDigits,
  validateCard,
  ValidationSettings,
} from '../utils/cardValidator';
import { CardPreview } from './CardPreview';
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

const StatusIndicator: React.FC<{ status: CheckStatus }> = ({ status }) => {
  if (status === 'pass') {
    return (
      <span className="inline-flex items-center gap-1.5 font-body text-body-strong text-pass shrink-0">
        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Pass</span>
      </span>
    );
  }
  if (status === 'fail') {
    return (
      <span className="inline-flex items-center gap-1.5 font-body text-body-strong text-fail shrink-0">
        <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Fail</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 font-body text-body-strong text-muted shrink-0">
      <MinusCircle className="w-4 h-4 shrink-0 opacity-60" aria-hidden="true" />
      <span>Pending</span>
    </span>
  );
};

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
    window.setTimeout(() => setCopied(false), 1400);
  };

  const loadPreset = (num: string, exp: string, code: string) => {
    onCardNumberChange(num);
    onExpiryChange(exp);
    onCvvChange(code);
  };

  const displayFormatted = settings.maskMiddleDigits
    ? result.maskedFormattedNumber
    : result.formattedNumber;

  const checklistRows: {
    key: string;
    label: string;
    value: React.ReactNode;
    status: CheckStatus;
    detail?: string;
  }[] = [
    {
      key: 'digits',
      label: 'Digits and length',
      value: (
        <span className="font-mono text-mono-md text-muted tabular-nums">
          {result.checks.digitsLength.value}
        </span>
      ),
      status: result.checks.digitsLength.status,
      detail: result.checks.digitsLength.detail,
    },
    {
      key: 'network',
      label: 'Network',
      value: result.checks.network.name ? (
        <span className="inline-flex items-center gap-2 font-body text-body-md text-text">
          <NetworkLogo network={result.checks.network.name} />
          <span>{result.checks.network.name}</span>
        </span>
      ) : (
        <span className="font-mono text-mono-md text-muted">—</span>
      ),
      status: result.checks.network.status,
      detail: result.checks.network.detail,
    },
    {
      key: 'length',
      label: 'Length matches network',
      value: (
        <span className="font-mono text-mono-md text-muted tabular-nums">
          {result.checks.lengthMatchesNetwork.value}
        </span>
      ),
      status: result.checks.lengthMatchesNetwork.status,
      detail: result.checks.lengthMatchesNetwork.detail,
    },
    {
      key: 'luhn',
      label: 'Luhn checksum',
      value: (
        <span className="font-mono text-mono-md text-muted tabular-nums">
          {result.checks.luhn.value}
        </span>
      ),
      status: result.checks.luhn.status,
      detail: result.checks.luhn.detail,
    },
    {
      key: 'expiry',
      label: 'Expiry',
      value: (
        <span className="font-mono text-mono-md text-muted tabular-nums">
          {result.checks.expiry.value}
        </span>
      ),
      status: result.checks.expiry.status,
      detail: result.checks.expiry.detail,
    },
    {
      key: 'cvv',
      label: 'Security code (CVV)',
      value: (
        <span className="font-mono text-mono-md text-muted tabular-nums">
          {result.checks.cvv.value}
        </span>
      ),
      status: result.checks.cvv.status,
      detail: result.checks.cvv.detail,
    },
  ];

  return (
    <main className="flex-1 px-lg sm:px-xl py-xl sm:py-2xl">
      <div className="max-w-5xl mx-auto flex flex-col gap-xl">
        {/* Top page header & mode switcher */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-md">
          <div className="flex flex-col gap-1">
            <h1 className="font-title text-title-lg text-text text-balance">
              Card structure inspector
            </h1>
            <p className="font-body text-body-md text-muted">
              Verify IIN prefixes, network length rules, Luhn mod-10 checksums, expiry, and CVV locally.
            </p>
          </div>
          <ModeTabs activeMode="check" onSelectMode={onSelectMode} />
        </div>

        {/* Main 2-column workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_370px] gap-xl items-start">
          {/* Left column: Input + Verdict + 6-point checklist */}
          <div className="flex flex-col gap-lg">
            <section className="rounded-lg bg-panel border border-border cc-surface p-lg sm:p-xl flex flex-col gap-lg">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-muted">Card number</span>
                <input
                  id="card-number-input"
                  type="text"
                  inputMode="numeric"
                  value={cardNumber}
                  onChange={handleNumberInput}
                  placeholder="4111 1111 1111 1111"
                  aria-invalid={result.invalidFields.number || undefined}
                  className={`w-full min-h-12 px-md py-sm rounded bg-ground border text-text placeholder-muted font-mono text-mono-input tabular-nums transition-colors duration-state-change focus:bg-panel focus:border-accent focus:outline focus:outline-2 focus:outline-accent/30 focus:ring-0 ${
                    result.invalidFields.number ? 'border-fail' : 'border-border'
                  }`}
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-md items-end">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-muted">Expiry (MM/YY)</span>
                  <input
                    id="expiry-input"
                    type="text"
                    inputMode="numeric"
                    value={expiry}
                    onChange={handleExpiryInput}
                    placeholder="MM/YY"
                    aria-invalid={result.invalidFields.expiry || undefined}
                    className={`w-full min-h-11 px-md py-sm rounded bg-ground border text-text placeholder-muted font-mono text-mono-md tabular-nums transition-colors duration-state-change focus:bg-panel focus:border-accent focus:outline focus:outline-2 focus:outline-accent/30 focus:ring-0 ${
                      result.invalidFields.expiry ? 'border-fail' : 'border-border'
                    }`}
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-muted">CVV</span>
                  <input
                    id="cvv-input"
                    type="text"
                    inputMode="numeric"
                    value={cvv}
                    onChange={handleCvvInput}
                    placeholder="3 or 4 digits"
                    aria-invalid={result.invalidFields.cvv || undefined}
                    className={`w-full min-h-11 px-md py-sm rounded bg-ground border text-text placeholder-muted font-mono text-mono-md tabular-nums transition-colors duration-state-change focus:bg-panel focus:border-accent focus:outline focus:outline-2 focus:outline-accent/30 focus:ring-0 ${
                      result.invalidFields.cvv ? 'border-fail' : 'border-border'
                    }`}
                  />
                </label>

                <button
                  id="clear-btn"
                  type="button"
                  onClick={onClear}
                  className="inline-flex items-center justify-center gap-1.5 min-h-11 px-lg rounded bg-elevated border border-border text-text font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:border-border-strong hover:bg-panel focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-muted shrink-0" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              </div>
            </section>

            {/* Verdict Callout */}
            {result.verdict === 'waiting' && (
              <div className="rounded-lg bg-panel border border-border px-lg py-md flex items-start gap-md">
                <MinusCircle className="w-5 h-5 text-muted shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-col gap-0.5">
                  <span className="font-title text-title-sm text-text">Waiting for input</span>
                  <span className="font-body text-body-md text-muted">{result.summaryMessage}</span>
                </div>
              </div>
            )}

            {result.verdict === 'valid' && (
              <div className="rounded-lg bg-pass-container border border-pass-border px-lg py-md flex items-start justify-between gap-md">
                <div className="flex items-start gap-md">
                  <CheckCircle2 className="w-5 h-5 text-pass shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="flex flex-col gap-0.5">
                    <span className="font-title text-title-sm text-pass">Valid structure</span>
                    <span className="font-body text-body-md text-on-pass-container">
                      {result.summaryMessage}
                    </span>
                  </div>
                </div>
                {result.network && (
                  <span className="hidden sm:inline-flex items-center gap-2 font-body text-body-strong text-on-pass-container shrink-0">
                    <NetworkLogo network={result.network.name} />
                    <span>{result.network.name}</span>
                  </span>
                )}
              </div>
            )}

            {result.verdict === 'failed' && (
              <div className="rounded-lg bg-fail-container border border-fail-border px-lg py-md flex flex-col gap-1.5">
                <div className="flex items-start justify-between gap-md">
                  <div className="flex items-start gap-md">
                    <AlertCircle className="w-5 h-5 text-fail shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="flex flex-col gap-0.5">
                      <span className="font-title text-title-sm text-fail">
                        Validation failed — {result.errorCount} structural{' '}
                        {result.errorCount === 1 ? 'error' : 'errors'}
                      </span>
                      <p className="font-body text-body-md text-on-fail-container text-pretty">
                        {result.summaryMessage}
                      </p>
                    </div>
                  </div>
                  {result.network && (
                    <span className="hidden sm:inline-flex items-center gap-2 font-body text-body-strong text-on-fail-container shrink-0">
                      <NetworkLogo network={result.network.name} />
                      <span>{result.network.name}</span>
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* 6-Point Structural Checklist */}
            <section
              aria-label="Structural checklist"
              className="rounded-lg bg-panel border border-border cc-surface divide-y divide-border overflow-hidden"
            >
              {checklistRows.map((row) => {
                const isFail = row.status === 'fail';
                return (
                  <div
                    key={row.key}
                    className={`px-lg py-3.5 flex items-start sm:items-center justify-between gap-lg transition-colors duration-state-change ${
                      isFail ? 'bg-fail-container/50' : ''
                    }`}
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span
                        className={`font-body ${
                          isFail ? 'text-body-strong text-text' : 'text-body-md text-text'
                        }`}
                      >
                        {row.label}
                      </span>
                      {isFail && row.detail && (
                        <span className="font-body text-label-md text-fail text-pretty">
                          {row.detail}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-lg shrink-0">
                      {!isFail && row.value}
                      <StatusIndicator status={row.status} />
                    </div>
                  </div>
                );
              })}
            </section>
          </div>

          {/* Right column: Live Card Preview + Formatted Copy + Quick Samples */}
          <aside className="flex flex-col gap-lg lg:sticky lg:top-24">
            <CardPreview
              formattedNumber={displayFormatted}
              expiry={expiry}
              cvv={cvv}
              network={result.network?.name ?? null}
              verdict={result.verdict}
            />

            <div className="rounded-lg border border-border bg-panel cc-surface px-lg py-md flex items-center justify-between gap-md">
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="font-label text-label-md text-muted">Formatted sequence</span>
                <span className="font-mono text-[15px] font-medium text-text tabular-nums truncate">
                  {displayFormatted}
                </span>
              </div>
              <button
                id="copy-btn"
                type="button"
                onClick={handleCopy}
                disabled={result.formattedNumber === '—'}
                className="inline-flex items-center gap-1.5 min-h-10 px-md rounded bg-elevated border border-border text-text font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:border-border-strong hover:bg-panel disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-pass shrink-0" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-muted shrink-0" aria-hidden="true" />
                )}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="flex flex-col gap-2.5 px-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-label-md font-label text-muted">
                <span className="text-text font-medium">Test presets</span>
                <button
                  type="button"
                  onClick={() => loadPreset('4111 1111 1111 1111', '08/28', '742')}
                  className="hover:text-accent underline decoration-border underline-offset-4 transition-colors duration-state-change"
                >
                  Valid Visa
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => loadPreset('5500 0055 5555 5558', '03/24', '12')}
                  className="hover:text-accent underline decoration-border underline-offset-4 transition-colors duration-state-change"
                >
                  Failed Mastercard
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => loadPreset('3782 822463 10005', '05/29', '8431')}
                  className="hover:text-accent underline decoration-border underline-offset-4 transition-colors duration-state-change"
                >
                  Valid Amex
                </button>
              </div>

              <div className="flex items-center gap-2 text-label-md font-label text-muted">
                <ShieldCheck className="w-3.5 h-3.5 text-pass shrink-0" aria-hidden="true" />
                <span>Local only · Zero network requests · Never stores card data</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
};
