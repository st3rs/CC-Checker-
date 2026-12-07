import React from 'react';
import { Moon, Sun } from 'lucide-react';

export type AppSection = 'check' | 'bulk' | 'generate' | 'settings';

interface HeaderProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  fullWidth?: boolean;
  sticky?: boolean;
}

const NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'check', label: 'Check' },
  { id: 'bulk', label: 'Bulk' },
  { id: 'generate', label: 'Generate' },
  { id: 'settings', label: 'Settings' },
];

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  onNavigate,
  theme,
  onToggleTheme,
  fullWidth = false,
  sticky = false,
}) => {
  return (
    <header
      className={`bg-panel/90 backdrop-blur-md border-b border-border shrink-0 ${
        sticky ? 'sticky top-0 z-20' : ''
      }`}
    >
      <div
        className={`${
          fullWidth ? 'w-full px-lg sm:px-3xl' : 'max-w-5xl mx-auto px-lg sm:px-xl'
        } h-15 sm:h-16 flex items-center justify-between gap-4 sm:gap-8`}
      >
        <button
          type="button"
          onClick={() => onNavigate('check')}
          className="inline-flex items-center gap-2.5 font-title text-[15px] font-semibold tracking-tight text-text whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 rounded"
        >
          <svg
            width="22"
            height="16"
            viewBox="0 0 22 16"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect
              x="0.75"
              y="0.75"
              width="20.5"
              height="14.5"
              rx="2.75"
              className="fill-accent-container stroke-accent"
              strokeWidth="1.5"
            />
            <rect x="3.5" y="4.5" width="5" height="3.2" rx="0.75" className="fill-accent" />
            <line
              x1="3.5"
              y1="11.25"
              x2="10.5"
              y2="11.25"
              className="stroke-accent"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <line
              x1="13.5"
              y1="11.25"
              x2="18.5"
              y2="11.25"
              className="stroke-accent/55"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <span>CardCheck</span>
        </button>

        <nav aria-label="Primary navigation" className="flex items-center gap-1 sm:gap-6 min-w-0">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative inline-flex items-center min-h-11 px-2 sm:px-1 font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 rounded ${
                  isActive ? 'text-text' : 'text-muted hover:text-text'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-1 -bottom-[9px] sm:-bottom-[11px] h-[2px] bg-accent rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex items-center gap-2 min-h-10 px-3 rounded border border-border bg-panel hover:bg-elevated hover:border-border-strong text-text font-body text-label-md whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 text-muted shrink-0" aria-hidden="true" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-muted shrink-0" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
