# Android email and session qualification — issue #3

Issue: https://github.com/Vidhanvyrs/wdm/issues/3. The owner confirmed the available native checkpoint and authorized continuation to #4. Individual case details were not supplied; two-recipient acceptance remains blocked on #7. #2 was accepted and published in commit 344ea80.

## Scope and expected behavior

Supabase verifies email codes and sessions. Automated tests use a controlled provider; they do not establish actual email delivery, provider single-use/expiry enforcement or live rate limits. SecureStore chunk round trips were included in the accepted baseline. Cold-start session restoration requires online provider validation. An already validated session stays open through a transient foreground network failure only until its existing expiry; a reconnect banner offers retry. Definitive rejection or expiry blocks financial content. No tokens, OTPs or raw provider errors are logged.

Two test identities are covered at the local repository boundary. Native switching between two actual email identities is pending and currently blocked by #7 until a second recipient can receive codes. Never substitute a fake verified identity or bypass the guard to perform this test.

## Start in Android Studio

1. Open Android Studio → Tools → Device Manager and start your existing emulator.
2. From the repository root run `npm run android`. Keep Metro running. If another Metro owns port 8082, reuse it or stop its terminal before starting a replacement. Use only synthetic financial entries.
3. Keep a private record of PASS/FAIL/BLOCKED per case below. Share errors without OTPs, email contents, tokens or private financial records.

## Native acceptance cases

| Case | Steps | Expected result |
| --- | --- | --- |
| A — successful sign-in | Sign out if needed; enter the configured Resend test recipient. Request a code, then enter the latest code privately. Open Settings. | Home opens only after verification; Settings identity matches the signed-in email. |
| B — wrong code and recovery | Sign out, request a fresh code, enter one deliberately incorrect six-digit code once. Then enter the correct latest code. | Incorrect attempt stays on verification with a useful error; the correct code can recover. Do not keep guessing. |
| C — resend cooldown | After a successful code request, inspect Resend immediately; wait for the displayed countdown and resend once. | Immediate resend is disabled/rejected; after cooldown a new request is possible. Verify the newest code. |
| D — consumed-code replay | After a successful login, sign out. Request a new code, then enter the previously consumed code once; finally use the new code. | Old code cannot establish access; latest valid code recovers. Never share either code. |
| E — expired code | Check the project's existing OTP expiry in Supabase Auth settings without changing it. Request a code and wait beyond that expiry. Enter it once, then request and verify a fresh code. | Expired code is rejected; fresh code works. Record the configured duration and result only. |
| F — foreground and navigation | Signed in, open Analytics or Budgets; press Android Home, wait briefly, then reopen WDM from recents. Repeat with an unsaved transaction edit. | Active tab and unsaved form remain in place while the session is valid; no unexplained jump to Home. |
| G — temporary loss of connectivity | While signed in with an unexpired session, turn off emulator internet, background and foreground WDM. | Existing workspace remains, reconnect banner appears after the request timeout. Restore internet and tap Retry sign-in check; banner clears without losing the tab/form. An already expired session must instead block access. |
| H — restart online | Close WDM from recents and reopen with internet available. | Provider validates the stored session, correct identity and synthetic records restore. |
| I — restart offline | With a previously signed-in session, close WDM, disable internet and reopen. | If JavaScript loads, financial screens remain behind the session-check error and retry action. Restore internet and retry to recover. If debug Metro/bundle loading fails first, record BLOCKED rather than treating that as auth evidence; a bundle-capable build is needed to finish this case. |
| J — logout and direct routes | Sign out. Press Android Back. Then use the deep-link commands below for Home and History. | No usable financial screens or previous-user records. Direct protected routes redirect to login. |
| K — session expiry | Keep the app offline through the existing session's natural expiry (record the configured token lifetime privately). Return to WDM. Restore internet and retry. | Financial screens are blocked once validation observes expiry. A valid provider refresh may restore access online; otherwise sign-in is required. Do not change shared production lifetimes to shorten this check. |
| L — two identities (blocked by #7) | Once two recipients are supported: user A adds an identifiable synthetic spend; sign out, sign in as B and inspect Home/History/Settings. Add B's own synthetic record, then switch back to A. Repeat with a background/reopen during switching. | B never sees A's records or profile; A's records return only under A. No shared legacy samples are silently attached. |

Run protected-route checks from a separate terminal on macOS (app and emulator already installed):

```sh
"$HOME/Library/Android/sdk/platform-tools/adb" shell am start -W -a android.intent.action.VIEW -d 'wdm:///home' com.wdm.app
"$HOME/Library/Android/sdk/platform-tools/adb" shell am start -W -a android.intent.action.VIEW -d 'wdm:///history' com.wdm.app
```

If the SDK is installed elsewhere, use its platform-tools/adb path. Deep links contain no credentials. A transient loading gate is allowed; financial content must not appear before validation.

## Provider failure evidence

Do not deliberately flood live OTP requests. Cooldown, rate-limit statuses/codes, SMTP failure and recovery are exercised with controlled provider failures in `tests/auth.test.mjs`. If a live send failure occurs, record the time and sanitized error code/status from Supabase Auth logs and Resend delivery logs. The generic app message alone cannot identify its cause. The previous send-failure report was not root-caused; successful issue-2 acceptance does not establish why it occurred.

Report A–L as PASS, FAIL or BLOCKED, noting the emulator/API and case details. #3 stays open until applicable native/provider checks are evidenced; the multi-recipient limitation must be resolved through #7 before claiming full qualification.
