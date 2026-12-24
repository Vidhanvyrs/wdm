# Login and verification sizing

Issue: https://github.com/Vidhanvyrs/wdm/issues/2

The owner reported login overflowing like onboarding. AuthLayout used a width-driven illustration with fixed aspect ratio, leaving insufficient room for the form and footer.

Give the artwork the remaining vertical space with a zero flex basis and contain scaling. Reserve text and form height, with smaller section gaps. Apply this to the shared email and verification layout so both have the same sizing behavior.

Retain a scrolling fallback for keyboard-constrained space, large text and long error messages. On iOS use keyboard avoidance; Android uses its window resize behavior. Disabling all scrolling could make authentication controls unreachable while typing. No authentication requests, session logic or storage rules change.

Changed frontend/src/preview/AuthScreens.jsx. Source lint passed; emulator layout and keyboard interaction still require visual confirmation. This does not close the Android baseline issue.

## Correction after emulator feedback

The owner confirmed that keeping ScrollView still allowed login to scroll off its header. Replace it with a fixed flex View, matching the welcome screen fix. The parent KeyboardAvoidingView owns the available height; the artwork shrinks inside that height. When the native keyboard opens, hide decorative artwork, subtitle and footer and tighten spacing to reserve the form and actions. The input component remains mounted, preserving focus.

This supersedes the scrolling-fallback decision above. Large accessibility text and very small windows remain qualification cases; no truncation is applied to error messages or form controls. The supplied screenshot is evidence of the previous failure, not a visual check of this revision. Source lint passed.
