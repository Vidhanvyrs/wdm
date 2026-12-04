# Parse supported bank messages into reviewable transaction evidence

Phase: 1
Area: backend
Priority: P0

## Outcome and acceptance checks

Build deterministic bank-specific extraction against the agreed fixtures. Parse completed financial movements into the existing ledger model. Do not equate every debit with spending or every credit with income.

- [ ] Extract exact integer-paise amounts, account hints, recipient, payment time, direction, status, and source identity where available.
- [ ] Preserve receipt/read times separately; unknown purpose, account, or payment time remains reviewable and excluded from confident totals.
- [ ] Pass held-out cases and repeat-processing checks without overwriting user corrections.
- [ ] A parser failure leaves a manual correction path. Do not add cloud AI or claim universal bank support.

## Dependencies

- `sms-fixtures`
