import { BulkCardRow, CheckStatus } from './cardValidator';

export interface CsvExportOptions {
  includeDetails: boolean;
  maskNumbers: boolean;
}

const FORMULA_TRIGGER_RE = /^[=+\-@\t\r]/;

/**
 * Escapes a single CSV value according to RFC 4180 and guards against
 * spreadsheet formula injection when opened in Excel or Sheets.
 */
export function escapeCsvCell(raw: string): string {
  const safe = FORMULA_TRIGGER_RE.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function formatCheckStatus(status: CheckStatus): string {
  if (status === 'pass') return 'Pass';
  if (status === 'fail') return 'Fail';
  return 'N/A';
}

function formatVerdict(verdict: BulkCardRow['verdict']): string {
  return verdict.charAt(0).toUpperCase() + verdict.slice(1);
}

/**
 * Builds a formatted RFC 4180 CSV string with UTF-8 BOM and CRLF line endings
 * from evaluated bulk card rows.
 */
export function buildBulkResultsCsv(
  rows: BulkCardRow[],
  options: CsvExportOptions
): string {
  const headers = options.includeDetails
    ? ['#', 'Card Number', 'Network', 'Digits', 'Expiry', 'CVV', 'Luhn', 'Verdict', 'Details']
    : ['#', 'Card Number', 'Network', 'Expiry', 'CVV', 'Verdict'];

  const lines: string[] = [headers.map(escapeCsvCell).join(',')];

  for (const row of rows) {
    const numberVal = options.maskNumbers
      ? row.result.digits
        ? row.result.maskedFormattedNumber
        : row.rawNumber
      : row.formattedNumber === '—'
        ? row.rawNumber
        : row.formattedNumber;

    const expiryVal = row.expiry === '—' ? '' : row.expiry;
    const cvvVal = row.cvv === '—' ? '' : row.cvv;
    const verdictVal = formatVerdict(row.verdict);

    const cells = options.includeDetails
      ? [
          row.indexLabel,
          numberVal,
          row.network,
          String(row.result.digits.length),
          expiryVal,
          cvvVal,
          formatCheckStatus(row.result.checks.luhn.status),
          verdictVal,
          row.result.summaryMessage,
        ]
      : [row.indexLabel, numberVal, row.network, expiryVal, cvvVal, verdictVal];

    lines.push(cells.map(escapeCsvCell).join(','));
  }

  return `\uFEFF${lines.join('\r\n')}\r\n`;
}

export function buildCsvFilename(scope: string): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `cardcheck-results-${scope}-${yyyy}-${mm}-${dd}.csv`;
}

export function triggerCsvDownload(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 100);
}
