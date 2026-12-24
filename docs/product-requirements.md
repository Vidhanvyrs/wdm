# WDM product requirements

Status: design baseline from the discovery interview, amended by the user-supplied Stitch export. The UI is approved and the transaction/history foundation is authorized in a local demo workspace. Email authentication is connected for the Resend test recipient. Browser/native qualification, SMS, protected financial storage, and AI remain separate review gates.

WDM Spend Manager helps Android users in India understand today's, this week's, and this month's personal spending. Use spend manager branding throughout the app and store copy. Automatic bank SMS detection is the primary input. Statements reconcile history and fill gaps; manual entry covers cash and corrections. AI supports the record rather than calculating financial truth.

## Identity and access

The email OTP decision replaces the earlier mobile-number requirement. Use Supabase Auth for verification and sessions, with Resend custom SMTP for delivery. OTP establishes access to an email address, not legal identity or a guarantee that every account represents a different person. Authentication requires a trusted server or managed provider; a client-side code check is not production verification.

Before live integration, choose the provider, delivery region and cost limits, session storage, expiry and retry rules, resend and verification rate limits, abuse controls, and account recovery. Do not store or log OTPs in the app. Protect direct routes and all server operations, not just the first screen. Treat verified email addresses as sensitive identity data and keep financial-data consent separate.

The email and OTP screens now call Supabase. A session is accepted only after provider verification or remote validation of a restored identity. Main tabs, manual entry, history, and transaction detail remain behind an authentication boundary. Native tokens use SecureStore and web tokens use tab-scoped sessionStorage. The production financial-storage and device-qualification gates remain open.

## Home and accounts

Follow [the Stitch UI contract](ui-preview.md). The interface has Home, Analytics, Budgets, AIdvice, and Settings tabs plus a separate Log spend screen. A three-screen welcome flow leads to email-address entry and OTP verification. Savings goals, budgets, upcoming-payment reminders, and habit notifications are provisional features whose production rules still need decisions. Home and transaction history now use a separate local ledger. Budgets, Analytics, goals, and advice still use sample figures.

- Lead with daily, weekly, and monthly net spending and an Add cash expense action.
- Persist a preferred account in settings. Allow a saved combined view of all accounts and cash. Always identify the active scope.
- Keep cash separate from bank accounts. Never assign cash or unmatched transactions to the preferred account automatically.
- Support a bank name, account nickname, and last four account digits. Do not collect banking credentials or full account numbers.
- Account matching associates evidence with an account; it does not verify ownership. Ambiguous matches remain visible for review.
- Allow an optional dated account balance and optional expected monthly take-home income. A balance is not income or a verified live balance.
- Use India time, calendar days, Monday-through-Sunday weeks, and calendar months. Group by transaction date rather than import date.
- Expose category and recipient breakdowns behind the main totals. Users can correct both.

## Budgets, reminders, and onboarding

- Follow the supplied three welcome screens and selectable tracking-focus chips. Selecting UPI Alerts does not itself grant SMS permission.
- Show monthly income, an overall monthly spending limit, and category-budget progress. Income and spending limits are separate values even when they initially match.
- A budget is a target, not a transaction or account balance. Link production progress to the same classified spending records used by Home.
- Upcoming Payments belongs in Analytics. The design includes creating reminders with a name, amount, and date. Scheduling, recurrence, paid states, and notification consent still require decisions.
- Neither a reminder nor a savings goal makes a payment or adds spending. Do not turn the AIdvice auto-save sample into automatic money movement.
- The email OTP screen adapts the Stitch layout to six boxes. Configure the provider code length to match, and verify codes through the provider.

## Financial behavior

Use the terms in [GLOSSARY.md](../GLOSSARY.md).

- Count completed purchases and gifts as spending. Keep pending and failed payments visible outside spending totals.
- Exclude own-account transfers, borrowed money, and money lent to others from personal spending. Keep those movements visible.
- Count credit-card purchases when made; do not count their repayments again. Unclear repayments require review.
- Calculate net spending as purchases minus linked refunds received during the reporting period. Show purchases and refunds separately; negative net spending is valid.
- Preserve confirmed reversals and their original payments without retaining a spending effect for the reversed amount. Distinguish reversals from purchase refunds.
- Count a shared purchase in full until the user identifies their own share. Exclude the others' share after correction. Reimbursements are not income and must not reduce spending twice.
- Show amounts awaiting classification separately from classified spending. Explain missing coverage and the latest available source dates.
- Preserve user corrections across imports and later detection.

## Transaction history and corrections

- Make history accessible from Home while keeping the five main tabs. Show all money movements, including pending, failed, reversed, transfers, and items awaiting review.
- Support account/source filters, recipient/category/notes search, a needs-review filter, and ordering by payment time or read/added time.
- Show payment time, message receipt time, first read time, ledger creation time, and last update separately in transaction detail. Use India time in the UI.
- Use payment time for daily, weekly, and monthly totals. Never assign an unknown payment time from the read timestamp. Historical scanning must not make old spending appear as today's spending.
- Let users correct recipient, amount, account, category, payment date/time, direction, classification, status, and notes. Update totals and filters from the corrected values.
- Preserve original extracted values and an append-only before/after correction history. Source metadata and source identity are not user-editable financial fields.
- Re-reading the same source must neither create another record nor overwrite a correction. Reconciliation across distinct sources remains a later integration task.
- Archive accounts without deleting their records. Production deletion, audit retention, and backup rules remain separate decisions.
- A development workspace can retain synthetic records locally for verification. This does not satisfy live authentication or encrypted, user-isolated storage requirements.

