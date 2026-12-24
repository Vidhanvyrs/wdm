# Bank fixtures and detection acceptance targets

Issue: https://github.com/Vidhanvyrs/wdm/issues/4

## Outcome and decisions before implementation

Prepare a reviewable synthetic coverage contract before #8 implements bank parsers. SBI, HDFC Bank and ICICI Bank remain provisional candidates until tester input confirms the initial banks. No synthetic text or test sender establishes actual bank support. Asked the owner for initial bank/payment preferences while preparing independent fixture scaffolding.

Use explicit synthetic provenance, fictitious recipients, masked account hints, test-only sender identifiers, labeled expected outcomes and family-separated development/evaluation sets. Keep duplicate deliveries together. The committed evaluation set is a regression holdout, not secret or statistically independent real-bank evidence. Keep the existing numerical thresholds unchanged and define their denominators before measuring. Consented-example requirements must not be satisfied by multiplying synthetic templates.

A local validator will check fixture integrity and coverage, not claim to parse messages. No inbox access, SMS receiver, permissions, production sender allowlist or app UI is introduced. Real SMS examples and sender patterns remain private, consented qualification work. Native delivery/lifecycle checks belong to #9 and #15. Review the fixture contract and thresholds with the owner before claiming #4 fully accepted.

Alternatives: copying messages from public websites gives uncertain provenance and template accuracy; inventing production sender patterns risks unsupported coverage claims. A synthetic contract is reproducible and can test uncertainty/financial semantics while keeping those limitations explicit. This follows ADR 0001 (on-device sources) and ADR 0004 (payment/discovery times).

## Verification

Implemented `experiments/phase0/fixtures/synthetic.json` with 75 deliveries across three provisional candidates: 39 development, 36 evaluation, 21 review-labeled cases. The 25 scenarios per bank include completed purchases, generic debit/credit uncertainty, income, transfers, pending/failed/reversed payments, missing time/account, same-bank suffix collisions, multipart, duplicates, IST day/week/month boundaries, delayed discovery, unlinked refunds, borrowed money, card repayment, reimbursements and unrelated/untrusted/malformed controls.

Added `scripts/check-bank-fixtures.mjs`, `tests/bank-fixtures.test.mjs` and `npm run test:fixtures`. The validator checks provenance, mandatory scenarios, exact paise, ledger-compatible zero/spending effects, discovery times, unassigned uncertainty, duplicate linkage and family separation. It never parses the message into an observed result. Seven tests exercise unsafe mutations and the contract. The full combined suite passes 31/31; fixture validation, cleanup/lint, frontend formatting and whitespace checks pass. No app runtime code, native config or dependencies changed for #4, so no new native build was required. The owner can run the fixture command in Android Studio's Terminal; the fixture README provides six numbered checks and expected output.

Retained every original numerical target unchanged. The README defines recognition, extraction, account accuracy, duplicate/non-spending failures, latency, automatic classification coverage, review workload and zero-denominator handling separately. Synthetic checks are not parser accuracy or native delivery measurements. Actual bank sender/template patterns, 100 consented examples per bank and independent device evaluation remain future qualification evidence, not results of this task. The ignored private-fixture directory reduces accidental publication risk without promising encryption.

Owner bank selection and approval of the synthetic coverage/targets remain pending after the async question. SBI/HDFC/ICICI are provisional defaults only; no verified bank or consented-example counts were increased. #4 remains open and its files are uncommitted for review; no later issue has been started. No production sender patterns were invented. The committed evaluation set is a family-separated regression holdout; its shared synthetic envelope and public availability prevent any claim of independent real-bank generalization.

## Owner clarification — accounts versus document parsing

The owner corrected the earlier framing: bank accounts are user-entered information, not bank-service integrations. Account setup must remain independent of parser bank lists. The confirmed initial document-parser targets are ICICI Bank, HDFC Bank, Axis Bank and SBI; additional banks can follow later. Uploaded statements should repair transactions missed by message tracking through extraction preview (#10) and reviewed reconciliation (#11), preserving corrections and avoiding duplicates. This supersedes the earlier pending-bank-selection framing; it does not authorize implementing those later issues in this checkpoint.

Expanded the synthetic message-semantic corpus with 25 Axis-context cases, giving 100 cases total (52 development, 48 evaluation, 28 review), while keeping its status distinct from actual statement-format parsing. Updated product requirements, experiment metadata, account-setup/import/reconciliation scope notes, README and fixture checks. Four message fixture contexts do not establish or restrict a production SMS allowlist. Real bank formats are still unqualified. All original numerical targets remain unchanged.

Verification after clarification: fixture integrity checks pass for all 100 cases. The combined fixture/auth/ledger/CLI suites pass 31/31 tests after updating the existing bank-count and boundary assertions for Axis. No production document parser or account-setup implementation was added in this scope correction.
