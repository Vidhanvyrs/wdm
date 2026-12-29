# WDM Spend Manager · Android acceptance guide

Use synthetic data on a dedicated emulator. Keep your existing device for upgrade checks only. Never clear its storage, uninstall WDM or restore over it. Record the commit, Android API, emulator or device model, time zone, test ID, expected result and actual result. Redact addresses, codes, passphrases and statement contents from screenshots.

## A. Install and sign in

1. In Android Studio open Device Manager, create a Medium Phone with a Google APIs image (API 37 was used for development), start it and unlock it. Keep only the target test device connected. Use Android Studio's Terminal at the repository root. Follow [Android prerequisites](../android-baseline.md) and [email setup](../email-auth-setup.md). Use JDK 17 and a working Android SDK.
2. On a fresh checkout run the following. Keep an existing local environment file. Set only the Supabase URL and publishable key in it. If the generated Android directory already exists, refresh its manifest using the prebuild command below. Expo Go lacks the native ledger.

~~~sh
npm --prefix frontend ci
(cd frontend && npx expo prebuild --platform android --no-install)
npm run android
~~~

3. Wait for Metro. Check welcome artwork, back navigation, text scaling and keyboard dismissal on a small screen. Confirm signed-out users cannot open History. Request a code at the authorized test inbox, enter one incorrect code, then the correct code. Check error recovery and resend cooldown. Avoid repeated requests. With networking disabled a new request should fail without signing in. Restore connectivity.
4. Relaunch without clearing storage. Expect the same account. After B, sign out and confirm Back cannot reopen data. When the sender domain is ready, repeat with a second controlled mailbox. Neither account should see the other's entries, budgets, reminders, inbox or backup. Switch back to verify persistence. See [two-user checks](../implementation-decisions/issue-7-sending-domain.md).

## B. Accounts, spend and corrections

1. In Settings add a Bank account called QA SBI with bank name SBI and suffix 0011. Add an unrelated bank with another suffix to verify free entry. Try a three-digit suffix and a duplicate. Check validation and ambiguity handling. Switch between Cash, QA SBI and All accounts + cash. Reopen Settings after restart and check the selection.
2. Select QA SBI. Note the daily and monthly totals. Home → Add spend → top-right options. Enter Example Lunch, 125.50, QA SBI, Food & drinks and a time earlier today in India. Tap Done. Check the summary and tap Log spend once. Expect one History item and a ₹125.50 increase for QA SBI and All, with Cash unchanged. Test keypad decimal, backspace, zero and invalid dates. No payment should be initiated.
3. In History filter by account and manual source. Search for Lunch. Open the entry, change it to ₹100 and add a note. Verify edit history, payment time, source and a ₹25.50 reduction. Mark pending, then completed. Only completed spending contributes. Compare payment and detection ordering. Change the date across an India midnight and check both periods. Restore today's date.
4. Add a separate ₹10 entry and edit it into a completed credit refund linked to Lunch. Confirm ₹100 gross, ₹10 refund and ₹90 net for these two entries. Check unclassified, own transfer and income separately. None should increase spending. Archive the unrelated account and verify its prior history is preserved. Use sample history only in a disposable workspace.

## C. Recover a missing day

1. Drag [recovery.csv](recovery.csv) onto the running emulator or use Device Explorer to upload it to Download. In Home choose Upload daily bank statement, QA SBI and 2026-12-01. Choose CSV. Expect three rows, leaving the next day out. Cancel and verify no history change.
2. Reopen. Mark the two debits spending and the credit income. Include each. Confirm the displayed increase of ₹62.34, then save. Check ₹200 income, payment times and historical ordering. Compare the correct period, since an older day may be outside current charts. Correct Cafe to ₹11 and reimport the original. Imported rows must stay excluded and ₹11 must remain.
3. Repeat for 2026-12-02. First manually log ₹9 at 09:45 IST for Another day on QA SBI. A possible match should remain excluded. Only confirm a separate payment for a genuinely distinct test event. Try two equal debits with different times within one file. Review the second after selecting the first. A rejected save must leave no partial records.
4. Change 0011 to 0012 in a copy and check rejection. Try a missing time, two nonzero money columns, a blank day, a PDF, a CSV over 1 MB and a day with 101 rows. Date-only rows need a confirmed payment time. Repeat with separate ICICI, Axis and HDFC Bank accounts using their test suffixes. These checks cover the common CSV layout. Actual bank export versions and PDFs remain unqualified.

## D. Android SMS experiment

For the separate WDM Trial APK, use the [phone guide](phone-trial.md). This section is for the Expo development build.

Use only an emulator. These synthetic messages do not exercise real banks. With QA SBI selected, open Home → SMS detection. Decline, verify a clear status and check manual entry remains available. Enable again and grant SMS access. If Android stops prompting, use App info → Permissions → SMS. Run from Terminal with the SDK platform-tools directory on PATH. Substitute the actual emulator serial.

