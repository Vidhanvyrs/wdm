# [Issue #10](https://github.com/Vidhanvyrs/wdm/issues/10) — statement-preview

## 27 December 2026

Use local UTF-8 CSV selection without copying to cache. Infer column names from headers for the four candidate banks. Require explicit account and IST day. PDF and observed layout qualification need redacted examples.

137 tests passed. Statement.jsx deletes the picker cache copy. Missing times require user input. Only matching CSV headers tested, no PDF or verified exports.

## 27 December 2026 — Account selection and CSV variants

An API 37 user with no eligible bank saw a disabled picker without guidance. Filter only the recovery picker and explain how to add a compatible Bank entry. Keep account creation unrestricted. Validate synthetic header variants and English day-month dates explicitly without locale guessing or pretending actual bank exports were qualified.

149 tests passed, including four synthetic header variants. Verified Settings guidance on API 37 with no eligible accounts. Actual bank files still need qualification.
