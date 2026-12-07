import React from 'react';
import { CardNetworkName } from '../utils/cardValidator';
import { NetworkLogo } from './NetworkLogo';

interface CardPreviewProps {
  formattedNumber: string;
  expiry: string;
  cvv: string;
  network: CardNetworkName | null;
  verdict: 'waiting' | 'valid' | 'failed';
}

function cardFinishGradient(network: CardNetworkName | null): string {
  switch (network) {
    case 'Visa':
      return 'from-[#0F2447] via-[#153463] to-[#1D4886]';
    case 'Mastercard':
      return 'from-[#161B24] via-[#212836] to-[#2C3445]';
    case 'American Express':
      return 'from-[#102E4A] via-[#19456B] to-[#225B88]';
    case 'JCB':
      return 'from-[#1C213E] via-[#283059] to-[#343F73]';
    case 'UnionPay':
      return 'from-[#0E2C29] via-[#15413C] to-[#1E5851]';
    case 'Discover':
      return 'from-[#261E19] via-[#3A2D24] to-[#4F3E31]';
    default:
      return 'from-[#1B2433] via-[#243044] to-[#2E3D55]';
  }
}

export const CardPreview: React.FC<CardPreviewProps> = ({
  formattedNumber,
  expiry,
  cvv,
  network,
  verdict,
}) => {
  const displayNumber =
    formattedNumber && formattedNumber !== '—'
      ? formattedNumber
      : '•••• •••• •••• ••••';

  const displayExpiry = expiry.trim() || 'MM/YY';
  const displayCvv = cvv.trim() || (network === 'American Express' ? '••••' : '•••');

  const statusLine =
    verdict === 'valid'
      ? 'Structure verified'
      : verdict === 'failed'
        ? 'Structural mismatch'
        : 'Awaiting card sequence';

  return (
    <div
      className={`relative w-full aspect-[1.586/1] rounded-lg overflow-hidden bg-gradient-to-br ${cardFinishGradient(
        network
      )} p-5 sm:p-6 flex flex-col justify-between text-[#F8FAFC] border border-white/12 shadow-[0_14px_34px_-12px_rgba(10,18,32,0.45)] transition-all duration-state-change ease-state-change select-none`}
      aria-label="Live card structure preview"
    >
      {/* Subtle architectural contour sheen */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.12]"
        viewBox="0 0 380 240"
        fill="none"
        preserveAspectRatio="none"
      >
        <circle cx="330" cy="30" r="140" stroke="white" strokeWidth="1" />
        <circle cx="330" cy="30" r="95" stroke="white" strokeWidth="1" />
        <circle cx="40" cy="220" r="110" stroke="white" strokeWidth="1" />
      </svg>

      {/* Top row: EMV chip + Network emblem */}
      <div className="relative z-10 flex items-start justify-between gap-4">
        <svg
          width="40"
          height="30"
          viewBox="0 0 40 30"
          fill="none"
          aria-hidden="true"
          className="shrink-0 opacity-90"
        >
          <rect
            x="0.75"
            y="0.75"
            width="38.5"
            height="28.5"
            rx="4.5"
            fill="url(#chipGrad)"
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="1"
          />
          <path
            d="M14 1V29M26 1V29M1 10.5H14M26 10.5H39M1 19.5H14M26 19.5H39"
            stroke="rgba(15,23,42,0.32)"
            strokeWidth="1"
          />
          <defs>
            <linearGradient id="chipGrad" x1="0" y1="0" x2="40" y2="30" gradientUnits="userSpaceOnUse">
              <stop stopColor="#E6D5A9" />
              <stop offset="0.5" stopColor="#CBB47C" />
              <stop offset="1" stopColor="#A98F54" />
            </linearGradient>
          </defs>
        </svg>

        <div className="flex items-center gap-2">
          {network && <NetworkLogo network={network} />}
          <span className="font-title text-[13px] font-semibold tracking-tight text-white/95 whitespace-nowrap">
            {network ?? 'Unassigned'}
          </span>
        </div>
      </div>

      {/* Middle row: Formatted PAN */}
      <div className="relative z-10 my-auto pt-3">
        <p className="font-mono text-[17px] sm:text-[19px] leading-snug tracking-[0.12em] font-medium text-white tabular-nums break-all">
          {displayNumber}
        </p>
      </div>

      {/* Bottom row: Expiry, CVV, subtle verification line */}
      <div className="relative z-10 flex items-end justify-between gap-4 pt-2 border-t border-white/12">
        <div className="flex items-center gap-6">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-[10px] tracking-[0.06em] text-white/60">
              Expires
            </span>
            <span className="font-mono text-[13px] font-medium text-white tabular-nums">
              {displayExpiry}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-[10px] tracking-[0.06em] text-white/60">
              Security code
            </span>
            <span className="font-mono text-[13px] font-medium text-white tabular-nums">
              {displayCvv}
            </span>
          </div>
        </div>

        <span
          className={`font-label text-[11px] font-medium whitespace-nowrap ${
            verdict === 'valid'
              ? 'text-[#7DF0B0]'
              : verdict === 'failed'
                ? 'text-[#FF9DA4]'
                : 'text-white/65'
          }`}
        >
          {statusLine}
        </span>
      </div>
    </div>
  );
};
