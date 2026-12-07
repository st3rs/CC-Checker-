import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  MinusCircle,
  RotateCcw,
  Table2,
  XCircle,
} from 'lucide-react';
import {
  BulkCardRow,
  parseBulkInput,
  SAMPLE_40_BULK_TEXT,
  ValidationSettings,
} from '../utils/cardValidator';
import {
  buildBulkResultsCsv,
  buildCsvFilename,
  triggerCsvDownload,
} from '../utils/csvExport';
import { AppSection } from './Header';
import { ModeTabs } from './ModeTabs';
import { NetworkLogo } from './NetworkLogo';

export type BulkViewMode = 'editor' | 'results';
type BulkFilter = 'all' | 'valid' | 'failed';
type ExportScope = 'current' | 'all' | 'valid' | 'failed';

interface BulkViewProps {
  bulkText: string;
  evaluatedText: string;
  bulkMode: BulkViewMode;
  onBulkTextChange: (text: string) => void;
  onCheckList: (textToEvaluate?: string) => void;
  onBulkModeChange: (mode: BulkViewMode) => void;
  onSelectMode: (mode: AppSection) => void;
  onInspectCard: (row: BulkCardRow) => void;
  settings: ValidationSettings;
}

const VerdictCell: React.FC<{ verdict: BulkCardRow['verdict'] }> = ({ verdict }) => {
  if (verdict === 'valid') {
    return (
      <span className="inline-flex items-center justify-end gap-1.5 font-body text-body-strong text-pass whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Valid</span>
      </span>
    );
  }
  if (verdict === 'failed') {
    return (
      <span className="inline-flex items-center justify-end gap-1.5 font-body text-body-strong text-fail whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Failed</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-end gap-1.5 font-body text-body-strong text-muted whitespace-nowrap">
      <MinusCircle className="w-3.5 h-3.5 shrink-0 opacity-70" aria-hidden="true" />
      <span>Incomplete</span>
    </span>
  );
};

export const BulkView: React.FC<BulkViewProps> = ({
  bulkText,
  evaluatedText,
  bulkMode,
  onBulkTextChange,
  onCheckList,
  onBulkModeChange,
  onSelectMode,
  onInspectCard,
  settings,
}) => {
  const [filter, setFilter] = useState<BulkFilter>('all');
  const [copiedValid, setCopiedValid] = useState(false);

  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [exportScope, setExportScope] = useState<ExportScope>('current');
  const [includeDetails, setIncludeDetails] = useState(true);
  const [maskExportNumbers, setMaskExportNumbers] = useState(settings.maskMiddleDigits);
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);
  const [copiedCsv, setCopiedCsv] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMaskExportNumbers(settings.maskMiddleDigits);
  }, [settings.maskMiddleDigits]);

  useEffect(() => {
    if (!exportMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setExportMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExportMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [exportMenuOpen]);

  const rows = useMemo(
    () => parseBulkInput(evaluatedText, settings),
    [evaluatedText, settings]
  );

  const counts = useMemo(() => {
    let valid = 0;
    let incomplete = 0;
    let failed = 0;
    for (const r of rows) {
      if (r.verdict === 'valid') valid++;
      else if (r.verdict === 'incomplete') incomplete++;
      else failed++;
    }
    return { valid, incomplete, failed, total: rows.length };
  }, [rows]);

  const filteredRows = useMemo(() => {
    if (filter === 'all') return rows;
    return rows.filter((r) => r.verdict === filter);
  }, [rows, filter]);

  const resolveExportRows = (scope: ExportScope): { list: BulkCardRow[]; label: string } => {
    if (scope === 'current') {
      return { list: filteredRows, label: filter };
    }
    if (scope === 'all') {
      return { list: rows, label: 'all' };
    }
    return {
      list: rows.filter((r) => r.verdict === scope),
      label: scope,
    };
  };

  const selectedExport = resolveExportRows(exportScope);

  const handleCopyValid = () => {
    const validLines = rows
      .filter((r) => r.verdict === 'valid')
      .map((r) => `${r.formattedNumber}|${r.expiry}|${r.cvv}`)
      .join('\n');
    if (!validLines) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(validLines).catch(() => {});
    }
    setCopiedValid(true);
    window.setTimeout(() => setCopiedValid(false), 1400);
  };

  const handleClear = () => {
    onBulkTextChange('');
    onCheckList('');
    setFilter('all');
  };

  const handleLoad40Sample = () => {
    onBulkTextChange(SAMPLE_40_BULK_TEXT);
    onCheckList(SAMPLE_40_BULK_TEXT);
    setFilter('all');
    onBulkModeChange('results');
  };

  const handleDownloadCsv = (scopeOverride?: ExportScope) => {
    const { list, label } = resolveExportRows(scopeOverride ?? exportScope);
    if (list.length === 0) return;
    const csvContent = buildBulkResultsCsv(list, {
      includeDetails,
      maskNumbers: maskExportNumbers,
    });
    triggerCsvDownload(csvContent, buildCsvFilename(label));
    setExportFeedback(`Exported (${list.length})`);
    setExportMenuOpen(false);
    window.setTimeout(() => setExportFeedback(null), 1800);
  };

  const handleCopyCsv = () => {
    if (selectedExport.list.length === 0) return;
    const csvContent = buildBulkResultsCsv(selectedExport.list, {
      includeDetails,
      maskNumbers: maskExportNumbers,
    }).replace(/^\uFEFF/, '');
    if (navigator.clipboard) {
      navigator.clipboard.writeText(csvContent).catch(() => {});
    }
    setCopiedCsv(true);
    window.setTimeout(() => setCopiedCsv(false), 1400);
  };

  if (bulkMode === 'results') {
    return (
      <main className="flex-1 min-h-0 w-full px-lg sm:px-3xl py-lg sm:py-xl flex flex-col gap-lg">
        <div className="shrink-0 flex flex-col xl:flex-row xl:items-center justify-between gap-md">
          <div className="flex flex-wrap items-center gap-sm">
            <button
              type="button"
              onClick={() => onBulkModeChange('editor')}
              className="inline-flex items-center gap-1.5 min-h-11 px-md rounded bg-panel border border-border text-text font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:border-border-strong hover:bg-elevated focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              <ArrowLeft className="w-4 h-4 text-muted shrink-0" aria-hidden="true" />
              <span>Edit list</span>
            </button>

            <div
              role="group"
              aria-label="Filter results"
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded bg-elevated border border-border"
            >
              <button
                type="button"
                aria-pressed={filter === 'all'}
                onClick={() => setFilter('all')}
                className={`min-h-9 px-3 rounded-sm font-body text-body-strong whitespace-nowrap shrink-0 transition-all duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 ${
                  filter === 'all'
                    ? 'bg-panel border border-border text-text shadow-xs'
                    : 'text-muted hover:text-text border border-transparent'
                }`}
              >
                All ({counts.total})
              </button>
              <button
                type="button"
                aria-pressed={filter === 'valid'}
                onClick={() => setFilter('valid')}
                className={`min-h-9 px-3 rounded-sm font-body text-body-strong whitespace-nowrap shrink-0 transition-all duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 ${
                  filter === 'valid'
                    ? 'bg-panel border border-border text-text shadow-xs'
                    : 'text-muted hover:text-text border border-transparent'
                }`}
              >
                Valid only ({counts.valid})
              </button>
              <button
                type="button"
                aria-pressed={filter === 'failed'}
                onClick={() => setFilter('failed')}
                className={`min-h-9 px-3 rounded-sm font-body text-body-strong whitespace-nowrap shrink-0 transition-all duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 ${
                  filter === 'failed'
                    ? 'bg-panel border border-border text-text shadow-xs'
                    : 'text-muted hover:text-text border border-transparent'
                }`}
              >
                Failed only ({counts.failed})
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between xl:justify-end gap-lg">
            <div className="flex flex-wrap items-center gap-md font-mono text-mono-md tabular-nums">
              <span className="text-pass">{counts.valid} valid</span>
              <span className="text-border-strong" aria-hidden="true">·</span>
              <span className="text-muted">{counts.incomplete} incomplete</span>
              <span className="text-border-strong" aria-hidden="true">·</span>
              <span className="text-fail">{counts.failed} failed</span>
              <span className="text-border-strong" aria-hidden="true">·</span>
              <span className="text-text font-medium">{counts.total} total</span>
            </div>

            <div ref={exportMenuRef} className="relative inline-flex items-stretch">
              <button
                type="button"
                onClick={() => handleDownloadCsv('current')}
                disabled={filteredRows.length === 0}
                className="inline-flex items-center gap-2 min-h-11 px-4 rounded-l bg-accent hover:bg-accent-hover text-on-accent font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
              >
                {exportFeedback ? (
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{exportFeedback ?? 'Export CSV'}</span>
              </button>
              <button
                type="button"
                aria-label="CSV export options"
                aria-haspopup="dialog"
                aria-expanded={exportMenuOpen}
                disabled={rows.length === 0}
                onClick={() => setExportMenuOpen((prev) => !prev)}
                className="inline-flex items-center justify-center min-h-11 px-2.5 rounded-r bg-accent hover:bg-accent-hover text-on-accent border-l border-on-accent/25 transition-colors duration-state-change ease-state-change disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
              >
                <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              {exportMenuOpen && (
                <div
                  role="dialog"
                  aria-label="CSV export options"
                  className="absolute right-0 top-full mt-2 w-72 rounded-lg bg-panel border border-border p-lg cc-surface z-30 flex flex-col gap-md"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="font-title text-title-sm text-text">Export formatted CSV</span>
                    <span className="font-body text-label-md text-muted">
                      UTF-8 RFC 4180 file ready for Excel or Sheets.
                    </span>
                  </div>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-muted">Rows to include</span>
                    <select
                      value={exportScope}
                      onChange={(e) => setExportScope(e.target.value as ExportScope)}
                      className="w-full min-h-10 px-md py-xs rounded bg-ground border border-border text-text font-body text-body-md focus:border-accent focus:outline focus:outline-2 focus:outline-accent/30 focus:ring-0"
                    >
                      <option value="current">Current filter ({filteredRows.length})</option>
                      <option value="all">All evaluated ({counts.total})</option>
                      <option value="valid">Valid only ({counts.valid})</option>
                      <option value="failed">Failed only ({counts.failed})</option>
                    </select>
                  </label>

                  <div className="flex flex-col gap-2.5 pt-2 border-t border-border">
                    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={includeDetails}
                        onChange={(e) => setIncludeDetails(e.target.checked)}
                        className="h-4 w-4 rounded border-border text-accent focus:ring-accent"
                      />
                      <span className="font-body text-body-md text-text">
                        Include Luhn, digits, and details
                      </span>
                    </label>
                    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={maskExportNumbers}
                        onChange={(e) => setMaskExportNumbers(e.target.checked)}
                        className="h-4 w-4 rounded border-border text-accent focus:ring-accent"
                      />
                      <span className="font-body text-body-md text-text">
                        Mask middle card digits
                      </span>
                    </label>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-border">
                    <button
                      type="button"
                      onClick={() => handleDownloadCsv()}
                      disabled={selectedExport.list.length === 0}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-10 px-3 rounded bg-accent hover:bg-accent-hover text-on-accent font-body text-body-strong whitespace-nowrap transition-colors duration-state-change disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                    >
                      <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Download ({selectedExport.list.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyCsv}
                      disabled={selectedExport.list.length === 0}
                      className="inline-flex items-center justify-center gap-1.5 min-h-10 px-3 rounded bg-elevated border border-border text-text font-body text-body-strong whitespace-nowrap transition-colors duration-state-change hover:border-border-strong hover:bg-panel disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                    >
                      {copiedCsv ? (
                        <Check className="w-3.5 h-3.5 shrink-0 text-pass" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 shrink-0 text-muted" aria-hidden="true" />
                      )}
                      <span>{copiedCsv ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 min-h-0 w-full overflow-auto rounded-lg border border-border bg-panel cc-surface">
          <table className="w-full border-collapse text-left">
            <thead className="bg-elevated border-b border-border sticky top-0 z-10">
              <tr className="h-11">
                <th scope="col" className="px-lg py-0 h-11 align-middle font-label text-label-md text-muted w-14">
                  #
                </th>
                <th scope="col" className="px-lg py-0 h-11 align-middle font-label text-label-md text-muted">
                  Card number
                </th>
                <th scope="col" className="px-lg py-0 h-11 align-middle font-label text-label-md text-muted">
                  Network
                </th>
                <th scope="col" className="px-lg py-0 h-11 align-middle font-label text-label-md text-muted">
                  Expiry
                </th>
                <th scope="col" className="px-lg py-0 h-11 align-middle font-label text-label-md text-muted">
                  CVV
                </th>
                <th
                  scope="col"
                  className="px-lg py-0 h-11 align-middle font-label text-label-md text-muted text-right"
                >
                  Verdict
                </th>
                <th scope="col" className="px-md py-0 h-11 w-10" aria-label="Inspect" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-lg py-2xl text-center font-body text-body-md text-muted">
                    No cards match this filter.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => onInspectCard(row)}
                    className="group h-11 hover:bg-elevated/80 cursor-pointer transition-colors duration-state-change ease-state-change"
                    title="Inspect full structural detail"
                  >
                    <td className="px-lg py-0 h-11 align-middle font-mono text-mono-md text-muted tabular-nums">
                      {row.indexLabel}
                    </td>
                    <td className="px-lg py-0 h-11 align-middle font-mono text-mono-md text-text tabular-nums whitespace-nowrap">
                      {row.displayNumber}
                    </td>
                    <td className="px-lg py-0 h-11 align-middle font-body text-body-md text-text whitespace-nowrap">
                      <span className="inline-flex items-center gap-2">
                        {row.network !== 'Unknown' && <NetworkLogo network={row.network} />}
                        <span>{row.network}</span>
                      </span>
                    </td>
                    <td
                      className={`px-lg py-0 h-11 align-middle font-mono text-mono-md tabular-nums ${
                        row.expiry === '—'
                          ? 'text-muted'
                          : row.expiryInvalid
                            ? 'text-fail font-medium'
                            : 'text-text'
                      }`}
                    >
                      {row.expiry}
                    </td>
                    <td
                      className={`px-lg py-0 h-11 align-middle font-mono text-mono-md tabular-nums ${
                        row.cvv === '—'
                          ? 'text-muted'
                          : row.cvvInvalid
                            ? 'text-fail font-medium'
                            : 'text-text'
                      }`}
                    >
                      {row.cvv}
                    </td>
                    <td className="px-lg py-0 h-11 align-middle text-right">
                      <VerdictCell verdict={row.verdict} />
                    </td>
                    <td className="px-md py-0 h-11 align-middle text-right">
                      <ArrowUpRight
                        className="w-4 h-4 text-muted opacity-0 group-hover:opacity-100 transition-opacity duration-state-change inline-block"
                        aria-hidden="true"
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 w-full px-lg sm:px-3xl py-xl flex flex-col gap-xl max-w-[1440px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-md">
        <div className="flex flex-col gap-1">
          <h1 className="font-title text-title-lg text-text text-balance">Bulk list validator</h1>
          <p className="font-body text-body-md text-muted">
            Evaluate pipe, comma, or tab-delimited card sequences locally and export structured CSV reports.
          </p>
        </div>
        <ModeTabs activeMode="bulk" onSelectMode={onSelectMode} />
      </div>

      <section className="rounded-lg bg-panel border border-border cc-surface p-lg sm:p-xl flex flex-col gap-md">
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-muted">
            Paste card list (number|expiry|cvv, one per line)
          </span>
          <textarea
            rows={10}
            value={bulkText}
            onChange={(e) => onBulkTextChange(e.target.value)}
            placeholder={`4111 1111 1111 1111|08/28|742\n5500 0055 5555 5559|11/27|319\n3782 822463 10005|05/29|8431`}
            className="w-full p-md rounded bg-ground border border-border text-text placeholder-muted font-mono text-mono-md leading-relaxed tabular-nums transition-colors duration-state-change focus:bg-panel focus:border-accent focus:outline focus:outline-2 focus:outline-accent/30 focus:ring-0"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-md pt-1">
          <div className="flex flex-wrap items-center gap-sm">
            <button
              type="button"
              onClick={() => onCheckList()}
              className="inline-flex items-center justify-center min-h-11 px-5 rounded bg-accent hover:bg-accent-hover text-on-accent font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              Check list
            </button>
            <button
              type="button"
              onClick={handleCopyValid}
              disabled={counts.valid === 0}
              className="inline-flex items-center justify-center gap-1.5 min-h-11 px-4 rounded bg-elevated border border-border text-text font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:border-border-strong hover:bg-panel disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              {copiedValid ? (
                <Check className="w-3.5 h-3.5 text-pass shrink-0" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-muted shrink-0" aria-hidden="true" />
              )}
              <span>{copiedValid ? `Copied (${counts.valid})` : 'Copy valid'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadCsv('all')}
              disabled={rows.length === 0}
              className="inline-flex items-center justify-center gap-1.5 min-h-11 px-4 rounded bg-elevated border border-border text-text font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:border-border-strong hover:bg-panel disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              {exportFeedback ? (
                <Check className="w-3.5 h-3.5 text-pass shrink-0" aria-hidden="true" />
              ) : (
                <Download className="w-3.5 h-3.5 text-muted shrink-0" aria-hidden="true" />
              )}
              <span>{exportFeedback ?? 'Export CSV'}</span>
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center justify-center gap-1.5 min-h-11 px-4 rounded bg-elevated border border-border text-text font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:border-border-strong hover:bg-panel focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              <RotateCcw className="w-3.5 h-3.5 text-muted shrink-0" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-sm">
            <button
              type="button"
              onClick={handleLoad40Sample}
              className="inline-flex items-center justify-center min-h-11 px-4 rounded bg-panel border border-border text-muted hover:text-text hover:border-border-strong font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              Load 40-card sample
            </button>
            {rows.length > 0 && (
              <button
                type="button"
                onClick={() => onBulkModeChange('results')}
                className="inline-flex items-center justify-center gap-1.5 min-h-11 px-4 rounded bg-panel border border-border text-text hover:border-accent hover:text-accent font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
              >
                <Table2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Full results view</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Summary metrics strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-md">
        <div className="rounded-lg bg-panel border border-border cc-surface px-lg py-md flex flex-col gap-1">
          <span className="font-label text-label-md text-muted">Valid</span>
          <span className="font-mono text-[22px] leading-tight font-semibold text-pass tabular-nums">
            {counts.valid}
          </span>
        </div>
        <div className="rounded-lg bg-panel border border-border cc-surface px-lg py-md flex flex-col gap-1">
          <span className="font-label text-label-md text-muted">Incomplete</span>
          <span className="font-mono text-[22px] leading-tight font-semibold text-muted tabular-nums">
            {counts.incomplete}
          </span>
        </div>
        <div className="rounded-lg bg-panel border border-border cc-surface px-lg py-md flex flex-col gap-1">
          <span className="font-label text-label-md text-muted">Failed</span>
          <span className="font-mono text-[22px] leading-tight font-semibold text-fail tabular-nums">
            {counts.failed}
          </span>
        </div>
        <div className="rounded-lg bg-panel border border-border cc-surface px-lg py-md flex flex-col gap-1">
          <span className="font-label text-label-md text-muted">Total evaluated</span>
          <span className="font-mono text-[22px] leading-tight font-semibold text-text tabular-nums">
            {counts.total}
          </span>
        </div>
      </div>

      {/* Evaluated table */}
      <div className="w-full overflow-x-auto rounded-lg border border-border bg-panel cc-surface">
        <table className="w-full border-collapse text-left">
          <thead className="bg-elevated border-b border-border">
            <tr>
              <th scope="col" className="px-lg py-3 font-label text-label-md text-muted w-14">
                #
              </th>
              <th scope="col" className="px-lg py-3 font-label text-label-md text-muted">
                Card number
              </th>
              <th scope="col" className="px-lg py-3 font-label text-label-md text-muted">
                Network
              </th>
              <th scope="col" className="px-lg py-3 font-label text-label-md text-muted">
                Expiry
              </th>
              <th scope="col" className="px-lg py-3 font-label text-label-md text-muted">
                CVV
              </th>
              <th
                scope="col"
                className="px-lg py-3 font-label text-label-md text-muted text-right"
              >
                Verdict
              </th>
              <th scope="col" className="px-md py-3 w-10" aria-label="Inspect" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-lg py-2xl text-center font-body text-body-md text-muted">
                  Paste card lines above and click Check list to run local structural validation.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => onInspectCard(row)}
                  className="group hover:bg-elevated/80 cursor-pointer transition-colors duration-state-change ease-state-change"
                  title="Inspect full structural detail"
                >
                  <td className="px-lg py-3.5 font-mono text-mono-md text-muted tabular-nums">
                    {row.indexLabel}
                  </td>
                  <td className="px-lg py-3.5 font-mono text-mono-md text-text tabular-nums whitespace-nowrap">
                    {row.displayNumber}
                  </td>
                  <td className="px-lg py-3.5 font-body text-body-md text-text whitespace-nowrap">
                    <span className="inline-flex items-center gap-2">
                      {row.network !== 'Unknown' && <NetworkLogo network={row.network} />}
                      <span>{row.network}</span>
                    </span>
                  </td>
                  <td
                    className={`px-lg py-3.5 font-mono text-mono-md tabular-nums ${
                      row.expiry === '—'
                        ? 'text-muted'
                        : row.expiryInvalid
                          ? 'text-fail font-medium'
                          : 'text-text'
                    }`}
                  >
                    {row.expiry}
                  </td>
                  <td
                    className={`px-lg py-3.5 font-mono text-mono-md tabular-nums ${
                      row.cvv === '—'
                        ? 'text-muted'
                        : row.cvvInvalid
                          ? 'text-fail font-medium'
                          : 'text-text'
                    }`}
                  >
                    {row.cvv}
                  </td>
                  <td className="px-lg py-3.5 text-right">
                    <VerdictCell verdict={row.verdict} />
                  </td>
                  <td className="px-md py-3.5 text-right">
                    <ArrowUpRight
                      className="w-4 h-4 text-muted opacity-0 group-hover:opacity-100 transition-opacity duration-state-change inline-block"
                      aria-hidden="true"
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
};
