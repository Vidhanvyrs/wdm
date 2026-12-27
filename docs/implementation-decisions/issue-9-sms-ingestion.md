# [Issue #9](https://github.com/Vidhanvyrs/wdm/issues/9) — sms-ingestion

## 27 December 2026

Use a debug-only system receiver with explicit consent, restricted to synthetic emulator alerts from 5551234. Queue up to 32 messages per owner encrypted in no-backup storage. Replay after a successful ledger write is safe via source identity. Avoid inbox scanning or production permissions until templates and distribution are qualified.

Debug APK built and 136 tests passed. TestReceiver accepts only marked synthetic SBI envelopes. sms.jsx polls during an active session. Overflow drops new arrivals. Real delivery, permission and lifecycle runs pending.
