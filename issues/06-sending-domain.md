# Enable email delivery beyond the Resend test account

Phase: 1
Area: backend
Priority: P1

## Outcome and acceptance checks

The user plans to purchase a domain. Until it is owned and verified, onboarding@resend.dev is restricted to the Resend account email. This does not block local development or the initial single-recipient tests.

- [ ] After the user supplies an owned domain, verify required DNS records and configure the sender in Supabase SMTP.
- [ ] Verify new and returning user code emails at more than one recipient and check delivery failure behavior.
- [ ] Review sending quotas, abuse controls, recovery, and email-change behavior before broader testing.
- [ ] Keep the Resend API key server-side in SMTP settings; expose only the Supabase publishable key in the client.

## Dependencies

No blocking implementation dependency. Review the scope before starting.
