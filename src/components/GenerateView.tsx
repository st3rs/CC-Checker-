import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Check, CheckCircle2, Copy, RefreshCw, Send } from 'lucide-react';
import {
  CARD_NETWORKS,
  CardNetworkName,
  GeneratedCard,
  generateTestCards,
  ValidationSettings,
} from '../utils/cardValidator';
import { AppSection } from './Header';
import { ModeTabs } from './ModeTabs';
import { NetworkLogo } from './NetworkLogo';

interface GenerateViewProps {
  onSelectMode: (mode: AppSection) => void;
  onInspectGenerated: (card: GeneratedCard) => void;
  onSendToBulk: (linesText: string) => void;
  settings: ValidationSettings;
}

const QUANTITIES = [1, 5, 10, 25, 40];

export const GenerateView: React.FC<GenerateViewProps> = ({
  onSelectMode,
  onInspectGenerated,
  onSendToBulk,
  settings,
}) => {
  const [network, setNetwork] = useState<CardNetworkName>('Visa');
  const [length, setLength] = useState<number>(16);
  const [count, setCount] = useState<number>(5);
  const [prefix, setPrefix] = useState<string>('');
  const [includeDetails, setIncludeDetails] = useState<boolean>(true);
  const [copiedAll, setCopiedAll] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedSpec = useMemo(
    () => CARD_NETWORKS.find((n) => n.name === network) ?? CARD_NETWORKS[0],
    [network]
  );

  const [cards, setCards] = useState<GeneratedCard[]>(() =>
    generateTestCards({
      network: 'Visa',
      length: 16,
      count: 5,
      prefix: '',
      includeDetails: true,
      referenceMonthYear: settings.referenceMonthYear,
    })
  );

  const handleNetworkChange = (nextNetwork: CardNetworkName) => {
    const spec = CARD_NETWORKS.find((n) => n.name === nextNetwork) ?? CARD_NETWORKS[0];
    setNetwork(nextNetwork);
    const nextLength = spec.lengths.includes(length) ? length : spec.lengths[0];
    setLength(nextLength);
    setPrefix('');
  };

  const handleGenerate = () => {
    setCards(
      generateTestCards({
        network,
        length,
        count,
        prefix,
        includeDetails,
        referenceMonthYear: settings.referenceMonthYear,
      })
    );
  };

  const handleCopyAll = () => {
    if (cards.length === 0) return;
    const text = cards.map((c) => c.line).join('\n');
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedAll(true);
    window.setTimeout(() => setCopiedAll(false), 1400);
  };

  const handleCopyRow = (card: GeneratedCard) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(card.line).catch(() => {});
    }
    setCopiedId(card.id);
    window.setTimeout(() => setCopiedId((curr) => (curr === card.id ? null : curr)), 1400);
  };

  const handleSendAllToBulk = () => {
    const linesText = cards
      .map((c) =>
        includeDetails ? `${c.formattedNumber}|${c.expiry}|${c.cvv}` : `${c.formattedNumber}||`
      )
      .join('\n');
    onSendToBulk(linesText);
  };

  return (
    <main className="flex-1 px-lg sm:px-xl py-xl sm:py-2xl">
      <div className="max-w-5xl mx-auto flex flex-col gap-xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-md">
          <div className="flex flex-col gap-1">
            <h1 className="font-title text-title-lg text-text text-balance">
              Test sequence generator
            </h1>
            <p className="font-body text-body-md text-muted">
              Generate Luhn-valid synthetic card numbers for checkout QA and form validation.
            </p>
          </div>
          <ModeTabs activeMode="generate" onSelectMode={onSelectMode} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[400px_minmax(0,1fr)] gap-xl items-start">
          {/* Left rail: Configuration */}
          <section className="rounded-lg bg-panel border border-border cc-surface p-lg sm:p-xl flex flex-col gap-lg">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md text-muted">Network</span>
              <div className="grid grid-cols-2 gap-2">
                {CARD_NETWORKS.map((spec) => {
                  const active = spec.name === network;
                  return (
                    <button
                      key={spec.name}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleNetworkChange(spec.name)}
                      className={`min-h-11 px-3 rounded border flex items-center gap-2 font-body text-body-strong whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 ${
                        active
                          ? 'bg-accent-container/60 border-accent text-text'
                          : 'bg-ground border-border text-muted hover:text-text hover:border-border-strong'
                      }`}
                    >
                      <NetworkLogo network={spec.name} />
                      <span className="truncate">{spec.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-muted">Length</span>
                <select
                  value={length}
                  onChange={(e) => setLength(Number(e.target.value))}
                  className="w-full min-h-11 px-md py-sm rounded bg-ground border border-border text-text font-mono text-mono-md tabular-nums focus:bg-panel focus:border-accent focus:outline focus:outline-2 focus:outline-accent/30 focus:ring-0"
                >
                  {selectedSpec.lengths.map((len) => (
                    <option key={len} value={len}>
                      {len} digits
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-muted">Quantity</span>
                <select
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="w-full min-h-11 px-md py-sm rounded bg-ground border border-border text-text font-mono text-mono-md tabular-nums focus:bg-panel focus:border-accent focus:outline focus:outline-2 focus:outline-accent/30 focus:ring-0"
                >
                  {QUANTITIES.map((q) => (
                    <option key={q} value={q}>
                      {q} {q === 1 ? 'card' : 'cards'}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-muted">BIN prefix (optional)</span>
              <input
                type="text"
                inputMode="numeric"
                value={prefix}
                onChange={(e) => setPrefix(e.target.value.replace(/\D/g, '').slice(0, 8))}
                placeholder={selectedSpec.defaultPrefix}
                className="w-full min-h-11 px-md py-sm rounded bg-ground border border-border text-text placeholder-muted font-mono text-mono-md tabular-nums focus:bg-panel focus:border-accent focus:outline focus:outline-2 focus:outline-accent/30 focus:ring-0"
              />
            </label>

            <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeDetails}
                onChange={(e) => setIncludeDetails(e.target.checked)}
                className="h-4 w-4 rounded border-border text-accent focus:ring-accent"
              />
              <span className="font-body text-body-md text-text">
                Include future expiry &amp; {selectedSpec.cvvLength}-digit CVV
              </span>
            </label>

            <button
              type="button"
              onClick={handleGenerate}
              className="w-full inline-flex items-center justify-center gap-2 min-h-11 px-lg rounded bg-accent hover:bg-accent-hover text-on-accent font-body text-body-strong whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Generate sequences</span>
            </button>
          </section>

          {/* Right column: Generated output */}
          <div className="flex flex-col gap-md">
            <div className="rounded-lg bg-pass-container border border-pass-border px-lg py-md flex flex-wrap items-center justify-between gap-md">
              <div className="flex items-start gap-md">
                <CheckCircle2 className="w-5 h-5 text-pass shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-col gap-0.5">
                  <span className="font-title text-title-sm text-pass">
                    {cards.length} Luhn-valid {selectedSpec.name} sequences
                  </span>
                  <span className="font-body text-body-md text-on-pass-container">
                    Synthetic test numbers generated locally. Not linked to real accounts.
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyAll}
                  disabled={cards.length === 0}
                  className="inline-flex items-center gap-1.5 min-h-9 px-3 rounded bg-panel border border-border text-text font-body text-label-md whitespace-nowrap transition-colors duration-state-change hover:border-border-strong disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                >
                  {copiedAll ? (
                    <Check className="w-3.5 h-3.5 text-pass shrink-0" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-muted shrink-0" aria-hidden="true" />
                  )}
                  <span>{copiedAll ? 'Copied all' : 'Copy all'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSendAllToBulk}
                  disabled={cards.length === 0}
                  className="inline-flex items-center gap-1.5 min-h-9 px-3 rounded bg-panel border border-border text-text font-body text-label-md whitespace-nowrap transition-colors duration-state-change hover:border-accent hover:text-accent disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                >
                  <Send className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Send to Bulk</span>
                </button>
              </div>
            </div>

            <section
              aria-label="Generated test cards"
              className="rounded-lg bg-panel border border-border cc-surface divide-y divide-border overflow-hidden"
            >
              {cards.map((card, idx) => (
                <div
                  key={card.id}
                  className="flex flex-wrap items-center justify-between gap-md px-lg py-3 hover:bg-elevated/75 transition-colors duration-state-change ease-state-change"
                >
                  <div className="flex items-center gap-md min-w-0">
                    <span className="font-mono text-mono-sm text-muted tabular-nums w-6 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-mono text-mono-md font-medium text-text tabular-nums">
                        {card.formattedNumber}
                      </span>
                      {includeDetails && (
                        <span className="font-mono text-mono-sm text-muted tabular-nums">
                          Exp {card.expiry} · CVV {card.cvv}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onInspectGenerated(card)}
                      className="inline-flex items-center gap-1 min-h-9 px-3 rounded bg-elevated border border-border text-text font-body text-label-md whitespace-nowrap hover:border-border-strong hover:bg-panel transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                    >
                      <span>Check</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-muted shrink-0" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyRow(card)}
                      className="inline-flex items-center gap-1 min-h-9 px-3 rounded bg-elevated border border-border text-text font-body text-label-md whitespace-nowrap hover:border-border-strong hover:bg-panel transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                    >
                      {copiedId === card.id ? (
                        <Check className="w-3.5 h-3.5 text-pass shrink-0" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-muted shrink-0" aria-hidden="true" />
                      )}
                      <span>{copiedId === card.id ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
};
