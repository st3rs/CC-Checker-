export type CardNetworkName =
  | 'Visa'
  | 'Mastercard'
  | 'American Express'
  | 'JCB'
  | 'UnionPay'
  | 'Discover';

export interface CardNetworkSpec {
  name: CardNetworkName;
  lengths: number[];
  cvvLength: number;
  defaultPrefix: string;
}

export interface ValidationSettings {
  referenceMonthYear: string; // MM/YY, e.g. "12/26"
  enforceExpiryDate: boolean;
  enforceLuhn: boolean;
  enforceCvvLength: boolean;
  enforceNetworkLength: boolean;
  autoFormatInput: boolean;
  maskMiddleDigits: boolean;
  theme: 'light' | 'dark';
}

export const DEFAULT_SETTINGS: ValidationSettings = {
  referenceMonthYear: '12/26',
  enforceExpiryDate: true,
  enforceLuhn: true,
  enforceCvvLength: true,
  enforceNetworkLength: true,
  autoFormatInput: true,
  maskMiddleDigits: false,
  theme: 'light',
};

export const CARD_NETWORKS: CardNetworkSpec[] = [
  { name: 'Visa', lengths: [13, 16, 19], cvvLength: 3, defaultPrefix: '4111' },
  { name: 'Mastercard', lengths: [16], cvvLength: 3, defaultPrefix: '5500' },
  { name: 'American Express', lengths: [15], cvvLength: 4, defaultPrefix: '3782' },
  { name: 'JCB', lengths: [16], cvvLength: 3, defaultPrefix: '3530' },
  { name: 'UnionPay', lengths: [16, 17, 18, 19], cvvLength: 3, defaultPrefix: '6221' },
  { name: 'Discover', lengths: [16], cvvLength: 3, defaultPrefix: '6011' },
];

export type CheckStatus = 'pass' | 'fail' | 'dash';

export interface CardCheckResult {
  digits: string;
  formattedNumber: string;
  maskedFormattedNumber: string;
  network: CardNetworkSpec | null;
  verdict: 'waiting' | 'valid' | 'failed';
  errorCount: number;
  summaryMessage: string;
  invalidFields: {
    number: boolean;
    expiry: boolean;
    cvv: boolean;
  };
  checks: {
    digitsLength: {
      value: string;
      status: CheckStatus;
      detail?: string;
    };
    network: {
      name: CardNetworkName | null;
      status: CheckStatus;
      detail?: string;
    };
    lengthMatchesNetwork: {
      value: string;
      status: CheckStatus;
      detail?: string;
    };
    luhn: {
      value: string;
      status: CheckStatus;
      detail?: string;
      remainder: number | null;
    };
    expiry: {
      value: string;
      status: CheckStatus;
      detail?: string;
    };
    cvv: {
      value: string;
      status: CheckStatus;
      detail?: string;
    };
  };
}

export function detectNetwork(digits: string): CardNetworkSpec | null {
  if (!digits) return null;
  if (/^4/.test(digits)) return CARD_NETWORKS[0];
  if (/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/.test(digits)) return CARD_NETWORKS[1];
  if (/^3[47]/.test(digits)) return CARD_NETWORKS[2];
  if (/^35(2[89]|[3-8]\d)/.test(digits)) return CARD_NETWORKS[3];
  if (/^62/.test(digits)) return CARD_NETWORKS[4];
  if (/^(6011|65|64[4-9])/.test(digits)) return CARD_NETWORKS[5];
  return null;
}

export function computeLuhn(digits: string): { valid: boolean; remainder: number; sum: number } {
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  const remainder = sum % 10;
  return {
    valid: digits.length > 0 && remainder === 0,
    remainder,
    sum,
  };
}

