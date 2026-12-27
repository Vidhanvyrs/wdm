# [Issue #11](https://github.com/Vidhanvyrs/wdm/issues/11) — reconciliation

## 27 December 2026

Append confirmed missing rows in one repository transaction. Identify source rows before edits. Preserve existing records and flag possible matches for explicit review. No inferred time for date-only exports.

138 tests pass including rollback and replay after correction. Possible matches stay excluded unless explicitly marked separate. Identical normalized rows share one key and need manual review. No automated deletion or conflict overwrite.
