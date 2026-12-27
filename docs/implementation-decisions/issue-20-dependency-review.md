# [Issue #20](https://github.com/Vidhanvyrs/wdm/issues/20) — dependency-review

## 27 December 2026

npm audit reported 49 affected packages on the development machine before updates. Try targeted compatible lockfile changes for cross-spawn and shell-quote. Avoid forcing the Expo upgrade suggested for tar. Review release separately from tooling. GitHub returned HTTP 403 for Dependabot alerts, reporting disabled alerts and missing scope. No repository settings or scopes changed.

## 27 December 2026 — Results

The frontend lockfile updates cross-spawn 7.0.6 to 7.1.2 (Windows batch invocation), shell-quote 1.8.2 to 1.12.0 (object operator quoting in developer tooling), and PapaParse 5.5.3 to 5.7.2 (quoted CSV parsing in the actual import path). Updated compatible WebSocket, HTTP and build dependencies. A React Navigation upgrade removed query-string required by Expo Router 4. Android export caught it and the navigation update was reverted.

The second full audit after that rollback reports 40 affected packages, including 1 critical, 14 high, 24 moderate and 1 low. These include inherited findings. The lockfile versions and npm package ranges below cover the remaining critical and high groups.

| Package | Installed | Affected range |
| --- | --- | --- |
| @expo/cli | 0.22.28 | <=0.0.0-canary-20231123-1b19f96-4 \|\| 0.0.1-canary-20231125-d600e44 - 54.0.16 \|\| 54.1.0-canary-20250930-9dc59d3 - 55.0.0-canary-20260223-05214f1 |
| @react-navigation/core | 7.8.5 | <=7.22.0 \|\| 8.0.0-alpha.0 - 8.0.0-alpha.9 |
| @react-navigation/native | 7.1.6 | 7.0.0-alpha.0 - 7.1.6 |
| @react-navigation/routers | 7.3.5 | 7.0.0-alpha.0 - 7.3.5 |
| @xmldom/xmldom | 0.7.13, 0.8.10 | <=0.8.14 |
| brace-expansion | 1.1.11 | <=1.1.20 |
| cacache | 18.0.4 | 14.0.0 - 20.0.2 |
| css-select | 5.1.0 | <=6.0.0 |
| decode-uri-component | 0.2.2 | <=0.5.0 |
| domutils | 3.2.2 | <=4.0.2 |
| image-size | 1.2.1 | 0.6.3 - 2.0.2 |
| nanoid | 3.3.8 | <=3.3.17 |
| postcss | 8.4.49 | <=8.5.22 |
| query-string | 7.1.3 | 5.0.0 - 9.4.1 |
| tar | 6.2.1 | <=8.0.1 |

Release remains blocked. Treat URL decoding, routing and identifier generation as potentially reachable on the device. Review deep links, including malformed links, before enabling external entry. Inspect asset processing, SVG/XML and CSS dependencies against the actual bundle. Restrict Metro to a trusted local interface. The critical [tar advisory](https://github.com/advisories/GHSA-23hp-3jrh-7fpw) concerns unbounded input during archive processing. CLI and cacache process archives on developer and CI hosts. WDM imports CSV, with no archive extraction feature. Use restricted CI jobs and trusted, integrity-checked inputs pending replacement.

Upgrade Expo, Router and React Native together one SDK at a time in isolation, regenerate Android, verify native module registration and storage upgrades, and rerun the device guide and audits at each step. Local compile API 35 and target 34 fall short of the [Play target API 36 requirement](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en). No signing or publication.

145 tests, lint, cleanup, debug assembly, production JS export, upgrade install, session and ledger reopening, and all five tab routes passed. Keyboard, real OTP and artwork regression still need review.
