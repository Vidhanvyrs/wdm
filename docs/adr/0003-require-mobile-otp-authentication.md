# Require mobile-number signup or login with OTP

Superseded: the user subsequently chose passwordless email OTP with Resend delivery and Supabase Auth. See [email-auth-setup.md](../email-auth-setup.md). The text below records the earlier mobile-number decision.

Require phone verification before access to real financial records, replacing the initial no-signup plan. The user chose this to establish accounts reachable through verified mobile numbers. A single signup/login flow identifies existing or new accounts after server-side OTP verification.

OTP demonstrates control of a number, not legal identity or a guarantee of one person per account. This introduces an external authentication dependency, SMS delivery costs and abuse controls, session management, recovery, and local-data isolation between users. Provider selection and authenticated offline behavior remain to be resolved before production implementation.

Financial records remain local by default. Authentication does not imply cloud financial storage or change the separate consent boundary for AI. The UI preview uses a visibly simulated OTP flow, which is not production authentication.
