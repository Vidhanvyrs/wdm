# [Issue #6](https://github.com/Vidhanvyrs/wdm/issues/6) — account setup

## 27 December 2026

Start new ledgers with Cash and allow any bank name. Keep the existing Settings flow so cash-only users can skip setup. Preserve old IDs and corrections, marking unconfirmed legacy entries for review instead of deleting or inferring ownership. Match evidence only against a unique confirmed account. No bank connection, credentials or service cost.

SettingsScreen now collects nickname, free-text bank name, Bank or Card type and exactly four digits. Cash and All accounts + cash remain available. Active nicknames must be unique so manual selection is clear. Names with more than four digits are rejected to reduce accidental storage of account numbers. Home shows the preferred scope. Selecting a scope changes the view only. Manual entry still defaults to Cash.

ledger.mjs keeps the existing schema readable with optional bankName for legacy entries. Legacy names may have been edited by the user, so existing accounts remain visible with Review details until saved. matchAccount returns null on unknown or ambiguous evidence and excludes unconfirmed or archived results. SMS integration is pending #8/#9. The explicit sample action in repository.mjs uses a separate Sample bank. Samples still affect combined totals when deliberately loaded. Settings labels today's net spending separately from balances and income.

All 34 Node tests passed including restart, suffix collisions, archive, older records and sample isolation. Cleanup, lint, formatting, whitespace checks and the Android Hermes export passed. No native dependencies changed. Android UI acceptance is pending.

## Android Studio checks

1. Start the emulator in Device Manager and run npm run android at the repository root. Keep existing data. A new workspace starts with Cash. On an existing one, check that previous records remain and older bank entries show Review details.
2. In Settings → Add account, try saving with an empty bank or three digits. Expect validation. Enter Everyday, Local Cooperative, Bank and 0012. Save and tap Everyday. Home should show that account.
3. Add a second account called Bills with the same bank and digits. Expect a warning. Both accounts should remain selectable by nickname. Reusing Everyday should be rejected.
4. In Add spend explicitly select Everyday and log a synthetic ₹12.34. Verify the increase under Everyday and All accounts + cash, with no increase under Bills or Cash.
5. Rename Everyday to Daily via Manage account. Select Daily, force-stop WDM in Android settings, reopen online and verify the name, selection and entry.
6. Archive Daily and confirm. Home should fall back to Cash. Check History for the original entry and verify Daily is absent from new spend choices. Do not reset the workspace.

The owner confirmed the Android checkpoint on 27 December 2026 and requested continuation to #7.