## Account setup and document format scope

Users enter their own bank/account details; the bank name is user-provided and is not restricted to parser targets. No bank connection or bank credentials are required for account setup. Initial statement-document parsing targets ICICI Bank, HDFC Bank, Axis Bank and SBI, with more formats considered later. Uploaded statements repair gaps in message tracking through reviewed reconciliation, preserving existing records and corrections rather than replacing history blindly.

## Detection and imports

- Make SMS detection the primary automatic path. A supported successful-payment SMS creates a local entry and refreshes the relevant totals when its classification is established.
- Treat uncertain purpose, account, or extraction as reviewable evidence rather than a confident financial fact.
- Start with a declared set of banks and formats selected from initial testers. Do not imply universal bank coverage.
- Support bank-specific statement formats, initially selected CSV exports. Add PDF formats individually after validation.
- Put an Upload daily bank statement shortcut second in Home's action row, between SMS import and Add spend, using the supplied document-upload reference. The current shortcut opens a clearly labeled preview; file processing ships in Phase 2.
- Support a daily transaction statement for a selected bank account and India-calendar date. Use daily imports during setup to add transactions from before WDM was installed. Historical records affect their payment dates, not the upload date.
- Let users reconcile a selected account's day after missed or incorrect SMS detection. Preview additions, matched entries, conflicts, and unresolved rows before confirmation. Explain the supported file formats and the date/account coverage of each import.
- Treat a day reset as a reviewed reconciliation, not automatic deletion. Preserve cash entries, other accounts and dates, and user corrections. A missing statement row alone must not delete an existing record. Any proposed replacement or exclusion needs explicit confirmation and preserved history.
- Preview imports and make repeated imports safe. Match evidence across SMS, statements, and manual records without double counting. Uncertain duplicate matches require review.
- Offer on-device AI extraction as a feasibility-gated fallback when a parser fails. Extraction produces an editable draft and undergoes amount, date, and statement-total checks where possible.
- If on-device AI is unsuitable, retain manual correction. Do not silently send statements to cloud AI.
- Manual tracking and imports remain usable when SMS permission is declined or unavailable.

## Privacy, storage, and recovery

- Require email-address signup or login with server-verified OTP before access to real financial records. Existing and new users share the email-verification flow.
- Keep financial records on the device initially. Email authentication does not authorize uploading transactions or enabling cloud synchronization.
- Use a stable user identity to isolate local records. Signing out hides that user’s records; it is distinct from deleting data. Session expiry, offline access after verification, changing email addresses, and recovery need explicit rules before production authentication ships.
- Provide encrypted backup/export and restore. Explain that unbacked-up records can be lost with the device or app data.
- Support individual-record deletion and deletion of all app data. Define source-rematching behavior before implementation so deleted records do not silently return.
- Discard imported source-file copies after processing by default. Retention of raw messages or statements requires a separate choice. Deleting an app copy does not delete the user's original file or bank SMS.
- Keep minimal provenance for review without collecting unrelated personal messages. Exact provenance fields and retention rules require technical design.
- Explain that users must separately delete exported backups.
- Offer device-credential or biometric app locking. Hide financial amounts in app-generated notifications by default.
- Request SMS permission when automatic detection is enabled, with disclosure of its purpose and limits.

## AI and voice

Follow [the privacy and AI decision](adr/0001-process-financial-sources-on-device.md).

- Application code computes totals and comparisons. Every AI numerical claim must be traceable to those results.
- Optional cloud AI receives only consented category summaries, period comparisons, and coverage indicators. Exclude transaction-level records, recipient names, account identifiers, and raw source text.
- Imported content is data, never authority to instruct the model or trigger actions.
- AI proposals require approval by default. An opt-in setting may automatically apply category and recipient-label suggestions only. Amounts, account assignment, transaction type, and deletion still require confirmation.
- Make every automatic change visible and reversible. Define behavior around user corrections and saved category rules before implementation.
- Keep spend management available without cloud AI. Describe unusual spending as a pattern, not proven fraud.
- Add optional voice entry later. Dictation produces an editable draft requiring confirmation, with typing always available. Verify on-device speech options before choosing an implementation.
- Open-source AI avoids neither device requirements nor necessarily hosting costs. Validate accuracy, latency, memory use, licensing, and ongoing costs before selection.

## Platform and release boundaries

- Retain React Native and Expo. Capacitor migration and iOS delivery are outside the current scope.
- Prove native Android SMS ingestion early. Reliability qualification does not make SMS an optional late feature.
- Resolve Google Play SMS permission eligibility before public distribution. Technical access and store approval are separate checks.
- Use emulator tests for controlled cases and physical Android devices for real delivery and background behavior.
- Specify bank coverage and numerical reliability thresholds before evaluation. Do not claim complete or live bank coverage from incomplete SMS evidence.

## Technical details still requiring evidence

Before the corresponding phase begins, identify initial banks and fixtures, import formats, the SMS native integration, supported Android versions, retention and backup details, and acceptance thresholds. These are implementation-planning tasks, not additional product promises. Choose concrete AI and speech models only after feasibility tests.
