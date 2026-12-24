# WDM Spend Manager issue index

GitHub Issues is the source of truth for task status, ownership, and blocking dependencies. These local files capture the initial scope. Update the GitHub issue when work or decisions change; do not treat this table as a live status board.

[Overall roadmap](https://github.com/Vidhanvyrs/wdm/issues/1) · [All GitHub issues](https://github.com/Vidhanvyrs/wdm/issues) · [Phase plan](../docs/implementation-phases.md)

## Pick the next task

Start with the Android baseline once the user finishes Android Studio emulator setup. Bank-fixture planning and ledger-backed Analytics can progress independently while setup is pending. Authentication is connected for one Resend test recipient; public delivery and native qualification remain open. Do not start another implementation increment without the user's direction.

| Phase | Area | Scope | GitHub |
| --- | --- | --- | --- |
| 0 | android | [Build and run WDM in Android Studio](01-android-baseline.md) | [#2](https://github.com/Vidhanvyrs/wdm/issues/2) |
| 0 | backend | [Qualify email login and session boundaries on Android](02-auth-qualification.md) | [#3](https://github.com/Vidhanvyrs/wdm/issues/3) |
| 0 | research | [Define supported bank fixtures and detection acceptance targets](03-sms-fixtures.md) | [#4](https://github.com/Vidhanvyrs/wdm/issues/4) |
| 1 | security | [Protect local financial storage and define processing ownership](04-protected-ledger.md) | [#5](https://github.com/Vidhanvyrs/wdm/issues/5) |
| 1 | frontend | [Replace sample bank accounts with guided account setup](05-account-setup.md) | [#6](https://github.com/Vidhanvyrs/wdm/issues/6) |
| 1 | backend | [Enable email delivery beyond the Resend test account](06-sending-domain.md) | [#7](https://github.com/Vidhanvyrs/wdm/issues/7) |
| 1 | backend | [Parse supported bank messages into reviewable transaction evidence](07-bank-parsers.md) | [#8](https://github.com/Vidhanvyrs/wdm/issues/8) |
| 1 | android | [Connect Android SMS ingestion to records and Home totals](08-sms-ingestion.md) | [#9](https://github.com/Vidhanvyrs/wdm/issues/9) |
| 2 | frontend | [Implement daily bank-statement selection and extraction preview](09-daily-import.md) | [#10](https://github.com/Vidhanvyrs/wdm/issues/10) |
| 2 | backend | [Reconcile daily imports with SMS and manual records](10-reconciliation.md) | [#11](https://github.com/Vidhanvyrs/wdm/issues/11) |
| 2 | frontend | [Connect spending analytics to the transaction ledger](11-analytics.md) | [#12](https://github.com/Vidhanvyrs/wdm/issues/12) |
| 2 | frontend | [Persist budgets and calculate progress from actual spending](12-budgets.md) | [#13](https://github.com/Vidhanvyrs/wdm/issues/13) |
| 2 | frontend | [Define and implement user-controlled payment reminders](13-reminders.md) | [#14](https://github.com/Vidhanvyrs/wdm/issues/14) |
| 3 | android | [Qualify SMS reliability across Android devices and lifecycle states](14-detection-qualification.md) | [#15](https://github.com/Vidhanvyrs/wdm/issues/15) |
| 3 | security | [Implement encrypted backup, restore, and deletion controls](15-backup-deletion.md) | [#16](https://github.com/Vidhanvyrs/wdm/issues/16) |
| 4 | backend | [Add evidence-based insights and consented AI drafts](16-ai-insights.md) | [#17](https://github.com/Vidhanvyrs/wdm/issues/17) |
| 4 | frontend | [Add editable voice drafts for manual spending](17-voice-entry.md) | [#18](https://github.com/Vidhanvyrs/wdm/issues/18) |
| 5 | release | [Prepare a truthful and reproducible Android release](18-release.md) | [#19](https://github.com/Vidhanvyrs/wdm/issues/19) |

## Maintain the backlog

Edit a scope file and its metadata in backlog.json before publishing a new task. List dependencies before their dependents. Run `node scripts/publish-issues.mjs` to validate local tasks. Run `node scripts/publish-issues.mjs --publish` to create missing GitHub issues, apply phase/area/priority labels and native dependencies, and refresh this index. Stable task markers prevent duplicate creation. Existing task bodies and statuses are preserved. The generated section of the roadmap issue is refreshed without replacing human notes.

## Android baseline follow-up

- [#20: Dependency exposure and compatible upgrades](https://github.com/Vidhanvyrs/wdm/issues/20), discovered during #2. See [scope](android-dependency-follow-up.md).
