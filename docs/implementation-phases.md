# WDM phased implementation plan

Status: the Stitch UI and Step 1A local transaction/history foundation are implemented. The user authorized follow-up work, including illustrated empty states. Email OTP with Supabase Auth and Resend is connected for the test recipient. A real code was delivered and verified, its user was validated with the provider, and the test session signed out. Browser code entry reached Home and Settings and a session restored after reload. Final signed-out visual confirmation and native session qualification remain pending. Track that decision in [pendingissues.md](../pendingissues.md). Native SMS detection and later phases remain incomplete.

The behavioral contract is [product-requirements.md](product-requirements.md). The Stitch-based UI milestone is complete. The first production functional milestone still proves the primary experience: a successful-payment SMS becomes an entry in today's spending. Imports support reconciliation rather than replacing SMS as the main input.

The remaining work is split into scoped tasks in [issues/README.md](../issues/README.md), with live status and dependencies in GitHub Issues. The next native milestone is the Android build baseline, followed by authentication qualification and the SMS experiment. Bank fixtures and ledger-backed Analytics can progress independently while emulator setup is pending. This checkpoint does not authorize starting every later phase.

Use **WDM Spend Manager** as the product name. Runtime copy must describe a spend manager. The original Stitch archive retains its supplied filename as a reference.

## UI foundation: build and review the Stitch screens first

Reproduce the ten designs in the updated Stitch archive: three welcome screens, email/OTP login, Home, Log spend, Analytics, Budgets, AIdvice, and Settings. Use the five-tab shell: Home, Analytics, Budgets, AIdvice, Settings. Preserve the phone-width web preview and native safe areas. Retire the old radar screen and decorative display font.

Use temporary demo state for welcome-focus chips, period selection, account selection and editing, the entry keypad, chart selections, reminder forms, budget creation/editing, income and limit editing, flashcards, notification-rule controls, and advice confirmation. Label unconnected actions. A sample preference is not permission, sample advice is not live AI, and applied sample advice does not move money.

Use the supplied key illustration and phone/OTP screen states rather than the earlier improvised login layout. The original demo-code flow has been removed. The screens now use provider-verified email codes.

Exit evidence: all eleven prototype routes render, the Android JavaScript bundle exports, lint passes, and the user reviews screen fidelity and interactions. Record differences and unresolved behavior in [ui-preview.md](ui-preview.md). These checks do not claim device or pixel-perfect verification. The user has approved this milestone; retain the design while implementing the records foundation.

## Step 1A: transaction records, history, and corrections

Implement the ledger foundation in an explicitly local demo workspace before live email OTP was connected. This is the first implementation increment following UI approval, not completion of the whole SMS milestone. Do not introduce real bank-message access or authenticated financial-data claims.

Store accounts, account scope, records, original extracted values, source receipt/read times, and user edit history locally. Keep the domain and repository separate from the UI sample provider. Use integer paise, India-time reporting boundaries, and payment time for period totals. Read time is discovery time. Unknown account, purpose, or payment time remains visible for review without silently affecting totals.

Add History from Home and transaction detail/edit routes without a sixth main tab. Support account/source/search/review filters and sorting by payment time or read/added time. Show original values, before/after corrections, and last edit time. Manual entry can specify its payment date and category. Preserve history when an account is archived.

Use synthetic fixtures to demonstrate late message reads, pending payments, own-account transfers, and unknown payment times. Replaying the same source must not duplicate it or replace user corrections. Different-source matching remains Phase 2.

Exit evidence: ledger tests cover timestamps, scopes, exact amounts, duplicate source replay, corrections, reload, and write failures. Home computes totals from records rather than fixed numbers. The user can load samples, edit an entry, reload, and inspect its original source and edit history. Verify the connected UI manually before starting the next increment.

The first storage adapter is an unencrypted development key-value store, not production financial storage. Live identity and per-user ledger keys are now connected. Continue using sample data until production financial storage protection is implemented. Its serialized write queue covers one running app instance; multi-window and native background-writer concurrency still require a production design. Budgets, Analytics, advice, and notification controls remain sample features until their phases connect them to the ledger.

