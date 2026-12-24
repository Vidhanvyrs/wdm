# Run and review the Android baseline

Scope: [GitHub issue #2](https://github.com/Vidhanvyrs/wdm/issues/2). Status: owner confirmed the manual emulator acceptance checks on 24 December 2026 and authorized publication. Automated tests, Hermes export and the native debug build passed on 23 December.

## Start WDM

Keep the emulator running, then from the repository root:

```sh
npm run android
```

The launcher discovers Java 17 and the Android SDK, generates native files when needed, builds, installs and opens WDM, and uses Metro port 8082. Leave its terminal running for Fast Refresh. Stop a previous 8082 Metro process with Ctrl+C in its terminal before starting a replacement, or pass an unused port explicitly. Existing web preview on 8081 can remain running.

From frontend, both `npm run android` and `npm run android:build` use this launcher. Additional Expo flags pass through, for example `npm run android -- --device`. Inspect prerequisites without building:

```sh
npm --prefix frontend run android:check
```

The script honors explicit JAVA_HOME / ANDROID_HOME or ANDROID_SDK_ROOT. Without overrides it checks standard Homebrew/Temurin Java 17 locations and the standard macOS Android SDK location. It does not modify shell profiles, install SDK packages or accept licenses. An incorrect explicit JAVA_HOME produces a correction message rather than silently selecting another JDK.

Install missing versions through Android Studio SDK Manager: Platform 35, Build-Tools 35.0.0, NDK 26.1.10909125, CMake 3.22.1 and Platform-Tools. A failed NDK archive download must be repaired through SDK Manager before rebuilding. Do not delete the whole SDK or regenerate with prebuild --clean to repair an archive download.

## Recorded baseline: 5 December 2026

| Component | Evidence |
| --- | --- |
| Expo / React Native | 52.0.49 / 0.76.9 installed baseline |
| Java | OpenJDK 17.0.21.1 found by launcher |
| Compile / target / minimum API | 35 / 34 / 24 in generated Gradle config |
| Build-Tools / NDK / CMake | 35.0.0 / 26.1.10909125 / 3.22.1 found |
| Gradle / Kotlin | 8.10.2 / 1.9.25 generated baseline |
| Native runtime | Hermes, new architecture enabled |
| Emulator | API 37, arm64-v8a; device bridge reports connected |
| Installed app | com.wdm.app installed; owner supplied running native screenshots |
| Latest JavaScript | Android Hermes bundle export passed with current source, including the storage check |
| Native build | Gradle :app:assembleDebug passed offline using cached dependencies; debug APK generated |
| UI | Owner screenshots established native rendering and exposed layout defects corrected during this session. Final screen/keyboard acceptance remains pending. |
| Physical device / SMS | Not checked / not implemented |

Generated frontend/android and frontend/ios remain ignored. Native configuration must be encoded in Expo config/plugins when it becomes a lasting requirement. APKs, SDK installation paths and local secrets are not committed.

## Owner acceptance checklist

Use synthetic spending only. The financial ledger is still a development store.

- [ ] Start using `npm run android` without repeating terminal exports; app opens on the emulator.
- [ ] Welcome steps 1–3: header, illustration, text, choices and next button fit without scrolling; no clipping at top/bottom.
- [ ] Email and OTP: full screen fits with keyboard closed; keyboard typing/pasting leaves controls reachable; dismissing the keyboard restores artwork. No unexpected navigation or errors.
- [ ] Complete email sign-in with the configured test recipient. Home and all five tabs open; tab bar and buttons remain above system navigation.
- [ ] Home mint ticket: agreed height, curves, gradient, dashed outline and text alignment render correctly. No white strips or vertical dashed side borders.
- [ ] History and manual entry can scroll where appropriate; keyboard does not cover submission controls. Add/edit a synthetic spend and verify the totals.
- [ ] Settings → Android development checks → Check native storage: SecureStore and AsyncStorage both show PASS for write/read/delete. This check only uses a unique disposable key; it does not read tokens or ledger records.
- [ ] Relaunch WDM and confirm the signed-in session and synthetic records restore; logout returns to onboarding and blocks financial screens. Full authentication qualification remains issue #3.
- [ ] Check launcher output / Metro for errors. Report any failing item before approval.

The diagnostic is shown only in Android development builds. A green storage round trip proves the native module operation, not financial encryption, account isolation, recovery or SMS delivery.

## Numbered owner test procedure (23 December 2026)

Report each step as PASS or FAIL; include the step number and visible error for failures. Keep OTPs and tokens out of reports. Do not clear app storage or uninstall to test restoration.

1. In Android Studio, open **Tools → Device Manager** (or **More Actions → Virtual Device Manager** from the welcome screen). Start the existing emulator with its play button and wait for the Android home screen. Record its device name and API level.
2. In a terminal at the repository root, run `npm run android`. Keep the terminal running. Expected: the debug build installs and WDM opens without a red error screen. If port 8082 is occupied, stop the previous Metro terminal with Ctrl+C before retrying.
3. If already signed in, sign out through Settings to inspect onboarding. Walk through all three welcome steps. Expected: illustrations, text, choices and next controls fit, with no top/bottom clipping. On email and OTP screens, open and dismiss the keyboard; controls must remain reachable and artwork must return after dismissal.
4. Sign in with the configured Resend test recipient. Expected: Home opens. Visit every tab, then return Home. Check artwork, safe areas, mint-card outline/curves and bottom navigation. No controls should overlap Android system navigation. Analytics and Budgets sample figures are outside this baseline's calculation checks.
5. In Settings, select Cash as the account scope, then return Home and select Daily; note the existing total. Tap **Add spend**, select a recipient and enter `12.34` using the keypad. In spend options, choose Cash and verify today's payment date in IST. Save once. Expected: a saved confirmation, exactly one new History entry, and Cash/Daily spending increases by ₹12.34. Open the entry, change the amount to ₹15.34 and save. Expected: History shows the correction and Home increases by only another ₹3.00. Test keyboard visibility in the details form and scrolling in History.
6. Open **Settings → Android development checks → Check native storage**. Expected: both `SecureStore: PASS · write, read, delete` and `AsyncStorage: PASS · write, read, delete`. These checks touch disposable synthetic values only.
7. Swipe WDM away from Android's recent apps, then reopen it from the launcher while Metro remains running. Expected: sign-in and the corrected synthetic entry restore. This is an ordinary restart check; exhaustive authentication lifecycle testing belongs to #3.
8. Sign out in Settings. Expected: onboarding returns and Android Back cannot reveal usable financial screens. Inspect the Metro terminal for red errors; report any with the relevant step number. Do not include private email contents or session values.

The owner reported all requested steps working on 24 December 2026. This qualifies the owner-tested emulator checkpoint only; physical-device and SMS qualification remain separate.

## Dependency and compatibility review

Frontend npm audit currently reports 63 dependency entries: 3 critical, 22 high, 37 moderate and 1 low. Critical entries include cross-spawn, shell-quote and tar in tooling/devtools chains. Counts differ from older npm results and GitHub alerts. Detailed exposure and compatible remediation are tracked in [GitHub issue #20](https://github.com/Vidhanvyrs/wdm/issues/20) and [its scope](../issues/android-dependency-follow-up.md). Framework upgrades are deliberately separate from establishing this baseline.

The existing target API, preview compatibility, large-font/small-screen layout and actual physical-device behavior need further qualification before distribution. Emulator operation alone does not demonstrate Play Store eligibility or SMS reliability.
