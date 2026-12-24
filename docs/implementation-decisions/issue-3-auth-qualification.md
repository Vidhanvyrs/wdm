# Authentication and session qualification

Issue: https://github.com/Vidhanvyrs/wdm/issues/3

## Outcome and decisions before coding — 24 December 2026

Qualify email OTP and session boundaries after the owner accepted Android baseline #2. Add deterministic provider/storage tests for delayed responses, provider failure recovery, foreground checks, expiry, and isolation. Do not send live emails or change Supabase configuration during automated tests.

Retain remote validation for cold-start restoration: offline restart must not grant access from cached identity alone. An already remotely validated, unexpired workspace may survive a transient network failure during foreground validation, with a visible reconnect error; an expired session or a definitive provider rejection must block financial screens. This avoids discarding an active form/tab on temporary connectivity loss without introducing offline cold-start access.

Invalidate in-flight authentication actions when the session changes or the controller stops. A late verification/send response must not revive signed-out state. Provider messages remain private; classify only safe error categories for the UI and cooldown. Keep two-user local records scoped by verified identity, without migrating shared samples.

Alternatives: clearing every session on a transient foreground failure resets valid navigation/forms; trusting cached sessions on cold start broadens offline access without provider verification. Neither fits the existing validation boundary. Exhaustive live SMTP/provider rate-limit and two-recipient tests cannot be simulated into production evidence; record them separately as pending owner/provider checks, with #7 blocking multi-recipient delivery.

## Verification

Implemented in `frontend/src/auth/controller.mjs` and `frontend/src/auth/AuthBoundary.jsx`. Separate action generations prevent outdated send/verify results and errors from publishing after sign-out/controller stop; restore generations continue to reject older restore responses. Both rate-limit statuses and provider codes start the client cooldown. A transient validation failure preserves only an already validated, unexpired workspace; its boundary displays a reconnect/retry banner while preserving child position. Cold-start failure, expiry and definitive rejection clear access. The Supabase SDK still owns token persistence and provider-side single-use/expiry enforcement; these tests do not replace native event/lifecycle evidence.

Three initial regressions failed before changes: foreground network failure discarded a valid workspace, late verification reported success after SIGNED_OUT, and a code-based rate limit did not set cooldown. All now pass. Added six auth tests (12 auth tests total), covering those regressions plus restore ordering, stopped-controller responses, invalid verification outcomes, offline cold start and reconnect. Existing storage/isolation tests remain green. The full combined auth, ledger, preview CLI and publisher suite passes 24/24. Lint, formatting, cleanup and diff whitespace checks pass. Android Hermes export passed; `:app:assembleDebug --offline` passed in 12s. Public server rendering and protected loading gates pass 13/13 routes against a temporary web preview. This is not authenticated browser interaction evidence.

[Android acceptance cases A–L](../auth-qualification.md) cover real provider codes, restart, foreground state, offline validation, logout, deep links and two identities. Native visual/event behavior, live OTP expiry/replay, natural session expiry and live provider failures remain unverified in this continuation. No live emails were sent, no SMTP settings were changed, and no provider limits were deliberately exhausted. Cross-identity native testing is blocked on #7; repository-level isolation alone does not prove the full UI/session-switch path. The previous generic send-failure report was not root-caused. #3 remains open pending evidence. Changes for #3 are left uncommitted for owner testing; no next issue was started.

## Owner confirmation and continuation

The owner confirmed the requested checks and authorized moving to #4. Record this as owner-reported acceptance of the available native checkpoint; no device metadata or individual results were supplied. Publish the tested changes. Keep #3 open for the expressly identified two-recipient check blocked on #7, without claiming that confirmation removed that dependency or established the cause of the earlier send failure.
