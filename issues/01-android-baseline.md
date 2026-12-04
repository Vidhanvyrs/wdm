# Build and run WDM in Android Studio

Phase: 0
Area: android
Priority: P0

## Outcome and acceptance checks

Android Studio is installed; the user is completing emulator setup. Establish a reproducible native build before treating the web preview as Android evidence. Review the Expo SDK 52 and React Native 0.76 dependency baseline, including the existing dependency audit findings. Choose upgrades from compatibility evidence rather than a forced audit fix.

- [ ] Record SDK, Java, emulator API, architecture, and build commands without committing machine-specific paths or credentials.
- [ ] Build and launch WDM Spend Manager, verify safe areas, keyboard, scrolling, navigation, and artwork on an emulator.
- [ ] Confirm required native modules load, including SecureStore; record physical-device testing separately.
- [ ] Document remaining compatibility or dependency findings as follow-up issues.

## Dependencies

No blocking implementation dependency. Review the scope before starting.
