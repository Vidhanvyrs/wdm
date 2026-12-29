# Android phone trial

## Pick the right app

| App | Intended use | SMS |
| --- | --- | --- |
| WDM Trial, com.wdm.app.trial | Standalone APK with a bundled app, separate login and storage | Opt-in detection of selected incoming bank alerts |
| WDM Spend Manager, com.wdm.app | Expo development launcher for UI and code changes | Synthetic emulator messages only |
| Ordinary production configuration | Release preparation only | No receiver |

This is an experimental private build. Sender names can be spoofed. Check results against the original transaction. No payment is made and no bank credentials are needed. Use a test device and avoid relying on these totals for financial decisions.

## Install and test

1. Install only WDM-Trial.apk from the local build on your own Android device. If using Android Studio, connect the phone, allow USB debugging and run the commands below from the project root. Replace DEVICE_SERIAL with the phone's serial. The APK runs without Metro or a USB cable. Internet is needed to verify your email session.

~~~sh
adb devices
adb -s DEVICE_SERIAL install -r frontend/android/app/build/outputs/apk/WDM-Trial.apk
~~~

2. Open **WDM Trial** and sign in with the authorized test mailbox. This app has independent data. In Settings add a Bank or Card with the matching bank name and four digits printed in the SMS. Use SBI, HDFC Bank, ICICI Bank or Axis Bank. Use a nickname, never the full number. Choose All accounts + cash for your first test.
3. Open **Home → SMS detection**. Read the disclosure. Decline once to verify manual spending still works. Tap **Enable bank SMS** and grant Android permission to try automatic tracking. Only new alerts are eligible. Android or the installer may restrict this permission. If unavailable, check App info → Permissions → SMS. Do not disable device security or make WDM the default messaging app.
4. Note the Home total. Wait for a normal purchase you were going to make anyway. Open **History**, select all accounts and the SMS source. Check after several seconds, or reopen WDM after background delivery. A recognized, timestamped purchase with a reference and matched account should appear once. Compare the recipient, amount, payment time in India, receipt time and total for the correct period.
5. Look in review for ambiguous debits and incomplete matches. Edit the payment time, classification or account only after verifying it. Date-only messages are excluded from spending until the time is supplied. Generic UPI transfers need classification. No complete debit, recognizable sender, currency amount or four-digit masked account may mean no entry. Use manual entry or CSV for misses.
6. Edit a saved entry and restart. Check the correction persists. Repeat the delivery check with WDM backgrounded. The receiver queues up to 32 encrypted candidates until the signed-in ledger runs. Android force-stop, revocation or a full queue can cause missed messages. No old inbox messages are scanned.
7. Select **Disable SMS** and revoke the Android permission when done. Check that later messages create no entries. Local reset removes that login's pending queue and records. Preserve your backup before resetting.

## Parser scope

The native filter checks SBIINB, SBIPSG, SBIUPI, SBIBNK, HDFCBK, HDFCBN, ICICIB, ICICIT, AXISBK and AXISIN, optionally with a two-letter routing prefix and a T or S suffix. No live sender has been certified. For a missed format, record the sender header and a rewritten example with fictitious names, amounts, dates, references and digits, preserving the original punctuation. Never provide a screenshot of your inbox, OTP or identifying payment data.

## Rebuild on the Mac

After [Android setup](android.md), run these independently from the root.

~~~sh
npm run android:trial
npm --prefix frontend run android -- --device
npm run android:dev
~~~

The first command generates the private APK. Keep the .wdm-private directory private. Transfer only the APK. Reuse the original local signing files for future upgrades. The second command installs the Expo development app and starts Metro. Use the third command for subsequent Metro sessions, on a trusted network. Select WDM Spend Manager when opening its QR link. Use synthetic data in the development client. Rebuild after changing native code or configuration.
