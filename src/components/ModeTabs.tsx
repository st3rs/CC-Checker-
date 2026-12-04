import React from 'react';
import { AppSection } from './Header';

interface ModeTabsProps {
  activeMode: 'check' | 'bulk' | 'generate';
  onSelectMode: (mode: AppSection) => void;
}

const MODES: { id: 'check' | 'bulk' | 'generate'; label: string }[] = [
  { id: 'check', label: 'Single' },
  { id: 'bulk', label: 'Bulk' },
  { id: 'generate', label: 'Generate' },
];

export const ModeTabs: React.FC<ModeTabsProps> = ({ activeMode, onSelectMode }) => {
  return (
    <div
      role="tablist"
      aria-label="Validation mode"
      className="grid grid-cols-3 gap-xs p-xs rounded bg-panel border border-border"
    >
      {MODES.map((mode) => {
        const isSelected = activeMode === mode.id;
        return (
          <button
            key={mode.id}
            role="tab"
            type="button"
            aria-selected={isSelected}
            onClick={() => onSelectMode(mode.id)}
            className={`inline-flex items-center justify-center min-h-11 px-sm sm:px-md rounded font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 ${
              isSelected
                ? 'bg-elevated border border-border text-text'
                : 'text-muted hover:text-text border border-transparent'
            }`}
          >
            {mode.label}
          </button>
        );
      })}
    </div>
  );
};
