import React from 'react';

export type AppSection = 'check' | 'bulk' | 'generate' | 'settings';

interface HeaderProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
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
  fullWidth = false,
  sticky = false,
}) => {
  return (
    <header
      className={`bg-panel border-b border-border shrink-0 ${
        sticky ? 'sticky top-0 z-20' : ''
      }`}
    >
      <div
        className={`${
          fullWidth ? 'w-full px-lg sm:px-3xl' : 'max-w-7xl mx-auto px-lg sm:px-xl'
        } h-14 sm:h-16 flex items-center justify-between gap-sm sm:gap-lg`}
      >
        <div className="flex items-center gap-md shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('check')}
            className="font-title text-title-sm text-text whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 rounded"
          >
            CardCheck
          </button>
          <span className="hidden sm:inline-flex px-sm py-xs rounded bg-elevated border border-border font-label text-label-md text-muted whitespace-nowrap shrink-0">
            Local only
          </span>
        </div>

        <nav aria-label="Primary navigation" className="flex items-center gap-xs min-w-0">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex items-center min-h-11 px-xs sm:px-md rounded font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 ${
                  isActive
                    ? 'bg-elevated border border-border text-text'
                    : 'text-muted hover:text-text border border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
