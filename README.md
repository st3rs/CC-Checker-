# CardCheck

A fast, local-only payment card structure validator, bulk list inspector, and Luhn test sequence generator. Everything runs entirely in the browser with zero network requests and zero external persistence.

## Features

- **Single Card Inspector** — Live virtual card preview paired with a 6-point structural checklist covering digit length, IIN/BIN network detection (Visa, Mastercard, American Express, JCB, UnionPay, Discover), network length rules, Luhn mod-10 checksums, expiry dates, and CVV length.
- **Bulk Validator & Results** — Paste pipe-, comma-, or tab-delimited card lists (`number|expiry|cvv`), filter by status (`All`, `Valid only`, `Failed only`), inspect individual rows in detail, copy valid entries, and export formatted RFC 4180 UTF-8 CSV files with configurable scope, digit masking, and diagnostic columns.
- **Test Sequence Generator** — Generate synthetic Luhn-valid test card numbers by network, length, and optional BIN prefix, with one-click copy or direct handoff to Bulk mode.
- **Configurable Local Rules** — Customize reference expiry date, rule enforcement toggles, auto-formatting, middle-digit masking, and Light/Dark appearance.

## Development

```bash
npm install
npm run dev
```

## Build & Type Check

```bash
npm run lint
npm run build
```

## Privacy

CardCheck operates strictly client-side. No entered card numbers or bulk lists are transmitted to any server. Generated sequences are synthetic Luhn-valid numbers intended solely for form and checkout QA.
