import { useEffect, useState } from 'react';
import { BulkView, BulkViewMode } from './components/BulkView';
import { CheckView } from './components/CheckView';
import { GenerateView } from './components/GenerateView';
import { AppSection, Header } from './components/Header';
import { SettingsView } from './components/SettingsView';
import {
  BulkCardRow,
  DEFAULT_SETTINGS,
  GeneratedCard,
  INITIAL_BULK_TEXT,
  ValidationSettings,
} from './utils/cardValidator';

const SETTINGS_STORAGE_KEY = 'cardcheck_settings_v1';

function loadSavedSettings(): ValidationSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const [section, setSection] = useState<AppSection>('check');
  const [bulkMode, setBulkMode] = useState<BulkViewMode>('editor');

  const [cardNumber, setCardNumber] = useState<string>('4111 1111 1111 1111');
  const [expiry, setExpiry] = useState<string>('08/28');
  const [cvv, setCvv] = useState<string>('742');

  const [bulkText, setBulkText] = useState<string>(INITIAL_BULK_TEXT);
  const [evaluatedBulkText, setEvaluatedBulkText] = useState<string>(INITIAL_BULK_TEXT);

  const [settings, setSettings] = useState<ValidationSettings>(loadSavedSettings);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [settings]);

  const handleNavigate = (next: AppSection) => {
    setSection(next);
    if (next === 'bulk') {
      setBulkMode('editor');
    }
  };

  const handleToggleTheme = () => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleInspectBulkRow = (row: BulkCardRow) => {
    setCardNumber(row.formattedNumber === '—' ? row.rawNumber : row.formattedNumber);
    setExpiry(row.expiry === '—' ? '' : row.expiry);
    setCvv(row.cvv === '—' ? '' : row.cvv);
    setSection('check');
  };

  const handleInspectGenerated = (card: GeneratedCard) => {
    setCardNumber(card.formattedNumber);
    setExpiry(card.expiry === '—' ? '' : card.expiry);
    setCvv(card.cvv === '—' ? '' : card.cvv);
    setSection('check');
  };

  const handleSendToBulk = (linesText: string) => {
    setBulkText(linesText);
    setEvaluatedBulkText(linesText);
    setBulkMode('results');
    setSection('bulk');
  };

  const handleResetAll = () => {
    setCardNumber('4111 1111 1111 1111');
    setExpiry('08/28');
    setCvv('742');
    setBulkText(INITIAL_BULK_TEXT);
    setEvaluatedBulkText(INITIAL_BULK_TEXT);
    setBulkMode('editor');
  };

  const isBulkFullResults = section === 'bulk' && bulkMode === 'results';

  return (
    <div
      className={
        isBulkFullResults
          ? 'h-screen flex flex-col bg-ground cc-canvas-bg overflow-hidden text-text font-body'
          : 'min-h-screen flex flex-col bg-ground cc-canvas-bg text-text font-body'
      }
    >
      <Header
        activeSection={section}
        onNavigate={handleNavigate}
        theme={settings.theme}
        onToggleTheme={handleToggleTheme}
        fullWidth={section === 'bulk'}
        sticky={isBulkFullResults}
      />

      {section === 'check' && (
        <CheckView
          cardNumber={cardNumber}
          expiry={expiry}
          cvv={cvv}
          onCardNumberChange={setCardNumber}
          onExpiryChange={setExpiry}
          onCvvChange={setCvv}
          onClear={() => {
            setCardNumber('');
            setExpiry('');
            setCvv('');
          }}
          onSelectMode={handleNavigate}
          settings={settings}
        />
      )}

      {section === 'bulk' && (
        <BulkView
          bulkText={bulkText}
          evaluatedText={evaluatedBulkText}
          bulkMode={bulkMode}
          onBulkTextChange={setBulkText}
          onCheckList={(textOverride) => {
            setEvaluatedBulkText(textOverride !== undefined ? textOverride : bulkText);
          }}
          onBulkModeChange={setBulkMode}
          onSelectMode={handleNavigate}
          onInspectCard={handleInspectBulkRow}
          settings={settings}
        />
      )}

      {section === 'generate' && (
        <GenerateView
          onSelectMode={handleNavigate}
          onInspectGenerated={handleInspectGenerated}
          onSendToBulk={handleSendToBulk}
          settings={settings}
        />
      )}

      {section === 'settings' && (
        <SettingsView
          settings={settings}
          onUpdateSettings={setSettings}
          onResetAll={handleResetAll}
        />
      )}

      <footer className="shrink-0 border-t border-border bg-panel/70">
        <div
          className={`${
            section === 'bulk' ? 'w-full px-4 sm:px-12' : 'max-w-5xl mx-auto px-4 sm:px-6'
          } py-4 flex items-center justify-center`}
        >
          <p className="font-label text-label-md text-muted">
            Powered by <span className="font-semibold text-text">ST3R</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
