# [Issue #16](https://github.com/Vidhanvyrs/wdm/issues/16) — backup

## 27 December 2026

Android 26+ passphrase export using PBKDF2-HMAC-SHA256 and AES-GCM with random salt and nonce. Bind to signed-in identity. Restore only into a fresh ledger under a revision check. Keep deleted source fingerprints locally to suppress replay. External backups are user-managed. No remote escrow, lock or password recovery.

142 tests and three Android instrumentation tests passed, including wrong password, wrong identity and damaged ciphertext. Backup.jsx limits exports to 16 MB. Full reset clears replay fingerprints. Android picker round-trip and pending inbox cleanup still require verification. No automatic deletion of external files.

## 27 December 2026 — Reset follow-up

Clear the signed-in owner's pending test inbox before resetting the ledger. Invalidate in-flight reads so old messages cannot be reintroduced. Fail before resetting if the inbox cannot be cleared. These writes are sequential, so a failed ledger reset can still leave tracking disabled and pending tests discarded.

145 Node tests, lint and Gradle debug build passed. API 37 passed all four tests with -e class wdm.ledger.LedgerStoreTest, including per-owner pending inbox isolation. Unfiltered legacy instrumentation discovery crashed twice. Use the explicit class runner.

## 27 December 2026 — Restore compatibility

Validate optional budget, reminder and deletion sections on decode before publishing a restored ledger. Allow absent sections in earlier version 1 files. Reject malformed sections rather than silently losing protection or scheduling incorrect notifications.

148 tests passed including version rejection, malformed sections, simulated interrupted persistence and successful retry after reopening. Physical interruption and document-provider behavior remain manual checks.
