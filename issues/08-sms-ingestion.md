# Connect Android SMS ingestion to records and Home totals

Phase: 1
Area: android
Priority: P0

## Outcome and acceptance checks

Implement the app-local native SMS experiment described in Phase 0. The first milestone is one supported completed-payment message producing exactly one record and updating the correct account and India reporting period.

- [ ] Build a development client with explicit permission/disclosure, multipart handling, bounded durable evidence, and replay after restart.
- [ ] Never retain unrelated messages or log full source bodies. Handle denied or revoked permissions visibly.
- [ ] Verify amount, account, payment time, duplicate prevention, review cases, and user corrections end to end.
- [ ] Measure foreground/background delivery and report force-stop limitations. Native access is not evidence of Google Play permission approval.

## Dependencies

- `auth-qualification`
- `protected-ledger`
- `account-setup`
- `bank-parsers`