export function formatCardDigits(digits: string, network: CardNetworkSpec | null): string {
  if (!digits) return '—';
  if (network && network.name === 'American Express') {
    return digits.replace(/^(\d{0,4})(\d{0,6})(\d{0,5}).*/, (_, a, b, c) =>
      [a, b, c].filter(Boolean).join(' ')
    );
  }
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function maskCardDigits(digits: string, network: CardNetworkSpec | null): string {
  if (!digits) return '—';
  if (digits.length <= 8) return formatCardDigits(digits, network);
  const masked =
    digits.slice(0, 4) +
    '•'.repeat(Math.max(0, digits.length - 8)) +
    digits.slice(-4);
  if (network && network.name === 'American Express') {
    return masked.replace(/^(.{0,4})(.{0,6})(.{0,5}).*/, (_, a, b, c) =>
      [a, b, c].filter(Boolean).join(' ')
    );
  }
  return masked.replace(/(.{4})(?=.)/g, '$1 ');
}

export function parseReferenceDate(ref: string): { month: number; year: number } {
  const match = /^(\d{2})\/(\d{2})$/.exec(ref.trim());
  if (match) {
    const m = parseInt(match[1], 10);
    const y = 2000 + parseInt(match[2], 10);
    if (m >= 1 && m <= 12) {
      return { month: m, year: y };
    }
  }
  return { month: 12, year: 2026 };
}

export function validateCard(
  rawNumber: string,
  rawExpiry: string,
  rawCvv: string,
  settings: ValidationSettings = DEFAULT_SETTINGS
): CardCheckResult {
  const digits = rawNumber.replace(/\D/g, '').slice(0, 19);
  const net = detectNetwork(digits);
  const formattedNumber = formatCardDigits(digits, net);
  const maskedFormattedNumber = maskCardDigits(digits, net);

  if (!digits.length) {
    return {
      digits: '',
      formattedNumber: '—',
      maskedFormattedNumber: '—',
      network: null,
      verdict: 'waiting',
      errorCount: 0,
      summaryMessage: 'Paste or type a card number to run local structural checks.',
      invalidFields: { number: false, expiry: false, cvv: false },
      checks: {
        digitsLength: { value: '—', status: 'dash' },
        network: { name: null, status: 'dash' },
        lengthMatchesNetwork: { value: '—', status: 'dash' },
        luhn: { value: '—', status: 'dash', remainder: null },
        expiry: { value: '—', status: 'dash' },
        cvv: { value: '—', status: 'dash' },
      },
    };
  }

  const failures: string[] = [];

  // 1. Digits and length
  const digitsOk = digits.length >= 13 && digits.length <= 19;
  const digitsStatus: CheckStatus = digitsOk ? 'pass' : 'fail';
  let digitsDetail: string | undefined;
  if (!digitsOk) {
    digitsDetail = `Card number has ${digits.length} digits (expected 13 to 19)`;
    failures.push('card number is incomplete');
  }

  // 2. Network
  const networkStatus: CheckStatus = net ? 'pass' : 'fail';
  let networkDetail: string | undefined;
  if (!net) {
    networkDetail = 'Unrecognized IIN/BIN prefix for Visa, Mastercard, Amex, JCB, UnionPay, or Discover';
    failures.push('unrecognized card network');
  }

  // 3. Length matches network
  const expectedLengths = net ? net.lengths : [];
  const lenOk = net
    ? settings.enforceNetworkLength
      ? expectedLengths.includes(digits.length)
      : digits.length >= 13
    : false;
  const lenValue = net ? `${digits.length} / ${expectedLengths.join(' or ')}` : `${digits.length} digits`;
  const lenStatus: CheckStatus = net ? (lenOk ? 'pass' : 'fail') : 'dash';
  let lenDetail: string | undefined;
  if (net && !lenOk) {
    lenDetail = `Expected ${expectedLengths.join(' or ')} digits for ${net.name}, got ${digits.length}`;
    failures.push(`length does not match ${net.name} rules`);
  }

  // 4. Luhn checksum
  const luhn = computeLuhn(digits);
  const canRunLuhn = net ? lenOk : digits.length >= 13;
  let luhnStatus: CheckStatus = 'dash';
  let luhnValue = '—';
  let luhnDetail: string | undefined;

  if (canRunLuhn) {
    if (!settings.enforceLuhn) {
      luhnStatus = 'pass';
      luhnValue = luhn.valid ? 'mod 10 = 0' : `mod 10 = ${luhn.remainder} (ignored)`;
    } else if (luhn.valid) {
      luhnStatus = 'pass';
      luhnValue = 'mod 10 = 0';
    } else {
      luhnStatus = 'fail';
      luhnValue = 'Fails: Luhn checksum';
      luhnDetail = `Fails: Luhn checksum (mod 10 remainder ${luhn.remainder}, expected 0)`;
      failures.push('Luhn checksum');
    }
  }

  // 5. Expiry
  const exp = rawExpiry.trim();
  const expMatch = /^(\d{2})\/(\d{2})$/.exec(exp);
  let expStatus: CheckStatus = 'dash';
  let expDetail: string | undefined;

  if (!exp) {
    expStatus = 'fail';
    expDetail = 'Expiry date is missing (expected MM/YY)';
    failures.push('expiry date is missing');
  } else if (!expMatch) {
    expStatus = 'fail';
    expDetail = 'Invalid expiry format (expected MM/YY)';
    failures.push('expiry format is invalid');
  } else {
    const m = parseInt(expMatch[1], 10);
    const y = 2000 + parseInt(expMatch[2], 10);
    if (m < 1 || m > 12) {
      expStatus = 'fail';
      expDetail = `Invalid month "${expMatch[1]}" in expiry date`;
      failures.push('expiry month is invalid');
    } else if (settings.enforceExpiryDate) {
      const ref = parseReferenceDate(settings.referenceMonthYear);
      const notExpired = y > ref.year || (y === ref.year && m >= ref.month);
      if (notExpired) {
        expStatus = 'pass';
      } else {
        expStatus = 'fail';
        expDetail = `Card expired in ${exp}`;
        failures.push('expiry date is in the past');
      }
    } else {
      expStatus = 'pass';
    }
  }

  // 6. CVV
  const cvvDigits = rawCvv.replace(/\D/g, '');
  const reqCvv = net ? net.cvvLength : 3;
  let cvvStatus: CheckStatus = 'dash';
  let cvvDetail: string | undefined;

  if (!cvvDigits) {
    cvvStatus = 'fail';
    cvvDetail = net
      ? `Expects ${reqCvv} digits for ${net.name}, got 0`
      : 'CVV is missing (expected 3 or 4 digits)';
    failures.push(net ? `CVV digit count does not match ${net.name} rules` : 'CVV is missing');
  } else if (settings.enforceCvvLength && cvvDigits.length !== reqCvv) {
    cvvStatus = 'fail';
    cvvDetail = net
      ? `Expects ${reqCvv} digits for ${net.name}, got ${cvvDigits.length}`
      : `Expected ${reqCvv} digits, got ${cvvDigits.length}`;
    failures.push(net ? `CVV digit count does not match ${net.name} rules` : 'CVV digit count is invalid');
  } else if (!settings.enforceCvvLength && (cvvDigits.length < 3 || cvvDigits.length > 4)) {
    cvvStatus = 'fail';
    cvvDetail = `Expected 3 or 4 digits, got ${cvvDigits.length}`;
    failures.push('CVV digit count is invalid');
  } else {
    cvvStatus = 'pass';
  }

  const allPass =
    digitsStatus === 'pass' &&
    networkStatus === 'pass' &&
    lenStatus === 'pass' &&
    luhnStatus === 'pass' &&
    expStatus === 'pass' &&
    cvvStatus === 'pass';

  const errorCount = [
    digitsStatus === 'fail',
    networkStatus === 'fail',
    lenStatus === 'fail',
    luhnStatus === 'fail',
    expStatus === 'fail',
    cvvStatus === 'fail',
  ].filter(Boolean).length;

  let summaryMessage = '';
  if (allPass && net) {
    summaryMessage = `All 6 structural checks pass for ${net.name} (${digits.length} digits).`;
  } else if (failures.length === 1) {
    summaryMessage = `Fails: ${failures[0]}.`;
  } else if (failures.length === 2) {
    summaryMessage = `Fails: ${failures[0]} and ${failures[1]}.`;
  } else if (failures.length > 2) {
    const last = failures[failures.length - 1];
    const head = failures.slice(0, -1).join(', ');
    summaryMessage = `Fails: ${head}, and ${last}.`;
  } else {
    summaryMessage = 'Check highlighted rows below.';
  }

  return {
    digits,
    formattedNumber,
    maskedFormattedNumber,
    network: net,
    verdict: allPass ? 'valid' : 'failed',
    errorCount,
    summaryMessage,
    invalidFields: {
      number:
        digitsStatus === 'fail' ||
        networkStatus === 'fail' ||
        lenStatus === 'fail' ||
        luhnStatus === 'fail',
      expiry: expStatus === 'fail',
      cvv: cvvStatus === 'fail',
    },
    checks: {
      digitsLength: {
        value: `${digits.length} digits`,
        status: digitsStatus,
        detail: digitsDetail,
      },
      network: {
        name: net ? net.name : null,
        status: networkStatus,
        detail: networkDetail,
      },
      lengthMatchesNetwork: {
        value: lenValue,
        status: lenStatus,
        detail: lenDetail,
      },
      luhn: {
        value: luhnValue,
        status: luhnStatus,
        detail: luhnDetail,
        remainder: canRunLuhn ? luhn.remainder : null,
      },
      expiry: {
        value: exp || '—',
        status: expStatus,
        detail: expDetail,
      },
      cvv: {
        value: cvvDigits ? `${cvvDigits.length} digits` : '—',
        status: cvvStatus,
        detail: cvvDetail,
      },
    },
  };
}

export type BulkRowVerdict = 'valid' | 'failed' | 'incomplete';

export interface BulkCardRow {
  id: string;
  indexLabel: string;
  rawLine: string;
  rawNumber: string;
  formattedNumber: string;
  displayNumber: string;
  network: CardNetworkName | 'Unknown';
  expiry: string;
  cvv: string;
  verdict: BulkRowVerdict;
  expiryInvalid: boolean;
  cvvInvalid: boolean;
  result: CardCheckResult;
}

export function parseBulkInput(
  text: string,
  settings: ValidationSettings = DEFAULT_SETTINGS
): BulkCardRow[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  return lines.map((line, idx) => {
    const parts = line.includes('|')
      ? line.split('|')
      : line.includes(',')
        ? line.split(',')
        : line.split('\t');

    const rawNumber = (parts[0] ?? '').trim();
    const rawExpiry = (parts[1] ?? '').trim();
    const rawCvv = (parts[2] ?? '').trim();

    const cleanExpiry = rawExpiry === '—' ? '' : rawExpiry;
    const cleanCvv = rawCvv === '—' ? '' : rawCvv;

    const result = validateCard(rawNumber, cleanExpiry, cleanCvv, settings);

    const isMissingParts =
      !result.digits ||
      !cleanExpiry ||
      !cleanCvv ||
      (result.network ? result.digits.length < Math.min(...result.network.lengths) : result.digits.length < 13);

    const hasHardFail =
      result.checks.network.status === 'fail' ||
      result.checks.luhn.status === 'fail' ||
      (Boolean(cleanExpiry) && result.checks.expiry.status === 'fail') ||
      (Boolean(cleanCvv) && result.checks.cvv.status === 'fail') ||
      (result.network !== null &&
        result.digits.length > Math.max(...result.network.lengths));

    let verdict: BulkRowVerdict;
    if (result.verdict === 'valid') {
      verdict = 'valid';
    } else if (hasHardFail) {
      verdict = 'failed';
    } else if (isMissingParts) {
      verdict = 'incomplete';
    } else {
      verdict = 'failed';
    }

    const indexLabel = String(idx + 1).padStart(2, '0');
    const formatted = result.digits ? result.formattedNumber : rawNumber || '—';
    const masked = result.digits ? result.maskedFormattedNumber : rawNumber || '—';

    return {
      id: `${idx}-${result.digits || 'empty'}`,
      indexLabel,
      rawLine: line,
      rawNumber,
      formattedNumber: formatted,
      displayNumber: settings.maskMiddleDigits ? masked : formatted,
      network: result.network ? result.network.name : 'Unknown',
      expiry: cleanExpiry || '—',
      cvv: cleanCvv || '—',
      verdict,
      expiryInvalid: Boolean(cleanExpiry) && result.checks.expiry.status === 'fail',
      cvvInvalid: Boolean(cleanCvv) && result.checks.cvv.status === 'fail',
      result,
    };
  });
}

export function generateLuhnCardNumber(prefix: string, targetLength: number): string {
  const cleanPrefix = prefix.replace(/\D/g, '');
  let body = cleanPrefix.slice(0, targetLength - 1);
  while (body.length < targetLength - 1) {
    body += String(Math.floor(Math.random() * 10));
  }

  let sum = 0;
  let alt = true; // last digit (check digit) is position 1 from right, so rightmost body digit is doubled
  for (let i = body.length - 1; i >= 0; i--) {
    let n = parseInt(body[i], 10);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  const checkDigit = (10 - (sum % 10)) % 10;
  return body + String(checkDigit);
}

export interface GeneratedCard {
  id: string;
  number: string;
  formattedNumber: string;
  network: CardNetworkName;
  expiry: string;
  cvv: string;
  line: string;
}

export function generateTestCards(options: {
  network: CardNetworkName;
  length: number;
  count: number;
  prefix?: string;
  includeDetails: boolean;
  referenceMonthYear: string;
}): GeneratedCard[] {
  const spec = CARD_NETWORKS.find((n) => n.name === options.network) ?? CARD_NETWORKS[0];
  const prefixDigits = (options.prefix ?? '').replace(/\D/g, '');
  const activePrefix = prefixDigits.length > 0 ? prefixDigits : spec.defaultPrefix;
  const ref = parseReferenceDate(options.referenceMonthYear);

  const cards: GeneratedCard[] = [];
  for (let i = 0; i < options.count; i++) {
    const rawNum = generateLuhnCardNumber(activePrefix, options.length);
    const formattedNumber = formatCardDigits(rawNum, spec);

    let expiry = '';
    let cvv = '';
    if (options.includeDetails) {
      const yearsAhead = 1 + Math.floor(Math.random() * 4);
      const month = 1 + Math.floor(Math.random() * 12);
      const yy = (ref.year + yearsAhead) % 100;
      expiry = `${String(month).padStart(2, '0')}/${String(yy).padStart(2, '0')}`;
      cvv = Array.from({ length: spec.cvvLength }, () =>
        String(Math.floor(Math.random() * 10))
      ).join('');
    }

    cards.push({
      id: `${Date.now()}-${i}-${rawNum.slice(-4)}`,
      number: rawNum,
      formattedNumber,
      network: spec.name,
      expiry: expiry || '—',
      cvv: cvv || '—',
      line: options.includeDetails ? `${formattedNumber}|${expiry}|${cvv}` : formattedNumber,
    });
  }
  return cards;
}

export const INITIAL_BULK_TEXT = `4111 1111 1111 1111|08/28|742
5500 0055 5555 5559|11/27|319
3782 822463 10005|05/29|8431
3530 1113 3330 0000|09/28|512
6221 2600 0000 0000|12/29|883
5500 0055 5555 5558|03/24|12
4111 1111 1111||`;

export const SAMPLE_40_BULK_TEXT = [
  '4111 1111 1111 1111|08/28|742',
  '5500 0055 5555 5559|11/27|319',
  '3782 822463 10005|05/29|8431',
  '5500 0055 5555 5558|03/24|12',
  '3530 1113 3330 0000|09/28|408',
  '4242 4242 4242 4242|12/29|915',
  '6221 2600 0000 0000|04/27|224',
  '3714 496353 98431|07/28|1042',
  '4111 1111 1111 1112|06/28|530',
  '4111 1111 1111||',
  '5105 1051 0510 5100|10/28|681',
  '3566 0020 2036 0505|02/29|774',
  '3787 344936 71000|01/28|3920',
  '5425 2334 3010 9903|08/27|118',
  '4532 0151 1283 0366|09/29|452',
  '6221 2600 0000 0001|04/28|881',
  '5500 0055 5555||',
  '4916 3385 0608 2832|11/28|309',
  '4485 2757 4230 8327|05/27|612',
  '3782 822463 10004|06/29|712',
  '5200 8283 8485 8685|03/29|940',
  '4716 4082 5471 1213|07/27|285',
  '3782 822463||',
  '6229 2500 0000 0003|12/28|519',
  '4111 1111 1111 1110|01/23|742',
  '5399 8877 6655 4438|09/28|163',
  '4012 8888 8888 1881|10/29|827',
  '3400 0000 0000 009|04/28|4501',
  '5555 5555 5555 4444|08/28|391',
  '4242 4242 4242 4241|11/28|105',
  '3530 1113 3330||',
  '4929 0000 0000 6|06/28|210',
  '5100 1234 5678 9012|02/28|664',
  '4539 1488 0343 6467|05/29|738',
  '3712 345678 90121|07/29|9014',
  '3528 0000 0000 0007|11/27|552',
  '4111 1111 1111 1111|08/21|742',
  '5500 0055 5555 5559||319',
  '4024 0071 0902 3142|03/28|849',
  '6221 2600 0000|09/28|',
].join('\n');
