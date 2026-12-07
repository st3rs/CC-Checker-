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
      className="inline-grid grid-cols-3 gap-1 p-1 rounded bg-elevated border border-border w-full sm:w-auto sm:min-w-[300px]"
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
            className={`inline-flex items-center justify-center min-h-10 px-4 rounded-sm font-body text-body-strong whitespace-nowrap shrink-0 transition-all duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 ${
              isSelected
                ? 'bg-panel text-text shadow-xs border border-border'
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
