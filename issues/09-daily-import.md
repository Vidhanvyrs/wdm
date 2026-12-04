# Implement daily bank-statement selection and extraction preview

Phase: 2
Area: frontend
Priority: P1

## Outcome and acceptance checks

Connect the existing second Home shortcut to a daily statement import flow. Users choose one bank account and India-calendar date to bring in pre-installation history or inspect a day with SMS gaps. Start with agreed bank-specific CSV exports; qualify PDF formats separately.

- [ ] Add file selection, supported-format and size checks, selected account/date, and useful empty/error states.
- [ ] Parse locally into editable preview rows with extracted payment dates, amounts, recipient, and classification uncertainty.
- [ ] Reject or review mismatched account/date and unsupported formats without guessing missing financial details.
- [ ] Cancelling preview does not change the ledger. Discard app-held source copies after processing by default.

## Dependencies

- `protected-ledger`
- `account-setup`
