# Pending decisions and setup

## Email OTP delivery beyond the test account

Supabase Auth with Resend SMTP is connected. The user configured the templates and email settings. A real test code was delivered and verified, the session was validated with Supabase, and local sign-out cleared that test session.

Delivery currently uses `onboarding@resend.dev` and is restricted to the email associated with the Resend account. The user plans to buy a domain. Before inviting other testers, verify an owned sending domain, change the SMTP sender address, and check delivery limits and abuse controls. Keep the Resend API key in Supabase SMTP settings, not the client app. See [email-auth-setup.md](docs/email-auth-setup.md).

## Authentication and storage qualification

Browser email request, code entry, Home, Settings identity, and session restoration were exercised. Browser logout was issued and the URL returned to onboarding, but final visual confirmation was limited by stale native accessibility output. Check signed-out navigation manually. Physical Android session, foreground/background, expiry, and logout qualification remains pending. Native sessions use SecureStore; web sessions use tab-scoped sessionStorage. The app requires online validation when restoring access. Recovery, email changes, and broader offline behavior need decisions before release.

Financial records remain in unencrypted development storage, separated by verified user ID. Use synthetic data until production storage protection is implemented. The legacy shared sample ledger is preserved separately and is not assigned to a user automatically. Cross-window and native background-writer behavior remain unqualified.

The previous mobile OTP provider research no longer blocks the selected email flow. See the [implementation plan](docs/implementation-phases.md) for the remaining phases.
