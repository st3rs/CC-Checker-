import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Copy, Download } from 'lucide-react';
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

function verdictPillClass(verdict: BulkCardRow['verdict']): string {
  if (verdict === 'valid') return 'bg-pass-container text-pass';
  if (verdict === 'failed') return 'bg-fail-container text-fail';
  return 'bg-elevated border border-border text-muted';
}

function verdictLabel(verdict: BulkCardRow['verdict']): string {
  return verdict.charAt(0).toUpperCase() + verdict.slice(1);
}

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
      <main className="flex-1 min-h-0 w-full px-lg sm:px-3xl py-lg sm:py-xl flex flex-col gap-md">
        <div className="shrink-0 flex flex-col lg:flex-row lg:items-center justify-between gap-md">
          <div className="flex flex-wrap items-center gap-sm">
            <div
              role="group"
              aria-label="Filter results"
              className="inline-flex flex-wrap items-center gap-xs p-xs rounded bg-panel border border-border"
            >
              <button
                type="button"
                aria-pressed={filter === 'all'}
                onClick={() => setFilter('all')}
                className={`min-h-11 px-sm sm:px-md rounded font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 ${
                  filter === 'all'
                    ? 'bg-elevated border border-border text-text'
                    : 'text-muted hover:text-text border border-transparent'
                }`}
              >
                All ({counts.total})
              </button>
              <button
                type="button"
                aria-pressed={filter === 'valid'}
                onClick={() => setFilter('valid')}
                className={`min-h-11 px-sm sm:px-md rounded font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 ${
                  filter === 'valid'
                    ? 'bg-elevated border border-border text-text'
                    : 'text-muted hover:text-text border border-transparent'
                }`}
              >
                Valid only ({counts.valid})
              </button>
              <button
                type="button"
                aria-pressed={filter === 'failed'}
                onClick={() => setFilter('failed')}
                className={`min-h-11 px-sm sm:px-md rounded font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 ${
                  filter === 'failed'
                    ? 'bg-elevated border border-border text-text'
                    : 'text-muted hover:text-text border border-transparent'
                }`}
              >
                Failed only ({counts.failed})
              </button>
            </div>

            <button
              type="button"
              onClick={() => onBulkModeChange('editor')}
              className="min-h-11 px-md rounded bg-elevated border border-border text-text font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              Edit list
            </button>

            <div ref={exportMenuRef} className="relative inline-flex items-stretch">
              <button
                type="button"
                onClick={() => handleDownloadCsv('current')}
                disabled={filteredRows.length === 0}
                className="inline-flex items-center gap-sm min-h-11 px-md rounded-l bg-accent text-on-accent font-body text-body-strong whitespace-nowrap shrink-0 transition-opacity duration-state-change ease-state-change hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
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
                className="inline-flex items-center justify-center min-h-11 px-sm rounded-r bg-accent text-on-accent border-l border-on-accent/25 transition-opacity duration-state-change ease-state-change hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
              >
                <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              {exportMenuOpen && (
                <div
                  role="dialog"
                  aria-label="CSV export options"
                  className="absolute left-0 sm:left-auto sm:right-0 top-full mt-xs w-72 rounded bg-panel border border-border p-lg shadow-sm z-30 flex flex-col gap-md"
                >
                  <div className="flex flex-col gap-xs">
                    <span className="font-title text-title-sm text-text">Export formatted CSV</span>
                    <span className="font-body text-body-md text-muted">
                      UTF-8 RFC 4180 file ready for Excel or Sheets.
                    </span>
                  </div>

                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-label-md text-muted">Rows to include</span>
                    <select
                      value={exportScope}
                      onChange={(e) => setExportScope(e.target.value as ExportScope)}
                      className="w-full min-h-10 px-md py-xs rounded bg-ground border border-border text-text font-body text-body-md focus:border-accent focus:outline focus:outline-2 focus:outline-accent focus:outline-offset-2 focus:ring-0"
                    >
                      <option value="current">
                        Current filter ({filteredRows.length})
                      </option>
                      <option value="all">All evaluated ({counts.total})</option>
                      <option value="valid">Valid only ({counts.valid})</option>
                      <option value="failed">Failed only ({counts.failed})</option>
                    </select>
                  </label>

                  <div className="flex flex-col gap-sm pt-xs border-t border-border">
                    <label className="inline-flex items-center gap-sm cursor-pointer select-none">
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
                    <label className="inline-flex items-center gap-sm cursor-pointer select-none">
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

                  <div className="flex items-center gap-sm pt-xs border-t border-border">
                    <button
                      type="button"
                      onClick={() => handleDownloadCsv()}
                      disabled={selectedExport.list.length === 0}
                      className="flex-1 inline-flex items-center justify-center gap-xs min-h-10 px-md rounded bg-accent text-on-accent font-body text-body-strong whitespace-nowrap transition-opacity duration-state-change hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                    >
                      <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Download ({selectedExport.list.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyCsv}
                      disabled={selectedExport.list.length === 0}
                      className="inline-flex items-center justify-center gap-xs min-h-10 px-md rounded bg-elevated border border-border text-text font-body text-body-strong whitespace-nowrap transition-colors duration-state-change hover:border-accent disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                    >
                      {copiedCsv ? (
                        <Check className="w-3.5 h-3.5 shrink-0 text-pass" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>{copiedCsv ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-md sm:gap-lg font-mono text-mono-md tabular-nums">
            <span className="text-pass">{counts.valid} valid</span>
            <span className="text-muted">{counts.incomplete} incomplete</span>
            <span className="text-fail">{counts.failed} failed</span>
            <span className="text-muted">{counts.total} total</span>
          </div>
        </div>

        <div className="flex-1 min-h-0 w-full overflow-auto rounded border border-border bg-panel">
          <table className="w-full border-collapse text-left">
            <thead className="bg-elevated border-b border-border sticky top-0 z-10">
              <tr className="h-11">
                <th scope="col" className="px-lg py-0 h-11 align-middle font-label text-label-md text-muted">
                  #
                </th>
                <th scope="col" className="px-lg py-0 h-11 align-middle font-label text-label-md text-muted">
                  Number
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
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-lg py-xl text-center font-body text-body-md text-muted">
                    No cards match this filter.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => onInspectCard(row)}
                    className="h-11 hover:bg-elevated cursor-pointer transition-colors duration-state-change ease-state-change"
                    title="Click to inspect full structural detail"
                  >
                    <td className="px-lg py-0 h-11 align-middle font-mono text-mono-md text-muted tabular-nums">
                      {row.indexLabel}
                    </td>
                    <td className="px-lg py-0 h-11 align-middle font-mono text-mono-md text-text tabular-nums whitespace-nowrap">
                      {row.displayNumber}
                    </td>
                    <td className="px-lg py-0 h-11 align-middle font-body text-body-md text-text whitespace-nowrap">
                      <span className="inline-flex items-center gap-xs">
                        {row.network !== 'Unknown' && <NetworkLogo network={row.network} />}
                        <span>{row.network}</span>
                      </span>
                    </td>
                    <td
                      className={`px-lg py-0 h-11 align-middle font-mono text-mono-md tabular-nums ${
                        row.expiry === '—'
                          ? 'text-muted'
                          : row.expiryInvalid
                            ? 'text-fail'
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
                            ? 'text-fail'
                            : 'text-text'
                      }`}
                    >
                      {row.cvv}
                    </td>
                    <td className="px-lg py-0 h-11 align-middle text-right">
                      <span
                        className={`inline-flex items-center px-sm py-xs rounded-full font-label text-label-md ${verdictPillClass(
                          row.verdict
                        )}`}
                      >
                        {verdictLabel(row.verdict)}
                      </span>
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
    <main className="flex-1 w-full px-lg sm:px-3xl py-lg sm:py-xl flex flex-col gap-lg">
      <div className="w-full" style={{ maxWidth: '640px' }}>
        <ModeTabs activeMode="bulk" onSelectMode={onSelectMode} />
      </div>

      <section className="rounded bg-panel border border-border p-lg flex flex-col gap-md">
        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-muted">
            Paste card list (number|expiry|cvv, one per line)
          </span>
          <textarea
            rows={12}
            value={bulkText}
            onChange={(e) => onBulkTextChange(e.target.value)}
            placeholder={`4111 1111 1111 1111|08/28|742\n5500 0055 5555 5559|11/27|319\n3782 822463 10005|05/29|8431`}
            className="w-full p-md rounded bg-ground border border-border text-text placeholder-muted font-mono text-mono-md tabular-nums focus:border-accent focus:outline focus:outline-2 focus:outline-accent focus:outline-offset-2 focus:ring-0"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-md">
          <div className="flex flex-wrap items-center gap-md">
            <button
              type="button"
              onClick={() => onCheckList()}
              className="inline-flex items-center justify-center min-h-11 px-lg rounded bg-accent text-on-accent font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              Check list
            </button>
            <button
              type="button"
              onClick={handleCopyValid}
              disabled={counts.valid === 0}
              className="inline-flex items-center justify-center min-h-11 px-lg rounded bg-elevated border border-border text-text font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:border-accent disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              {copiedValid ? `Copied (${counts.valid})` : 'Copy valid'}
            </button>
            <button
              type="button"
              onClick={() => handleDownloadCsv('all')}
              disabled={rows.length === 0}
              className="inline-flex items-center justify-center gap-xs min-h-11 px-lg rounded bg-elevated border border-border text-text font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:border-accent disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              {exportFeedback ? (
                <Check className="w-4 h-4 shrink-0 text-pass" aria-hidden="true" />
              ) : (
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{exportFeedback ?? 'Export CSV'}</span>
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center justify-center min-h-11 px-lg rounded bg-elevated border border-border text-text font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              Clear
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-sm">
            <button
              type="button"
              onClick={handleLoad40Sample}
              className="inline-flex items-center justify-center min-h-11 px-md rounded bg-elevated border border-border text-muted hover:text-text hover:border-accent font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              Load 40-card sample
            </button>
            {rows.length > 0 && (
              <button
                type="button"
                onClick={() => onBulkModeChange('results')}
                className="inline-flex items-center justify-center min-h-11 px-md rounded bg-elevated border border-border text-text hover:border-accent font-body text-body-strong whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
              >
                Full results view
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-sm sm:gap-md">
        <div className="rounded bg-panel border border-border px-lg py-md flex items-center justify-between gap-sm">
          <span className="font-label text-label-md text-muted">Valid</span>
          <span className="font-mono text-title-md text-pass tabular-nums">{counts.valid}</span>
        </div>
        <div className="rounded bg-panel border border-border px-lg py-md flex items-center justify-between gap-sm">
          <span className="font-label text-label-md text-muted">Incomplete</span>
          <span className="font-mono text-title-md text-muted tabular-nums">
            {counts.incomplete}
          </span>
        </div>
        <div className="rounded bg-panel border border-border px-lg py-md flex items-center justify-between gap-sm">
          <span className="font-label text-label-md text-muted">Failed</span>
          <span className="font-mono text-title-md text-fail tabular-nums">{counts.failed}</span>
        </div>
        <div className="rounded bg-panel border border-border px-lg py-md flex items-center justify-between gap-sm">
          <span className="font-label text-label-md text-muted">Total</span>
          <span className="font-mono text-title-md text-muted tabular-nums">{counts.total}</span>
        </div>
      </div>

      <div className="w-full overflow-x-auto rounded border border-border bg-panel">
        <table className="w-full border-collapse text-left">
          <thead className="bg-elevated border-b border-border">
            <tr>
              <th scope="col" className="px-lg py-md font-label text-label-md text-muted">
                #
              </th>
              <th scope="col" className="px-lg py-md font-label text-label-md text-muted">
                Number
              </th>
              <th scope="col" className="px-lg py-md font-label text-label-md text-muted">
                Network
              </th>
              <th scope="col" className="px-lg py-md font-label text-label-md text-muted">
                Expiry
              </th>
              <th scope="col" className="px-lg py-md font-label text-label-md text-muted">
                CVV
              </th>
              <th
                scope="col"
                className="px-lg py-md font-label text-label-md text-muted text-right"
              >
                Verdict
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-lg py-xl text-center font-body text-body-md text-muted">
                  Paste card lines above and click Check list to run local structural validation.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => onInspectCard(row)}
                  className="hover:bg-elevated cursor-pointer transition-colors duration-state-change ease-state-change"
                  title="Click to inspect full structural detail"
                >
                  <td className="px-lg py-md font-mono text-mono-md text-muted tabular-nums">
                    {row.indexLabel}
                  </td>
                  <td className="px-lg py-md font-mono text-mono-md text-text tabular-nums whitespace-nowrap">
                    {row.displayNumber}
                  </td>
                  <td className="px-lg py-md font-body text-body-md text-text whitespace-nowrap">
                    <span className="inline-flex items-center gap-xs">
                      {row.network !== 'Unknown' && <NetworkLogo network={row.network} />}
                      <span>{row.network}</span>
                    </span>
                  </td>
                  <td
                    className={`px-lg py-md font-mono text-mono-md tabular-nums ${
                      row.expiry === '—'
                        ? 'text-muted'
                        : row.expiryInvalid
                          ? 'text-fail'
                          : 'text-text'
                    }`}
                  >
                    {row.expiry}
                  </td>
                  <td
                    className={`px-lg py-md font-mono text-mono-md tabular-nums ${
                      row.cvv === '—'
                        ? 'text-muted'
                        : row.cvvInvalid
                          ? 'text-fail'
                          : 'text-text'
                    }`}
                  >
                    {row.cvv}
                  </td>
                  <td className="px-lg py-md text-right">
                    <span
                      className={`inline-flex items-center px-sm py-xs rounded-full font-label text-label-md ${verdictPillClass(
                        row.verdict
                      )}`}
                    >
                      {verdictLabel(row.verdict)}
                    </span>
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
