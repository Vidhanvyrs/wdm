# [Issue #11](https://github.com/Vidhanvyrs/wdm/issues/11) — reconciliation

## 27 December 2026

Append confirmed missing rows in one repository transaction. Identify source rows before edits. Preserve existing records and flag possible matches for explicit review. No inferred time for date-only exports.

138 tests pass including rollback and replay after correction. Possible matches stay excluded unless explicitly marked separate. Identical normalized rows share one key and need manual review. No automated deletion or conflict overwrite.

## 27 December 2026 — Overlapping deliveries

Compare subsequent rows against selected predecessors so same-file matches can be reviewed before writing. Keep a late matching SMS unclassified until reviewed. Same-day and same-amount matches on the same account and direction can be separate legitimate payments. Never discard them automatically.

146 tests passed including same-file selection and a delayed SMS following confirmed import. Lint and cleanup passed.
