# WDM Spend Manager

An Android-first spend manager for people in India. WDM shows daily, weekly, and monthly spending, with editable transaction history and account scopes.

## Current implementation

- React Native and Expo screens based on the supplied Stitch designs, with a phone-width web preview.
- Supabase email OTP authentication through Resend, protected financial routes, session restoration, and local sign-out.
- Local manual spending, history, corrections, source timestamps, account selection, and integer-paise totals.
- Local CSV recovery preview, reviewed imports, analytics, budgets, one-time reminders, local insights and editable Android speech drafts.
- Android Keystore-encrypted ledger with [device verification](docs/implementation-decisions/issue-5-protected-ledger.md) and passphrase backups on Android 26+. Other platforms use development storage.

Use synthetic records in development. For an opt-in phone test, follow the [private Android trial guide](docs/qa/phone-trial.md). [Android testing guide and CSV](docs/qa/android.md) · [Open inputs and release checks](docs/implementation-decisions/issue-19-release.md). Bank names are user-entered. Real SMS and native bank exports are unqualified. Supabase provides authentication. Financial calculations run locally.

## Run the app

1. Install dependencies with `npm --prefix frontend install`.
2. Copy `frontend/.env.example` to `frontend/.env.local` and enter your Supabase project URL and publishable key.
3. Configure email delivery using [the authentication setup guide](docs/email-auth-setup.md). Resend's test sender only delivers to its account email; an owned sending domain is needed for other users.
4. Run `npm start` and select web for the mobile-width preview. Restart Expo after changing environment variables.

Keep the Resend API key in Supabase SMTP settings. Do not put secret or service-role keys into the app. Local environment files are excluded from Git.

Run `npm run android` from the repository root to build and launch on the connected emulator. The launcher locates Java 17 and the Android SDK and defaults to port 8082. See [the Android baseline guide](docs/android-baseline.md) for exact tool versions, prerequisite checks and the manual acceptance checklist. The debug APK builds successfully; the owner confirmed emulator acceptance, including native storage checks, on 24 December 2026. Physical-device behavior remains unverified.

## Verify changes

```sh
npm run check
npm --prefix frontend run format:check
node --test tests/*.test.mjs scripts/*.test.mjs
npm run test:auth
npm run test:ledger
npm run test:fixtures
npm run test:sms
node --test scripts/check-preview.test.mjs scripts/publish-issues.test.mjs
```

With the development server running, use `npm run preview:check` for public-page rendering and signed-out route guards. Authenticated browser interactions and physical Android behavior need separate checks.

## Pick the next issue

Start with [the issue index](issues/README.md) and [GitHub Issues](https://github.com/Vidhanvyrs/wdm/issues). GitHub tracks live status, ownership, and dependencies. Files in `issues/` record the initial scope and acceptance checks. The [phase plan](docs/implementation-phases.md) and [product requirements](docs/product-requirements.md) describe the overall behavior.

Brand the product as **WDM Spend Manager**. The runtime copy check rejects the retired product descriptions. The original Stitch archive keeps its supplied filename as a design reference.

The [synthetic bank-fixture contract](experiments/phase0/fixtures/README.md) defines proposed SMS coverage and acceptance targets for issue #4. Users enter their bank details themselves. Initial statement-format parsing targets ICICI, HDFC, Axis and SBI to reconcile transactions missed by message tracking. Fixture checks do not establish implemented document parsing or native SMS detection.

The [SMS parser tests](docs/implementation-decisions/issue-8-bank-parsers.md) exercise synthetic senders only. The debug receiver accepts only marked emulator test messages. The separately signed WDM Trial APK checks selected incoming bank alerts on-device. Ordinary release builds have no SMS receiver.
