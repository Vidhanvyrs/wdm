# [Issue #9](https://github.com/Vidhanvyrs/wdm/issues/9) — sms-ingestion

## 27 December 2026

Use a debug-only system receiver with explicit consent, restricted to synthetic emulator alerts from 5551234. Queue up to 32 messages per owner encrypted in no-backup storage. Replay after a successful ledger write is safe via source identity. Avoid inbox scanning or production permissions until templates and distribution are qualified.

Debug APK built and 136 tests passed. TestReceiver accepts only marked synthetic SBI envelopes. sms.jsx polls during an active session. Overflow drops new arrivals. Real delivery, permission and lifecycle runs pending.

## 29 December 2026 — Private phone receiver

Reserve real alert extraction for the isolated com.wdm.app.trial package. Debug keeps the existing synthetic sender and normal release has no SMS receiver. Ask for RECEIVE_SMS only on explicit opt-in. No history scan. Store minimized candidates in the existing owner-encrypted inbox and run the ledger pipeline while signed in or on next open. Disable on sign-out or owner change. Force-stop, Android permission restrictions and the 32-entry limit can interrupt capture. Avoid an always-running background service.

Gradle debug assembly, lint, cleanup and 150 Node tests passed. Trial manifest, signing and device checks are tracked with #19. On a stopped JS process Android can queue the candidate, but adding to the ledger waits for authenticated startup.
