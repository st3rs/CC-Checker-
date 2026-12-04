import React, { useMemo, useState } from 'react';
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
    window.setTimeout(() => setCopiedAll(false), 1200);
  };

  const handleCopyRow = (card: GeneratedCard) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(card.line).catch(() => {});
    }
    setCopiedId(card.id);
    window.setTimeout(() => setCopiedId((curr) => (curr === card.id ? null : curr)), 1200);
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
    <main className="flex-1 px-lg sm:px-xl py-lg sm:py-2xl">
      <div className="w-full mx-auto flex flex-col gap-lg" style={{ maxWidth: '640px' }}>
        <ModeTabs activeMode="generate" onSelectMode={onSelectMode} />

        <section className="rounded bg-panel border border-border p-lg flex flex-col gap-lg">
          <div className="flex flex-col gap-xs">
            <span className="font-label text-label-md text-muted">Network</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-xs">
              {CARD_NETWORKS.map((spec) => {
                const active = spec.name === network;
                return (
                  <button
                    key={spec.name}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleNetworkChange(spec.name)}
                    className={`min-h-11 px-md rounded border flex items-center gap-xs font-body text-body-strong whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 ${
                      active
                        ? 'bg-elevated border-accent text-text'
                        : 'bg-ground border-border text-muted hover:text-text hover:border-accent'
                    }`}
                  >
                    <NetworkLogo network={spec.name} />
                    <span className="truncate">{spec.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-md">
            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-md text-muted">Length</span>
              <select
                value={length}
                onChange={(e) => setLength(Number(e.target.value))}
                className="w-full min-h-11 px-md py-sm rounded bg-ground border border-border text-text font-mono text-mono-md tabular-nums focus:border-accent focus:outline focus:outline-2 focus:outline-accent focus:outline-offset-2 focus:ring-0"
              >
                {selectedSpec.lengths.map((len) => (
                  <option key={len} value={len}>
                    {len} digits
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-md text-muted">Quantity</span>
              <select
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="w-full min-h-11 px-md py-sm rounded bg-ground border border-border text-text font-mono text-mono-md tabular-nums focus:border-accent focus:outline focus:outline-2 focus:outline-accent focus:outline-offset-2 focus:ring-0"
              >
                {QUANTITIES.map((q) => (
                  <option key={q} value={q}>
                    {q} {q === 1 ? 'card' : 'cards'}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-md text-muted">BIN prefix (optional)</span>
              <input
                type="text"
                inputMode="numeric"
                value={prefix}
                onChange={(e) => setPrefix(e.target.value.replace(/\D/g, '').slice(0, 8))}
                placeholder={selectedSpec.defaultPrefix}
                className="w-full min-h-11 px-md py-sm rounded bg-ground border border-border text-text placeholder-muted font-mono text-mono-md tabular-nums focus:border-accent focus:outline focus:outline-2 focus:outline-accent focus:outline-offset-2 focus:ring-0"
              />
            </label>
          </div>

          <label className="inline-flex items-center gap-sm cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeDetails}
              onChange={(e) => setIncludeDetails(e.target.checked)}
              className="h-4 w-4 rounded border-border text-accent focus:ring-accent"
            />
            <span className="font-body text-body-md text-text">
              Include valid expiry (MM/YY) and {selectedSpec.cvvLength}-digit CVV
            </span>
          </label>

          <div className="flex flex-wrap items-center gap-md">
            <button
              type="button"
              onClick={handleGenerate}
              className="inline-flex items-center justify-center min-h-11 px-lg rounded bg-accent text-on-accent font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              Generate
            </button>
            <button
              type="button"
              onClick={handleCopyAll}
              disabled={cards.length === 0}
              className="inline-flex items-center justify-center min-h-11 px-lg rounded bg-elevated border border-border text-text font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:border-accent disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              {copiedAll ? 'Copied all' : 'Copy all'}
            </button>
            <button
              type="button"
              onClick={handleSendAllToBulk}
              disabled={cards.length === 0}
              className="inline-flex items-center justify-center min-h-11 px-lg rounded bg-elevated border border-border text-text font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:border-accent disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              Send to Bulk
            </button>
          </div>
        </section>

        <div className="rounded bg-pass-container border border-border border-l-4 border-l-pass px-lg py-md flex flex-wrap items-center justify-between gap-md">
          <div className="flex flex-col gap-xs">
            <span className="font-title text-title-sm text-pass">
              Luhn-valid test sequences
            </span>
            <span className="font-body text-body-md text-on-pass-container">
              Generated locally for structural QA. Not linked to real accounts.
            </span>
          </div>
          <span className="inline-flex items-center gap-xs px-sm py-xs rounded bg-panel border border-border font-body text-body-strong text-text shrink-0">
            <NetworkLogo network={selectedSpec.name} />
            <span>{selectedSpec.name}</span>
          </span>
        </div>

        <section
          aria-label="Generated test cards"
          className="rounded bg-panel border border-border divide-y divide-border"
        >
          {cards.map((card, idx) => (
            <div
              key={card.id}
              className="flex flex-wrap items-center justify-between gap-md px-lg py-md hover:bg-elevated transition-colors duration-state-change ease-state-change"
            >
              <div className="flex items-center gap-md min-w-0">
                <span className="font-mono text-mono-md text-muted tabular-nums w-6 shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="flex flex-col gap-xs min-w-0">
                  <span className="font-mono text-mono-md text-text tabular-nums">
                    {card.formattedNumber}
                  </span>
                  {includeDetails && (
                    <span className="font-mono text-label-md text-muted tabular-nums">
                      Exp {card.expiry} · CVV {card.cvv}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-xs shrink-0">
                <button
                  type="button"
                  onClick={() => onInspectGenerated(card)}
                  className="min-h-9 px-md rounded bg-elevated border border-border text-text font-body text-body-strong hover:border-accent transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                >
                  Check
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyRow(card)}
                  className="min-h-9 px-md rounded bg-elevated border border-border text-text font-body text-body-strong hover:border-accent transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                >
                  {copiedId === card.id ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
};
