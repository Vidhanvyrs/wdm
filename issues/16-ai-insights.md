# Add evidence-based insights and consented AI drafts

Phase: 4
Area: backend
Priority: P2

## Outcome and acceptance checks

Start with deterministic recurring and unusually large spending candidates. AI may explain computed results or propose drafts; it must not invent totals, declare fraud, move money, or overwrite protected financial fields.

- [ ] Trace every numerical claim to ledger calculations and disclose incomplete coverage.
- [ ] Evaluate on-device extraction/drafting feasibility, model license, device cost, and correction fallback before selecting a model.
- [ ] Optional cloud explanations receive only separately consented summaries, never raw statements, recipient names, account identifiers, or transaction-level records.
- [ ] Review proposals by default; restrict any opt-in automatic edits to category/recipient labels with history and undo. Test malicious source text and disabled AI.

## Dependencies

- `analytics`
- `reconciliation`
- `protected-ledger`
