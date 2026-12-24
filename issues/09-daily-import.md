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

## Owner scope clarification

Owner-confirmed initial document parser targets: ICICI Bank, HDFC Bank, Axis Bank and SBI. Account details are user-entered independently of this list. Uploaded statements are a recovery path for transactions missed by message tracking; qualify each actual CSV/PDF layout before claiming it can be parsed.

## Dependencies

- `protected-ledger`
- `account-setup`
