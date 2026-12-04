# Define supported bank fixtures and detection acceptance targets

Phase: 0
Area: research
Priority: P0

## Outcome and acceptance checks

Turn the Phase 0 experiment into an agreed coverage set. SBI, HDFC, and ICICI are candidates, not verified support. Use synthetic or consented redacted fixtures and keep real personal messages out of the public repository.

- [ ] Select initial banks, sender patterns, payment formats, and account-matching examples with tester input.
- [ ] Cover pending, failed, reversed, own-account transfer, income, unknown time, last-four collisions, multipart, and duplicate cases.
- [ ] Review the numerical targets in experiments/phase0/experiment.json before measuring; distinguish coverage, extraction, classification, and review workload.
- [ ] Record fixture provenance and a held-out evaluation set without committing sensitive source data.

## Dependencies

No blocking implementation dependency. Review the scope before starting.
