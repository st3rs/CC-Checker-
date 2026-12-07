import React from 'react';
import { Moon, RotateCcw, Sun } from 'lucide-react';
import { DEFAULT_SETTINGS, ValidationSettings } from '../utils/cardValidator';

interface SettingsViewProps {
  settings: ValidationSettings;
  onUpdateSettings: (next: ValidationSettings) => void;
  onResetAll: () => void;
}

interface ToggleRowProps {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ title, description, checked, onChange }) => {
  const labelId = `toggle-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return (
    <div className="flex items-center justify-between gap-lg px-lg py-4">
      <div className="flex flex-col gap-0.5">
        <span id={labelId} className="font-body text-body-strong text-text">
          {title}
        </span>
        <span className="font-body text-body-md text-muted">{description}</span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 ${
          checked ? 'bg-accent border-accent' : 'bg-elevated border-border-strong'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform duration-state-change ease-state-change ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
};

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onResetAll,
}) => {
  const updateField = <K extends keyof ValidationSettings>(
    key: K,
    value: ValidationSettings[K]
  ) => {
    onUpdateSettings({ ...settings, [key]: value });
  };

  return (
    <main className="flex-1 px-lg sm:px-xl py-xl sm:py-2xl">
      <div className="max-w-3xl mx-auto flex flex-col gap-xl">
        <div className="flex flex-col gap-1">
          <h1 className="font-title text-title-lg text-text text-balance">Settings</h1>
          <p className="font-body text-body-md text-muted">
            Configure local validation rules, formatting behavior, and appearance. Preferences are saved locally in your browser.
          </p>
        </div>

        <section
          aria-label="Validation rules"
          className="rounded-lg bg-panel border border-border cc-surface divide-y divide-border overflow-hidden"
        >
          <div className="px-lg py-3 bg-elevated">
            <span className="font-title text-title-sm text-text">Validation rules</span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-md px-lg py-4">
            <div className="flex flex-col gap-0.5">
              <span className="font-body text-body-strong text-text">Reference date (MM/YY)</span>
              <span className="font-body text-body-md text-muted">
                Month and year used to evaluate card expiry dates
              </span>
            </div>
            <input
              type="text"
              inputMode="numeric"
              value={settings.referenceMonthYear}
              onChange={(e) => updateField('referenceMonthYear', e.target.value.slice(0, 5))}
              placeholder="12/26"
              className="w-24 min-h-10 px-md py-xs rounded bg-ground border border-border text-text font-mono text-mono-md tabular-nums text-center focus:bg-panel focus:border-accent focus:outline focus:outline-2 focus:outline-accent/30 focus:ring-0"
            />
          </div>

          <ToggleRow
            title="Enforce expiry date"
            description="Flag cards whose MM/YY date is earlier than the reference month"
            checked={settings.enforceExpiryDate}
            onChange={(val) => updateField('enforceExpiryDate', val)}
          />

          <ToggleRow
            title="Enforce Luhn checksum"
            description="Require mod-10 checksum remainder to equal 0"
            checked={settings.enforceLuhn}
            onChange={(val) => updateField('enforceLuhn', val)}
          />

          <ToggleRow
            title="Enforce network length rules"
            description="Verify digit count matches Visa, Mastercard, Amex, JCB, UnionPay, or Discover specs"
            checked={settings.enforceNetworkLength}
            onChange={(val) => updateField('enforceNetworkLength', val)}
          />

          <ToggleRow
            title="Enforce CVV digit count"
            description="Require 4 digits for American Express and 3 digits for all other networks"
            checked={settings.enforceCvvLength}
            onChange={(val) => updateField('enforceCvvLength', val)}
          />
        </section>

        <section
          aria-label="Formatting and display"
          className="rounded-lg bg-panel border border-border cc-surface divide-y divide-border overflow-hidden"
        >
          <div className="px-lg py-3 bg-elevated">
            <span className="font-title text-title-sm text-text">Formatting &amp; display</span>
          </div>

          <ToggleRow
            title="Auto-format card spacing"
            description="Insert 4-4-4-4 or 4-6-5 group spacing automatically while typing"
            checked={settings.autoFormatInput}
            onChange={(val) => updateField('autoFormatInput', val)}
          />

          <ToggleRow
            title="Mask middle digits"
            description="Display bullets for middle digits in formatted output and bulk tables"
            checked={settings.maskMiddleDigits}
            onChange={(val) => updateField('maskMiddleDigits', val)}
          />

          <div className="flex flex-wrap items-center justify-between gap-md px-lg py-4">
            <div className="flex flex-col gap-0.5">
              <span className="font-body text-body-strong text-text">Appearance</span>
              <span className="font-body text-body-md text-muted">
                Choose light or dark surface palette
              </span>
            </div>

            <div
              role="group"
              aria-label="Color theme"
              className="inline-flex items-center gap-1 p-1 rounded bg-elevated border border-border"
            >
              <button
                type="button"
                aria-pressed={settings.theme === 'light'}
                onClick={() => updateField('theme', 'light')}
                className={`inline-flex items-center gap-1.5 min-h-9 px-3 rounded-sm font-body text-body-strong whitespace-nowrap transition-all duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 ${
                  settings.theme === 'light'
                    ? 'bg-panel border border-border text-text shadow-xs'
                    : 'text-muted hover:text-text border border-transparent'
                }`}
              >
                <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Light</span>
              </button>
              <button
                type="button"
                aria-pressed={settings.theme === 'dark'}
                onClick={() => updateField('theme', 'dark')}
                className={`inline-flex items-center gap-1.5 min-h-9 px-3 rounded-sm font-body text-body-strong whitespace-nowrap transition-all duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 ${
                  settings.theme === 'dark'
                    ? 'bg-panel border border-border text-text shadow-xs'
                    : 'text-muted hover:text-text border border-transparent'
                }`}
              >
                <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Dark</span>
              </button>
            </div>
          </div>
        </section>

        <div className="rounded-lg bg-panel border border-border cc-surface px-lg py-4 flex flex-wrap items-center justify-between gap-md">
          <div className="flex flex-col gap-0.5">
            <span className="font-body text-body-strong text-text">Reset local state</span>
            <span className="font-body text-body-md text-muted">
              Restore default validation settings and initial sample cards
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              onUpdateSettings(DEFAULT_SETTINGS);
              onResetAll();
            }}
            className="inline-flex items-center gap-1.5 min-h-10 px-4 rounded bg-elevated border border-border text-text font-body text-body-strong whitespace-nowrap transition-colors duration-state-change ease-state-change hover:border-border-strong hover:bg-panel focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
          >
            <RotateCcw className="w-3.5 h-3.5 text-muted shrink-0" aria-hidden="true" />
            <span>Reset defaults</span>
          </button>
        </div>
      </div>
    </main>
  );
};
