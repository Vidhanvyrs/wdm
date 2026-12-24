# Synthetic SMS fixture contract

Issue: [#4](https://github.com/Vidhanvyrs/wdm/issues/4). Status: owner clarified account setup and confirmed four initial statement-parser targets; parser implementation and format qualification remain later tasks. See [the decision log](../../../docs/implementation-decisions/issue-4-bank-fixtures.md).

## Product scope clarified by the owner

Users manually enter their bank name, account nickname/type and last four digits. Account setup is not a bank integration and must allow banks beyond the parser list. WDM does not connect to bank accounts or require bank credentials for this flow.

Initial **document parsing** targets are **ICICI Bank, HDFC Bank, Axis Bank and SBI**. Users upload a statement to reconcile transactions missed by message tracking. #10 handles file selection and extraction preview; #11 matches sources, adds missing entries after review and preserves corrections without duplicating existing entries. CSV/PDF layouts still require qualification in those tasks. The four-bank list describes document-format work, not a restriction on account creation. The SMS corpus below tests financial semantics in four synthetic contexts; it is not the statement parser implementation or a production SMS allowlist.

## What is present

`synthetic.json` contains 100 explicitly authored examples: 25 each for SBI, HDFC Bank, ICICI Bank and Axis Bank as test contexts. Each has 13 development and 12 evaluation deliveries. Twenty-eight cases require review. Duplicate delivery pairs stay in the same family/split and add no second spending effect. Families do not cross splits. Evaluation files are public regression fixtures, not a blind test set; the shared synthetic envelope makes these cases unsuitable for estimating real-bank accuracy.

The `TEST-SBI`, `TEST-HDFC`, `TEST-ICICI`, `TEST-AXIS` senders and `SYNTHETIC TEST ONLY` message envelope are invented test identifiers. They are not real bank sender patterns or production allowlists. Real UPI/bank message syntax, sender variants, reference identifiers, abbreviations, language and account masking must be qualified with tester examples before #8 can claim template support. A sender label alone is not sufficient evidence of a completed purchase or proof of purpose.

No parser, native receiver, inbox access or permission changes are implemented here. The validator checks expected labels against existing ledger semantics; it does not extract those labels from text. No real examples have been obtained and no bank is verified.

## Scenario coverage

| Development scenarios, per bank | Evaluation scenarios, per bank |
| --- | --- |
| Explicit UPI purchase and duplicate replay | Explicit bank-account purchase |
| Generic debit with unknown purpose | Delayed receipt on a later date |
| Salary income and own-account transfer | Sunday/Monday and month-end boundaries |
| Pending, failed and reversed purchase | Generic credit with unknown purpose |
| Missing payment time | Unlinked refund needing review |
| Unknown account and same-bank last-four collision | Borrowed money, card repayment, reimbursement |
| Multipart message and India midnight boundary | Unrelated text, untrusted sender, malformed amount |

Permission denial/revocation, native background receipt, restart, force-stop, offline replay and historical inbox scanning remain device/integration scenarios in `experiment.json`; JSON labels do not prove those behaviors. A reversed payment has no spending effect; linking distinct original/reversal evidence belongs to parser/reconciliation integration, not this single-message corpus. Unlinked refunds remain unclassified review evidence until linked to a purchase, matching the current ledger's refund constraint.

## Data contract for #8

Each case contains a stable fixture ID, bank candidate, scenario, split, family and explicit synthetic provenance. `knownAccounts` supplies only synthetic account IDs and last-four hints. The same-bank collision fixture intentionally supplies two accounts sharing the same suffix; a preferred-account setting must not resolve it.

`source.parts` contains ordered message parts for assembly; timestamps record receipt and first read separately. `source.identity` stays stable across a repeated delivery even though discovery timestamps change. Future ingestion must derive a stable identity from validated evidence rather than invent a new ID for every read.

`expected.record` describes proposed extracted ledger fields, not a saved transaction. Unknown account/payment time stays null. `expected.reviewReasons` explains uncertainty. `expected.spendingEffectPaise` is the incremental effect of this delivery after review/duplicate handling: only a completed, classified, assigned and dated purchase can add spending here. Other kinds, uncertain evidence and duplicates add zero. The invalid-amount case deliberately has no valid record but still requires review; unrelated/untrusted sources are ignored without a financial record. A review outcome is a draft, not auto-acceptance.

The original event's labels survive duplicate delivery; the duplicate's incremental effect is zero. This covers same-source replay only. Distinct-source matching, such as SMS versus statement, remains #11. All amounts are integer paise; no financial field may be reconstructed from missing evidence or the preferred account.

## Targets frozen before measurement

The existing `predeclaredTargets` in `../experiment.json` are retained unchanged. They are proposed acceptance gates, not measured performance. Report numerator, denominator, split, bank, format, device and software revision. A zero denominator is **not measured**, never 100%.

| Gate | Definition and denominator |
| --- | --- |
| At least 100 consented examples per bank | Real, consented and de-identified labeled examples, counted per bank and format; synthetic variants do not count. Confirm the development/held-out allocation before parser tuning. |
| Completed-payment recognition recall ≥98% | Unique eligible completed-payment evidence recognized into a record or review / all labeled eligible completed-payment evidence in the declared formats. Report misses and held-out counts per bank. Review does not count as automatic classification. |
| Auto-accepted amount accuracy =100% | Exact integer-paise matches / auto-accepted financial records. Report incorrect amounts separately, including values parsed from balances instead of payments. |
| Auto-accepted account accuracy =100% | Exact account matches / auto-accepted financial records. Ambiguous suffixes and unknown accounts must enter review. |
| Duplicate financial records =0 | Extra records created across repeat delivery, multipart replay, restart and history replay. Report deliveries, unique events and extra records; do not hide duplicates in an accuracy average. |
| Non-spending cases counted as spending =0 | Count false spending effects on the labeled non-spending/failed/pending/reversed controls; report all control denominators by type. |
| Foreground receipt-to-display p95 ≤5 seconds | End-to-end duration from native message receipt to visible transaction/review result for eligible foreground messages. Report sample count and p95 using nearest-rank ordering (`ceil(0.95*n)`); report missing displays as failures, not silently dropped samples. Offline/background timings are separate. |
| Automatic completed-purchase classification coverage ≥90% | Correctly auto-accepted completed purchases / all labeled in-scope completed purchases with sufficient purpose, time and unique account evidence. Report excluded ambiguous cases separately to prevent inflated coverage. |
| Uncertain evidence enters review =100% | Uncertain financial cases presented for review without affecting confident totals / all labeled uncertain financial cases. |

Also report **review workload**: review outcomes / unique in-scope financial candidate events, excluding duplicate deliveries and unrelated controls. Break down reasons, unresolved cases and the total received-message count. Report overall bank/format coverage separately: tested observed templates / declared templates; do not imply that recognition recall measures every SMS from a bank. The held-out evaluation must include difficult/uncertain and negative cases, not just completed purchases.

The initial synthetic sets have no measured parser results. Their 100 passing schema/label checks cannot meet the 100-consented-examples gate or establish these accuracy targets. Sparse held-out denominators limit conclusions; report that limitation rather than extrapolate to all customers.

## Tester input and private provenance

The owner selected ICICI Bank, HDFC Bank, Axis Bank and SBI for initial document parsing. This list does not restrict which banks a user can enter in account setup and does not establish a production SMS sender allowlist. Cards are represented only by a repayment control; actual document/SMS layouts still need qualification. For each actual template, record a private source ID, bank, sender pattern, channel, language, consent/redaction date, reviewer, label confidence and family. Distinguish observed, consented-redacted and synthetic provenance explicitly.

Collect only necessary, consented bank examples. Do not collect unrelated personal messages. Keep originals outside Git. Use the ignored `experiments/phase0/private-fixtures/` directory for local de-identified qualification material if needed; ignoring a directory is an accidental-publication guard, not encryption. Never commit OTPs, credentials, full account numbers, names, phone numbers, real UPI IDs or real transaction references. Replace identifiers consistently within a case family so duplicate/collision relationships survive. Do not fabricate missing times or amounts during redaction. A human must inspect any public example before publication; this validator is not a personal-data scanner.

Reserve whole template/event families for held-out evaluation before tuning the parser. Preserve a versioned private manifest of the split and provenance. Development and held-out cases from the same payment, duplicated delivery or template variant must not leak across the boundary. Once evaluation examples inform tuning, treat them as regression fixtures and obtain fresh independent qualification cases. The app currently has no bank-observation or private-fixture collection feature.

## Verify from Android Studio's Terminal

This issue changes test data and developer tooling, so there is no new emulator screen or SMS permission to test.

1. Open the repository in Android Studio and select **View → Tool Windows → Terminal**.
2. At the repository root, run `npm run test:fixtures`.
3. Expect `cases: 100`, `development: 52`, `evaluation: 48`, `review: 28`, and 25 cases for each bank, followed by seven passing tests and the explicit “NOT measured” statement.
4. Open `synthetic.json` and inspect `sbi-last-four-collision`: two same-bank accounts have suffix `1111`, the expected account is null, and spending effect is zero. Inspect `sbi-unknown-time`: payment time is null although discovery timestamps exist.
5. Inspect `sbi-completed-upi` and `sbi-duplicate-delivery`: source identity/text match, duplicate discovery times differ, and the second delivery adds zero spending. Inspect the `evaluation` cases as a regression holdout only.
6. Review the statement-parser scope and target table above. The four-bank choice is already confirmed. Real SMS injection in the emulator is deferred until #9 provides the native ingestion path; receiving an SMS in the emulator inbox now would not prove WDM detection.

The owner has clarified the four-bank document scope. #4 remains open until the fixture checkpoint is accepted/published under the one-issue-at-a-time workflow. Real sender/template evidence and consented performance qualification are later parser/device acceptance gates; they are not results claimed by this planning issue.
