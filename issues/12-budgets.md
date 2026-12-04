# Persist budgets and calculate progress from actual spending

Phase: 2
Area: frontend
Priority: P1

## Outcome and acceptance checks

Connect the reviewed Budgets screen to classified ledger spending. Income, overall spending limit, and category limits are independent values. Agree period, account-scope, overlapping-category, zero-income, and refund rules before calculating progress.

- [ ] Persist budgets per user, validate edits, and keep income separate from bank balance and spending limits.
- [ ] Correct progress after transaction edits, imports, refunds, period changes, and account switches.
- [ ] Define overspending and empty/zero-limit behavior without division errors or hidden excess.
- [ ] Remove sample budget totals from the functional flow and verify results against ledger calculations.

## Dependencies

- `protected-ledger`