Home and History use the supplied `nothingtosee.jpg` and `nothingtosee2.jpg` artwork when loaded records are empty or filters have no matches. Loading remains a separate state. History provides a way to clear active filters.

## Phase 0: establish feasibility and measurable acceptance

The experiment specification and environment check exist under `experiments/phase0` and `scripts/phase0-check.mjs`. Native SMS and real-bank detection remain unverified. Revisit the outstanding evidence after UI review.

The user has installed Android Studio and is completing emulator setup. Installation is user-reported; emulator readiness, a native build, and device behavior are not yet verified. Wait for the user's setup update before treating the Android baseline as ready for device execution.

Configure the email-authentication providers and assess email delivery, costs, abuse controls, session handling, and recovery before live integration. Define authenticated offline access and local-data isolation. Do not treat access to an email address as proof of legal identity.

Define the initial bank and message coverage, Android device matrix, and representative consented test cases. Use synthetic or redacted fixtures where possible. Review the existing Expo and native dependency baseline before choosing the development build configuration.

Design a minimal SMS-to-local-record-to-home-total experiment. Specify permission, historical-message access, foreground and background delivery, restart behavior, and an unmatched-message path. Investigate Google Play's money-management exception independently from technical feasibility.

Define numerical targets before evaluation for missed eligible messages, wrong amounts, wrong accounts, duplicates, update latency, and review workload. Distinguish extraction accuracy from classification accuracy and message coverage. Record device and bank limitations.

Exit evidence: a documented experiment plan, coverage matrix, chosen native integration, and a clear distribution path or unresolved blocker. React Native remains the framework; no Capacitor migration is planned.

## Step 1B / Phase 1: authenticate users and connect the SMS-driven flow

The user replaced mobile OTP with passwordless email OTP using Supabase Auth and Resend SMTP. The user configured the test sender and email templates. The detailed dependency is recorded in [pendingissues.md](../pendingissues.md).

The initial email-auth increment implements Supabase code requests and verification, session restoration with getUser validation, expiry rechecks, local sign-out, route guards, and per-user local ledger keys. Native session tokens use SecureStore; web sessions use tab-scoped sessionStorage. The old shared ledger is not auto-migrated. Six auth/storage tests supplement the ledger tests; actual code delivery, verification, user validation, and sign-out passed against the configured provider. Browser code entry, authenticated screens, and reload restoration were exercised; complete signed-out visual confirmation and physical Android testing remain required. No static demo code remains. Configure an owned sending domain before delivery beyond the Resend test account.

Build on Step 1A after review. Implement the remaining local foundations needed for this flow: account setup, persistent records, source evidence, safe processing on retries, classifications, and period calculations. Connect the reviewed Home account scopes, Log spend screen, and record correction to persistent records. Keep the dedicated transaction ledger separate from the remaining UI sample provider. Replace the development storage/session boundary before using real financial records.

Connect supported bank SMS to records and visible totals. Route ambiguous account or purpose to review. Handle repeated message delivery without duplication and preserve corrections. Make permission refusal and incomplete coverage understandable.

Exit evidence: unverified or signed-out users cannot access real records through navigation or direct routes, and one user cannot read another user’s local records. On a physical Android device, a supported completed-payment SMS creates exactly one entry and updates the right account and period. Reprocessing does not change the total. A transfer to self, failed payment, and pending payment do not become spending. Cash entry and corrections update totals correctly. Offline records survive an app restart.

## Phase 2: complete financial behavior and reconciliation

Ship the Home daily-statement upload shortcut's file flow. Let the user select one bank account and India-calendar date, choose a supported daily transaction statement, and review extracted rows before applying them. Use this during setup to backfill pre-installation history and later to repair a day with missing or incorrect SMS records. Start with selected bank CSV exports; qualify PDF formats separately.

