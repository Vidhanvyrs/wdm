# Define and implement user-controlled payment reminders

Phase: 2
Area: frontend
Priority: P2

## Outcome and acceptance checks

Upcoming Payments already has a sample form. Decide recurrence, timezone, permissions, quiet hours, snooze, and paid/dismissed rules before implementing native scheduling. A reminder is neither a payment nor spending.

- [ ] Record the agreed reminder behavior and notification consent flow before implementation.
- [ ] Persist reminders per user and schedule, update, or cancel native notifications consistently.
- [ ] Test restart, permission denial/revocation, date validity, timezone boundaries, and recurrence if included.
- [ ] Do not move money, auto-add spending, or reveal financial amounts in notifications by default.

## Dependencies

- `protected-ledger`
