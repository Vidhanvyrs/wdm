# Connect spending analytics to the transaction ledger

Phase: 2
Area: frontend
Priority: P1

## Outcome and acceptance checks

Replace Analytics sample figures with deterministic results from the same ledger as Home. This can progress using synthetic records while Android setup continues. Keep the approved layout and clearly distinguish income, spending, refunds, and incomplete coverage.

- [ ] Drive period selection, charts, categories, recipients, and comparisons from exact ledger values and the selected account scope.
- [ ] Handle empty periods, unknown evidence, linked refunds, and India reporting boundaries without misleading totals.
- [ ] Editing a transaction updates Home, History, and Analytics consistently; show relevant coverage limits.
- [ ] Keep unimplemented goals/reminders labeled or hidden. Numerical insights require no AI calls.

## Dependencies

No blocking implementation dependency. Review the scope before starting.
