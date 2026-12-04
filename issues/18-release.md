# Prepare a truthful and reproducible Android release

Phase: 5
Area: release
Priority: P1

## Outcome and acceptance checks

Prepare WDM Spend Manager for public distribution only after the shipped core has evidence. Store declarations and approval are independent from technical SMS access. Optional AI and voice are not required launch blockers if omitted.

- [ ] Review current Google Play SMS permission eligibility, disclosures, privacy policy, data safety, and supported-bank claims against the exact release.
- [ ] Verify production authentication, signed builds, permissions, recovery, deletion, and real-device smoke flows.
- [ ] Review dependency/security findings without unsupported force upgrades; keep signing material and service secrets outside Git.
- [ ] Use spend manager branding in app/store copy and document known limitations. Publish only after the user approves the concrete release.

## Dependencies

- `auth-qualification`
- `sending-domain`
- `detection-qualification`
- `backup-deletion`
