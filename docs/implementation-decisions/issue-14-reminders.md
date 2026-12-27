# [Issue #14](https://github.com/Vidhanvyrs/wdm/issues/14) — reminders

## 27 December 2026

Provisional defaults pending owner review. One-time reminders at 09:00 India time to avoid overnight alerts. No recurrence. Reschedule to snooze. Dismiss a notification without changing records. Remove reminders explicitly when done. Ask permission on save, keep denied reminders in-app. Generic notification only, no money movement. Reconcile scheduled alarms on foreground and changes.

141 tests and APK build passed. Reminders.jsx and useAlerts.js handle local scheduling and cancellation. Android delivery timing, revocation and foreground presentation require device verification. Generic alerts may still fire after logout.
