# Review dependency vulnerabilities and upgrade the Android baseline compatibly

Follow-up to #2. Production release remains blocked on an exposure review and resolution or documented disposition of relevant vulnerabilities.

A fresh frontend npm audit on 2026-12-05 reported 63 dependency findings: 3 critical, 22 high, 37 moderate, 1 low. This is a dependency count, not unique advisories or proven exploitable Android flaws. The older 8 GitHub high alerts use a different scope and date.

Critical entries and installed chains:

- cross-spawn 7.0.6: lint and Expo/React Native tooling. Windows injection advisories include GHSA-ghv9-86vm-4v8m. Check host and invocation preconditions.
- shell-quote 1.8.2: react-native → react-devtools-core. Quoting/parse advisories include GHSA-w7jw-789q-3m8p. Review affected functions and development-server exposure.
- tar 6.2.1: Expo CLI and cacache. Extraction traversal/overwrite and denial of service advisories include GHSA-34x7-hfp2-rc4v. Review local/CI archive inputs. Audit proposes a major Expo upgrade.

## Acceptance

- Re-run and date GitHub alerts and npm audit; record installed versions and advisory ranges.
- Separate app runtime, development server, local tooling and CI exposure; inspect advisory preconditions.
- Evaluate compatible patches first. Plan Expo / React Native major migrations together; do not blindly apply npm audit fix --force.
- Rebuild Android and recheck storage, auth, navigation, keyboard, artwork and tests after changes.
- Review target API 34 / compile API 35 against distribution requirements before release. API 37 emulator operation does not establish store eligibility.
- Record residual findings and release disposition. The current baseline is not production qualification.
