# Qualify SMS reliability across Android devices and lifecycle states

Phase: 3
Area: android
Priority: P0

## Outcome and acceptance checks

Prove the advertised detection coverage against the predeclared Phase 0 targets. Emulator injection cannot replace real delivery and OEM battery-restriction testing.

- [ ] Evaluate held-out bank cases with denominators, misses, wrong amounts/accounts, duplicates, latency, and review rate.
- [ ] Test historical opt-in scanning, background restrictions, restarts, force-stop/reopen, offline replay, multipart, interrupted processing, and revoked permissions.
- [ ] Check at least a stock Android device and an OEM device with restrictive battery behavior.
- [ ] Explain remaining lifecycle and bank limitations in the app; do not promise complete bank coverage or uninterrupted detection.

## Dependencies

- `sms-ingestion`
