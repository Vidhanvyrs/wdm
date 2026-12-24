# Android native baseline

Issue: https://github.com/Vidhanvyrs/wdm/issues/2

## Intended outcome

Provide repeatable local Android startup, record the native toolchain, and make required native storage checks inspectable before the owner manually accepts the Android baseline. Push and issue closure are explicitly held for the owner's next command.

## Decisions before implementation

- Retain Expo SDK 52 / React Native 0.76 for this baseline. Review the dependency audit separately instead of forcing incompatible upgrades into a native startup task. ADR 0002 records the stack decision.
- Add a local Android launcher that locates Java 17 and the SDK using environment overrides or standard Mac installation locations, and uses port 8082 by default. Avoid committing machine-specific paths or relying on shell-profile changes.
- Add an explicit development-only Settings check that writes, reads and deletes a disposable synthetic value through SecureStore and AsyncStorage. This checks the actual native bridge; linked binaries alone cannot prove storage works. No auth tokens or financial records are inspected.
- Keep emulator UI/keyboard checks as an owner acceptance gate. Do not infer physical-device, SMS, store-distribution or production storage safety from this issue.

## Alternatives

Repeated terminal exports are error-prone. Automatically downloading SDK packages or accepting licenses in a startup script hides consequential environment changes, so missing tools get actionable messages instead. Running storage probes automatically at every launch adds unnecessary side effects; an explicit development action is easier to inspect.

## Verification and final decisions

Implemented scripts/android.mjs and frontend/src/development/NativeBaselineCheck.jsx, wired through the frontend scripts and Settings. The helper passes prerequisite discovery using the installed Java 17 / SDK tools. Gradle rebuilt the arm64 debug APK successfully offline. Exporting the current Android Hermes bundle also passed. All 18 existing auth, ledger and CLI tests pass, as do full app lint, formatting and cleanup checks.

The fresh audit reports 63 findings including 3 critical dependency entries in tooling/devtools chains. Filed GitHub issue #20 with installed chains, exposure questions, compatible-remediation acceptance and release disposition requirements. No dependencies were upgraded during this task. The prebuild-generated iOS script change already present in the working tree was preserved.

Native SecureStore/AsyncStorage round trips and final emulator UI/keyboard acceptance are pending the owner using the explicit Settings check. The installed package and earlier native UI are independently evidenced by device-bridge output and owner screenshots; these do not replace checking the new controls. docs/android-baseline.md records exact tool versions and the review checklist. Existing onboarding/auth/mint-card fixes have their own issue-2 entries.

No commit, push or closure of #2 has been performed. Complete acceptance and the owner's explicit publish command are the next gate.

## 23 December 2026 — resumed acceptance checkpoint

Read the live GitHub backlog: #2 remains open and is the first unfinished implementation issue. The owner requested one issue at a time, automated verification before handover, and Android Studio acceptance before advancing. Resumed this existing checkpoint rather than starting a dependent issue. Preserved all pre-existing application changes; no application code was changed in this continuation.

Re-ran cleanup/lint, frontend formatting, and the combined auth, ledger, preview CLI and issue-publisher suites: all passed, including 18 tests. Android prerequisite discovery passed. A fresh Android Hermes export passed, writing only to a temporary directory. The native `:app:assembleDebug --offline` build passed in 1m 52s (481 actionable tasks) across the configured architectures. Direct Gradle invocation needed explicit Java 17 and SDK environment paths; the normal npm launcher already discovers these. No machine-specific paths were added to project configuration.

The build reported SDK XML/tooling-version, generated C++ identifier and missing NODE_ENV warnings. It loaded the existing local Expo environment, and completed successfully. These checks do not resolve dependency follow-up #20 or qualify production distribution.

Added a numbered Android Studio/emulator procedure with concrete spending deltas (₹12.34 added, corrected to ₹15.34), native storage expected output, restart and logout checks in [the baseline guide](../android-baseline.md#numbered-owner-test-procedure-23-december-2026). Owner results, visual acceptance and storage round trips remain pending. #2 remains open; no commit, push, GitHub comment or next-issue work was performed.

## 24 December 2026 — owner acceptance

The owner confirmed that all requested manual issue-2 checks work correctly and explicitly authorized committing, pushing and moving to the next issue. This supplies owner-reported emulator acceptance, including the requested storage and restart checks; it is not an agent-observed physical-device qualification. The previously reported email-send symptom is no longer a blocker to the owner's baseline acceptance; its underlying cause was not established. Dependency review remains open in #20.

Publish the Android baseline, its UI fixes, launcher, storage probe, and repository decision-log guidance together. Preserve the unrelated untracked WDM walkthrough outside this commit. Full authentication edge-case qualification continues in #3.
