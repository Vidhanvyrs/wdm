# Reconcile daily imports with SMS and manual records

Phase: 2
Area: backend
Priority: P0

## Outcome and acceptance checks

A daily repair is reviewed reconciliation, not deletion of all transactions for that date. Match evidence across statements, SMS, and manual records while preserving corrections and original source history.

- [ ] Preview added, matched, conflicting, and unresolved rows plus the expected change to period totals.
- [ ] Repeated files and overlapping sources do not double count; uncertain matches require review.
- [ ] Preserve cash, other accounts/dates, and user corrections. An absent statement row alone must not delete an entry.
- [ ] Apply confirmed changes atomically, retain before/after evidence, and leave no partial import after failure. Historical imports affect payment dates rather than upload dates.

## Owner scope clarification

Owner clarification: statement uploads from ICICI Bank, HDFC Bank, Axis Bank and SBI should repair gaps in message tracking through reviewed reconciliation. Re-sort by payment time, match existing evidence and add missing records without duplicating transactions or overwriting user corrections.

## Dependencies

- `daily-import`
- `sms-ingestion`
