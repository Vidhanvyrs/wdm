# [Issue #19](https://github.com/Vidhanvyrs/wdm/issues/19) — release

## 27 December 2026

Prepare a reproducible Android verification path and audit the release manifest before considering distribution. Keep the test SMS receiver debug-only. No public build, provider configuration, account deletion or signing changes authorized by this release review.

## 27 December 2026 — Hold public release

[Android test plan and fixture](../qa/android.md) · [Issue tracker](https://github.com/Vidhanvyrs/wdm/issues). The initial build is a development candidate. Device navigation and synthetic tests do not establish production readiness.

### Owner inputs and external dependencies

- **#3 and #7** — Domain purchase remains pending. After provisioning, verify DNS, Resend and Supabase limits, two controlled inboxes, recovery and session separation. [Provider checklist](issue-7-sending-domain.md).
- **#4, #8–11 and #15** — Supply sanitized examples with original delimiters, headers, synthetic values and known expected results for ICICI, HDFC, Axis and SBI. Identify each export version and any PDFs needed. Provide consented, anonymized SMS templates and sender variants separately. Do not send personal statements, OTPs or passwords. No bank integration is required to enter accounts. Current recovery supports a limited shared CSV layout. The debug inbox accepts marked emulator tests only. No historical SMS scan, production bank sender detection or PDF parsing.
- **#13, #14 and #18** — Confirm monthly budgets per scope, one-time reminders at 09:00 India time and whether a system speech provider that might process audio off device is acceptable. These are provisional implementation choices. Voice is English (India) with amount and recipient only.
- **#16, #17 and #19** — Confirm recovery and retention expectations, app-lock requirements and the public support contact. External backups are managed by the owner of the file. No cloud AI or automatic financial edits. Decide separately whether to include optional voice and model features at launch.
- **#20** — GitHub returned 403 for disabled Dependabot alerts. A repository administrator can enable access for comparison. See the [dated npm analysis and migration plan](issue-20-dependency-review.md).

### Engineering and evidence still needed

1. Qualify the actual bank layouts, source conflicts, multipart delivery, revocation, reboot, force-stop, stock and OEM hardware. Document observed latency and miss rates. No automatic merging of conflicting evidence. Review synthetic false positives and negatives on an independent holdout.
2. Exercise the [guide](../qa/android.md) on a clean device and an upgrade. Verify charts and budgets against corrected amounts, late SMS, notification delivery and logout, speech cancellation and failure, picker restore, interrupted writes and account isolation. Habit controls are preview only. Native plain CSV export is unavailable. Confirm no sensitive debug or sample copy reaches release.
3. Migrate the Android baseline and address residual dependencies before signing. Recheck [Play target requirements](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en). The current target is 34 and a new phone app needs at least 36. The generated release configuration uses debug signing. Configure private upload signing outside Git, inspect the exact signed AAB and verify install, upgrade, offline behavior and recovery on physical devices. No production key was used.
4. For any future SMS-enabled build, review the [restricted permission policy](https://support.google.com/googleplay/android-developer/answer/10208820?hl=en). SMS money management is a potential exception subject to review. Require prominent disclosure, minimal permissions, consent, retention limits, Play declaration and approval. Keep the release permission-free for SMS without approval.
5. Publish an accurate [privacy policy](https://support.google.com/googleplay/android-developer/answer/10144311?hl=en) in app and store. Inventory email login and delivery providers, identifiers, SDK traffic, backup destinations, notifications and the speech provider. Verify [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en) against actual transfers, retention and sharing. Provide in-app and web [account deletion](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en) paths for Supabase identities. Local financial reset alone leaves the login intact.
6. Proposed copy for a qualified manual build — “WDM Spend Manager helps you record spending, review selected CSV entries and track monthly budgets.” Avoid universal detection and bank partnership claims. Obtain approval for the specific build and listing before any upload or publication.

### Evidence

The initial merged release manifest included legacy storage and overlay access and permitted Android backup. The Expo configuration now blocks both storage permissions and the overlay permission and disables automatic backup. This keeps the file picker and explicit encrypted export as the intended file paths. Rebuilt with Expo prebuild, Gradle assembleDebug and processReleaseMainManifest. The merged release manifest excludes these permissions, SMS, TestReceiver and direct microphone access. Notification, boot, network and transitive library permissions still require final binary review.

Android production JavaScript export and debug upgrade passed. API 37 reopened Home with the session and existing data. All five tab routes opened during the dependency check. The class-specific Android storage run passed four tests. Unfiltered legacy discovery hit a startup ANR. See the guide for the explicit class command. No store submission.

147 automated tests, lint, formatting and cleanup passed. The guide CSV test validates both selected dates and all four bank names on the same synthetic layout.

## 29 December 2026 — Private device builds

Provide Expo's development launcher and an independently signed offline-bundled Android trial for phone testing. Use a dedicated package, separate data and a locally generated private testing key for the latter. Never share this key or use it for production. A separate build flag keeps SMS permission out of ordinary release builds. No Play upload or remote build. The test account must still sign in online.

The local npm run android:trial command built and verified WDM-Trial.apk with the dedicated trial identity. The first build had been interrupted by a concurrent npm ci, then recovered with a clean locked install. Android SDK aapt and apksigner verified the package, label, signature and receive-only SMS permission. The normal release manifest generated without the trial property had no SMS receiver. On emulator-5554 API 37, WDM Trial launched to sign-in independently, with SMS permission off. Expo dev-client connected to Metro and reopened the existing Home session. 150 Node tests, five Android tests, lint, cleanup and formatting passed. See [phone testing](../qa/phone-trial.md). Live sender formats, signed-in trial delivery and OEM restrictions remain unverified. No OTP requested or phone data accessed.
