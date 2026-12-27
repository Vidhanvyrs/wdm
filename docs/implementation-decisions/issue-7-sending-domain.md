# [Issue #7](https://github.com/Vidhanvyrs/wdm/issues/7) — Email delivery

## 27 December 2026

Keep Resend SMTP in Supabase. The existing setup delivered to the test mailbox. Changing the sender there avoids a client release and exposing credentials. An owned sending subdomain can separate authentication mail from other mail. No domain or DNS provider is recorded in the workspace. No DNS, sender or billing changes have been made.

The 12 local authentication tests passed, including simulated delivery failure, retry and throttling. A source search found no Resend key pattern or Supabase secret key in frontend/src or frontend/app. This does not verify deployed settings.

## Provider checks before expanding access

1. Add the selected sending domain in [Resend](https://resend.com/docs/dashboard/domains/introduction). Copy the exact SPF and DKIM records supplied for it into DNS. Preserve existing inbound mail settings. Wait for verified status.
2. Record the prior sender address. In [Supabase custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp), use a sender on the verified domain. Keep the credential server-side. Check both new-user and returning-user templates deliver six-digit codes. Restore the previous sender if the original mailbox stops working.
3. Compare the project's [Auth limits](https://supabase.com/docs/guides/auth/rate-limits) with the Resend account's remaining daily and monthly allowance. Record actual limits, expiry and resend interval before inviting testers. The app's one-minute cooldown cannot enforce server quotas. Monitor failures, bounces and abuse. Test any CAPTCHA configuration end to end before enforcement.
4. Passwordless recovery depends on mailbox access. Change email on the verification screen changes the pending login address only. WDM has no verified account-email change or lost-mailbox recovery flow. A different login must never inherit another identity's ledger.

## Android Studio acceptance after verification

1. Launch the existing emulator via Device Manager and run npm run android. Use two controlled inboxes A and B. Keep A as the returning user and start B as a new user.
2. Sign in as A, record a synthetic spend and log out. Request a code for B. Confirm the sender, delivery and verification. Check Settings shows B and History excludes A's spend.
3. Add a different synthetic entry for B. Log out and sign back in as B to verify returning delivery and persistence. Switch back to A and verify only A's entry appears. Record the outcome for issue #3 case L.
4. While signed out, disable emulator network and request a code. Confirm access stays blocked. Restore connectivity and retry after cooldown. Record any actual SMTP rejection separately using sanitized status and time only. An offline attempt checks client recovery only.

Live DNS, provider limits, delivery and identity switching remain pending. Keep codes and inbox addresses out of the issue.

The owner confirmed that the domain purchase is pending. Keep the test sender restricted until these checks pass.
