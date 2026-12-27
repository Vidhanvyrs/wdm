# [Issue #16](https://github.com/Vidhanvyrs/wdm/issues/16) — backup

## 27 December 2026

Android 26+ passphrase export using PBKDF2-HMAC-SHA256 and AES-GCM with random salt and nonce. Bind to signed-in identity. Restore only into a fresh ledger under a revision check. Keep deleted source fingerprints locally to suppress replay. External backups are user-managed. No remote escrow, lock or password recovery.

142 tests and three Android instrumentation tests passed, including wrong password, wrong identity and damaged ciphertext. Backup.jsx limits exports to 16 MB. Full reset clears replay fingerprints. Android picker round-trip and pending inbox cleanup still require verification. No automatic deletion of external files.