Show added, matched, conflicting, and unresolved transactions with the expected change to that day's totals. Merge confirmed results into history using payment time. Re-uploading a file or importing a day already covered by SMS must not double count. Preserve user corrections and require review for uncertain matches. Describe day reset as reconciliation: do not wipe cash, other accounts or dates, or existing records absent from the file. Proposed replacements or exclusions need explicit confirmation and preserved history.

Add supported statement imports, previews, duplicate matching across sources, and reconciliation review. Expand financial cases to linked refunds, reversals, credit-card repayments, shared purchases, reimbursements, and income confirmation. Add category and recipient breakdowns. Connect the reviewed Budgets screen to classified spending with separate income and limit values. Define refund, period, account-scope, and overlapping-category rules before calculating budget progress. Implement payment-reminder scheduling only after its permission, recurrence, timezone, and paid-state rules are agreed.

Keep fallback AI extraction behind a feasibility check. A failed parser must leave a usable correction path even when no suitable model is available.

Exit evidence: repeated and overlapping daily imports do not double count. Pre-installation spending appears on its original payment dates. A missed-SMS day can be repaired after review without losing manual cash entries or user corrections. Cancelling a preview leaves records unchanged, and failed processing leaves no partial import. SMS and statements can refer to one transaction. Corrections survive later imports. Uncertain matches remain reviewable. Cross-period refunds, partial reversals, shared purchases, account ambiguity, and reporting boundaries have explicit expected results.

## Phase 3: qualify detection and protect records

Expand the bank fixtures and physical-device tests. Check permission revocation, app restart, background restrictions, historical ingestion, and recovery after interruption. Make SMS reliability limitations visible. Avoid promising behavior that Android does not permit in every app lifecycle state.

Implement and verify encrypted backup/export and restore, deletion, source retention choices, and optional app locking before relying on real testers' long-term records. Resolve how a deleted record is treated during later reprocessing. Check restore compatibility and duplicate prevention.

Exit evidence: the predeclared detection thresholds are met for advertised coverage. Backup restores the expected financial records and corrections. Deletion behaves as documented. No raw financial sources leave the device without the agreed consent. Document remaining device restrictions.

## Phase 4: add insights, optional AI, and voice

Connect the reviewed Analytics and AIdvice screens to deterministic spending comparisons and recurring or unusually large spending candidates. Define savings-goal targets, manual contributions, spending limits, and consented habit-notification rules before implementing them. Automatic money movement is outside this plan. Add optional cloud explanations using the approved summary fields and consent boundary. Test unsupported claims, malicious text in source data, missing coverage, and disabling cloud AI.

Evaluate on-device models for transaction drafts and parser fallback without assuming free operation or acceptable phone performance. Add the narrowly scoped automatic category and recipient-label setting, history, and undo. Add voice drafts only after speech privacy and device feasibility are resolved.

Exit evidence: numerical claims match computed data, disallowed fields do not enter cloud requests, model output cannot bypass record-change permissions, and automatic changes can be undone. Voice requires confirmation and has a typing fallback.

## Phase 5: prepare public distribution

Complete store declarations and review requirements, privacy disclosures, supported-format documentation, and a device-based release check. Check that permissions are proportional to the shipped functionality and that marketing matches demonstrated coverage.

Exit evidence: distribution approval where required, a reproducible release build, verified permission and recovery flows, and an explicit known-limitations list. Public launch depends on this evidence; internal SMS-first testing begins much earlier.

## Planning deliverables before coding

- A transaction and evidence model covering lifecycle states, corrections, matching, and reporting rules.
- A native SMS integration design, platform test plan, and dated store-policy verification.
- Initial banks, statement formats, consented fixtures, and numerical acceptance criteria.
- Local storage, encryption, backup, restore, deletion, and source-retention designs.
- Home, account selection, cash entry, and review flows with acceptance scenarios.
- Separate task estimates and dependencies for each phase. Do not assume AI or speech feasibility when estimating the core release.

Each phase gets a detailed implementation plan before its work starts. No dates or effort estimates are committed by this document.