~~~sh
adb devices
adb -s emulator-5554 emu sms send 5551234 'SYNTHETIC TEST ONLY | SBI | purchase | INR 18.75 | account XX0011 | debit | completed | Example Books | paymentTime=2026-12-01T03:30:00.000Z | ref=QA001'
~~~

1. Wait several seconds. Check History for one Example Books payment at 09:00 IST on 1 December and a separate read time. Only that account and reporting period should increase by ₹18.75. Correct it to ₹17. Repeat the command, then try while Home is backgrounded. Reopen and confirm one corrected record. A second identical suffix may require assignment.
2. Change the reference and use suffix 9999 with no matching account. Expect review and no confident total. Change sender to 5550000. Expect no new row. Use another reference with a matching account and the amount of a manual payment on that day. Expect an unclassified possible duplicate.
3. Revoke SMS permission in App info. Reopen the test panel and check the warning. Disable tracking. Confirm no import from new messages. Separately record behavior after swiping away, cold start, reboot and force-stop. Relaunch after force-stop. Missed messages may require CSV recovery. Repeat on stock and OEM test devices before claiming reliability. Do not use private messages.

## E. Analytics, plans, insights and reminders

- **Analytics** — Compare This week, Last week and This month with History under the same scope. Check India Monday boundaries, the previous period, empty periods, gross charts and net category and recipient amounts after refunds. Switch to income and verify transfers stay excluded. Change a transaction and revisit both Home and Analytics.
- **Budgets** — In a fresh scope set planned income to ₹1,000, monthly limit to ₹100 and Food & drinks to ₹80. Add a completed ₹120 food purchase. Expect 120% overall and 150% category usage. Edit to ₹40 for 40% and 50%. Check income remains unchanged. Try negative input, unset overall with zero, switch account, restart and check persistence. Plans repeat monthly.
- **AIdvice** — Add three purchases for Example Club seven days apart ending yesterday, ₹20, ₹20 and ₹50. Choose Bills for the first two and Other for the last. Expect recurring and unusually large hints and a Bills suggestion. Review latest entry, exit without saving and confirm Other remains. Apply manually and inspect history. Text entered as a recipient must remain plain text.
- **Reminders** — Open the Home bell, reject yesterday and a blank title. Save tomorrow's Test bill, decline notifications and check the in-app list after restarting. Grant notifications in Android settings, return, reschedule and check the previous time does not alert. Check a background reminder at 09:00 IST, including with a non-India device time zone. Only generic text should appear. Remove another reminder and check it does not fire. Check revocation and restart. No transaction should be created. Record late, missing or duplicate delivery. Habit switches are previews.
- **Voice** — Add spend → options. Read the disclosure. On a device where you consent to the speech provider, tap Allow speech and dictate. Say “Paid 200 rupees to Ravi”. Check both fields, correct them and confirm account, category and time. Done alone must leave History unchanged. Tap Log spend to save. Try Back, denied microphone, offline recognition, noise, unsupported language and incomplete phrases. Typed entry must remain available. Check all recognized text before saving.

## F. Backup, deletion and failure tests

1. On Android 26+ use Settings → Encrypted backup. Try a short passphrase, cancel folder selection, then use a unique passphrase of at least 12 characters and a dedicated writable subfolder. Verify a .wdm file is created. Keep it off Git. Export CSV is a separate web preview feature.
2. Sign into a second empty test emulator with the same identity. Copy the encrypted file there. Try a wrong password and a damaged copy. Check the workspace remains empty. Restore the intact original. Compare accounts, edits, source references, plans and reminders. A second restore into a populated workspace must fail. Test an interrupted restore on disposable data and check the ledger is entirely old or entirely restored.
3. Cancel individual deletion first. Confirm deletion of QA001 on the disposable emulator, replay the same test after enabling SMS and verify no reappearance. In Settings → Reset data, dismiss without confirming and verify records remain. **Only on a disposable profile**, confirm deletion. Expect default Cash, no financial records or pending test messages and disabled tracking. Full reset removes replay fingerprints. External files, the Android SMS inbox and the Supabase identity remain. Remove test backup copies manually.

## Automated verification

Run from the repository root after setup. The explicit instrumentation class avoids a startup timeout during unfiltered discovery observed on API 37. The test APK uses its own storage.

~~~sh
npm run check
npm --prefix frontend run format:check
node --test tests/*.test.mjs scripts/*.test.mjs
(cd frontend && npx expo export --platform android)
(cd frontend/android && ./gradlew :app:assembleDebug :wdm-ledger:assembleDebugAndroidTest)
adb install -r frontend/modules/wdm-ledger/android/build/outputs/apk/androidTest/debug/wdm-ledger-debug-androidTest.apk
adb shell am instrument -w -e class wdm.ledger.LedgerStoreTest wdm.ledger.test/android.test.InstrumentationTestRunner
~~~

Repeat the last command to check restart persistence. For each failure record the step, observed behavior and reproducible synthetic input. Keep device evidence distinct from automated passing results.
