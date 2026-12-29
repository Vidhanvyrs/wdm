# [Issue #8](https://github.com/Vidhanvyrs/wdm/issues/8) — Parse message evidence locally

## 27 December 2026

Owner requested #8 while #7 awaits a domain. #4 remains open on GitHub. Use its published synthetic contract and isolate all test senders from actual ingestion. Add distinct invented layouts to exercise extraction beyond the common envelope. The statement list does not constrain account creation. Avoid generic keyword guesses or remote AI. Follow ADR 0001 and 0004. Never persist raw bodies. Use the repository write queue to resolve current accounts and preserve corrections on replay.

## Implementation and results

frontend/src/transactions/bank-sms.mjs accepts ordered parts from four TEST senders. It reads the shared fixture format plus four invented SMS layouts. Exact payment amounts, masked account hints, explicit purposes and India payment times are kept separate from receipt and first read. Unknown senders are ignored. Ambiguity produces a review record excluded from spending. Unusable amounts and unsupported financial formats return a manual entry route without saving a guessed amount. The caller must present that route when #9 connects Android delivery.

repository.mjs uses the sender and reference as a replay key. Identical evidence preserves original discovery times and edits. Conflicting references return review and leave the prior record intact. Separate reversal messages require reconciliation before adjusting a prior payment. Raw SMS bodies are never written. These profiles remain test-only and require consented template validation before enabling real senders.

All 136 Node tests passed, including 102 SMS tests covering 52 development and 48 public evaluation deliveries, distinct formats and restart/replay. I inspected the published corpus during development. The results measure regression behavior only. No blind accuracy, real sender coverage or device delivery was measured. Android Hermes export, cleanup, lint, formatting and whitespace checks passed.

## Android Studio verification

1. Open View → Tool Windows → Terminal at the WDM repository root.
2. Run npm run test:sms. Expect 102 passes and zero failures.
3. Inspect the unknown-time, last-four-collision and duplicate-delivery results for each bank. The tests assert zero added spending for each. The final replay test checks that a correction survives reopening and conflicting evidence.
4. Run npm run test:fixtures to check the independent label and split validation. Expect 100 examples with 28 marked for review. Device inbox injection is deferred to #9.

## 29 December 2026 — Private Android trial

Detect new purchase alerts locally. BankAlert.kt extracts a minimal candidate before anything enters the encrypted inbox. Sender headers are a filter, never proof of authenticity. Discard codes, marketing, uncertain statuses and unrelated texts. Limit automatic spending to explicit purchase evidence with a unique configured bank or card suffix, recipient, reference and payment timestamp. Keep general debits, including ordinary UPI transfers, and date-only alerts for review under ADR 0004. Never substitute receipt time. Use a reference fingerprint to preserve corrections on redelivery. No real bank samples were supplied, so synthetic tests establish parser behavior only.

150 Node tests and five API 37 instrumentation tests passed. A grouped amount initially matched the date pattern. Now require a date separator or month name and explicit clock time. Tests cover four sender families, ignored codes, redacted references, ambiguous transfer, duplicate and correction retention. Receiver connection follows in #9.
