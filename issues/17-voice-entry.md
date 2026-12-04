# Add editable voice drafts for manual spending

Phase: 4
Area: frontend
Priority: P2

## Outcome and acceptance checks

Let users dictate a spend instead of typing. Speech produces a reviewable draft, not an automatically saved financial record. Resolve language support, on-device feasibility, and any off-device processing consent before choosing a speech service.

- [ ] Obtain microphone consent at use time and provide the existing typing flow when unavailable or declined.
- [ ] Extract amount, recipient, category, account, and payment time only when supported; surface ambiguity.
- [ ] Require user confirmation before saving and preserve source/correction semantics.
- [ ] Test noisy input, unsupported language, partial recognition, network failure where applicable, and cancellation without retaining audio by default.

## Dependencies

- `protected-ledger`
