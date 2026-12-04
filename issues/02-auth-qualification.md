# Qualify email login and session boundaries on Android

Phase: 0
Area: backend
Priority: P0

## Outcome and acceptance checks

Email delivery, provider verification, browser login, Settings identity, and reload restoration have been exercised. Complete the session and access checks, including final signed-out visual confirmation. Native tokens use SecureStore and web tokens use tab-scoped sessionStorage.

- [ ] Verify correct, wrong, expired, and replayed codes; resend cooldown; provider rate limits; and recoverable delivery failures.
- [ ] Check native restart, foreground/background, expiry, offline restore, logout, and direct navigation to protected screens.
- [ ] Verify two separate test identities cannot see each other's local records. Testing beyond the Resend account needs the sending-domain issue first.
- [ ] Confirm that changing sessions cannot reset a valid tab unexpectedly or publish a stale prior-user storage response. Keep OTPs and session tokens out of logs.

## Dependencies

- `android-baseline`
