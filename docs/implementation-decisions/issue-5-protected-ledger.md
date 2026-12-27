# [Issue #5](https://github.com/Vidhanvyrs/wdm/issues/5) — Android ledger protection

## 24 December 2026

Keep the existing validated version 1 ledger and corrections. Migrate user-scoped plaintext to a version 1 encrypted SQLite envelope in no-backup storage. Use a Keystore key per user and transactionally compare revisions across writers. JS queues alone cannot coordinate background processes. Avoid putting large records in SecureStore. Other platforms retain development storage. Shared samples stay separate and can be discarded by clearing development app data after preserving anything needed. No cloud recovery or new service cost.

## Implementation and evidence

LedgerProvider uses protected-storage.mjs on Android. The Expo module in frontend/modules/wdm-ledger owns all SQLite writes. AES-256-GCM authenticates the owner, envelope version and revision. UUID and revision metadata remain readable. A stale revision rolls back and requires a fresh repository via Retry local storage. A future receiver must use this boundary. The trusted app supplies the verified UUID. This does not protect against compromised app code.

The adapter validates the old per-user ledger, commits and reads back the exact data before removing the old key. Interrupted cleanup retries on load. Divergent copies, corrupt data, missing keys and unknown versions block access. Removing a key from AsyncStorage cannot guarantee forensic erasure of prior plaintext or backups. Avoid downgrades. Uninstalling can permanently lose records until backup work lands.

All 32 Node tests passed, including simulated interruption, corrections, stale writers, account switching and unsupported schemas. Lint, formatting, Android Hermes export and offline debug build passed. Generated Expo registration includes LedgerModule. Android Keystore execution and actual device crash recovery remain unverified.

## Android Studio acceptance

1. Start your existing emulator via Tools → Device Manager. Keep the installation and data. Note a previously edited synthetic record if available.
2. Run npm run android from the repository root to install the rebuilt APK. Keep Metro running. Sign in with the same identity. Check History, the prior correction and totals. Mark migration untested if there was no prior record.
3. Add a synthetic cash spend of ₹12.34 and edit it to ₹15.34. Check History shows one corrected entry.
4. Open View → Tool Windows → App Inspection → Database Inspector. Select com.wdm.app and wdm.db if available. Run SELECT typeof(payload), length(payload) FROM ledger. Expect a nonempty blob. This checks storage shape only. If the inspector cannot attach to the short-lived connection, report that separately.
5. After saving, use Android Settings → Apps → WDM → Force stop. Reopen online. Verify the correction and total persist. Repeat logout and login. If another test identity is available, verify it cannot see this entry.
6. If a write fails, tap Retry local storage and inspect History before trying again. Report the step and sanitized error. Keep app data intact.

## 26 December 2026 — device verification

Extract the native store from the Expo binding to exercise the production SQLite and Keystore implementation with synthetic identities in an isolated Android test package.

The WDM debug APK and isolated instrumentation APK built successfully. Automatic test discovery timed out on the emulator. Running adb shell am instrument -w -e class wdm.ledger.LedgerStoreTest wdm.ledger.test/android.test.InstrumentationTestRunner twice passed both tests each time. The second process decrypted the previous process's saved value. The suite also exercised a 630 KB payload, separate owners, stale revision rejection, forced SQLite abort, successful retry and rejection of damaged ciphertext. Removed the isolated test package. All 32 Node tests passed. This supersedes the pending native store check above. Full WDM sign-in, Expo bridge and migration of an existing installation still require the owner acceptance steps above.

## 27 December 2026

Owner confirmed the full-app Android checks and requested continuation to #6. Individual migration details were not supplied.
