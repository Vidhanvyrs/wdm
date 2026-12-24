# Set up email OTP delivery

The approved flow is email address, emailed code, then Home. Use Supabase Auth for verification and sessions, with Resend custom SMTP for delivery. The app now sends and verifies real codes through Supabase. The static preview code has been removed. The user configured SMTP, both code templates, and email settings. A test code was delivered, verified, checked with Supabase getUser, and its session signed out successfully. Browser checks also reached Home and Settings after a real code, and restored the signed-in Settings route after reload. Browser logout was issued and navigated to onboarding; the native accessibility tree did not reliably refresh afterward, so final signed-out visual confirmation remains a manual check. Physical Android checks remain separate.

## Configure the providers

1. Create a Supabase project for WDM. Enable email authentication and new-user signup.
2. For testing without a domain, use sender `onboarding@resend.dev` with sender name WDM Test. Delivery is restricted to the email associated with the Resend account. For other users, verify an owned sending domain using DNS records and use a sender under it.
3. In Supabase Auth custom SMTP settings, enter host `smtp.resend.com`, port `465`, username `resend`, and the Resend API key as the SMTP password. Enter your verified sender address and sender name.
4. Change the authentication email template to include `{{ .Token }}` so users receive a code rather than only a magic link. Configure a six-digit code to match the UI. Set a short expiry and review resend, verification, and abuse limits before live delivery.
5. Put the project URL and publishable key in `frontend/.env.local` under `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Restart Expo after changing them. Do not use the NEXT_PUBLIC variable names from Next.js examples.

Keep the Resend API key inside Supabase SMTP settings. Do not paste it into chat or put it in the mobile bundle. Supabase service-role keys, secret keys, database passwords, and OAuth client secrets are not required for this client integration.

The implemented auth controller sends codes, verifies them with Supabase, enforces a client resend cooldown, restores sessions with remote user validation, and signs out this installation. Supabase enforces the actual verification and send limits. Native tokens use Expo SecureStore with chunked writes; web tokens use tab-scoped sessionStorage and are JavaScript-accessible. Closing the web tab ends that tab session. Restoring access requires an online provider check.

Financial routes do not mount their content until signed in. Local development ledger keys contain the verified Supabase user ID. The former shared sample ledger is left untouched and is not auto-migrated into any account. Logout hides records without deleting them. Financial storage is still unencrypted and restricted to synthetic testing until the production storage work is complete. This account separation does not provide encryption or protection against a compromised browser or device.

Run `npm run test:auth` for auth and storage-contract tests. The HTTP route checker checks signed-out loading gates, not authenticated screen interactions. Physical-device secure storage, lifecycle, and end-to-end session tests remain outstanding.

## References

- [Resend Supabase SMTP integration](https://resend.com/docs/send-with-supabase-smtp)
- [Supabase passwordless email authentication](https://supabase.com/docs/guides/auth/auth-email-passwordless)

## Android qualification

See [the issue-3 test procedure](auth-qualification.md) for native restart, offline access, expiry, resend, replay, logout and identity-switch checks. Cold starts still require remote validation. During a transient foreground failure, an already validated, unexpired workspace stays mounted with a reconnect/retry banner; expiry or definitive provider rejection blocks financial screens. Multi-recipient native testing remains blocked on the sending-domain setup in #7.
