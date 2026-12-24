# Implementation decision logs

The product owner requires a reviewable explanation of decisions for every core application coding task. This applies to frontend, backend, native integrations, storage, authentication, and refactors. It does not require a new log for answering questions or editing prose alone.

Before coding, create or resume `docs/implementation-decisions/issue-<number>-<slug>.md` for the GitHub issue being implemented. If no issue applies, use `<YYYY-MM-DD>-<slug>.md`. Keep one log per issue and append dated updates when the implementation changes.

Record:

- The user outcome and issue link.
- The decisions made and why they fit WDM's product requirements.
- Alternatives considered and the reasons for choosing or rejecting them.
- Changes to behavior, data ownership, privacy, cost, or failure handling that the owner should evaluate.
- Assumptions, unresolved questions, and any departures from the planned issue or existing ADRs.
- Relevant code paths and verification performed, with remaining limitations.

Keep entries concrete and proportional to the work. Distinguish implemented behavior from proposals. Never include credentials, OTPs, or private financial records. Link existing ADRs rather than duplicating them; record an enduring architecture decision in the ADR system when appropriate.

Before handing over core code, check that the log describes the final implementation, including decisions changed during the task. Link it in the final response so the owner can assess alignment with the product. A log does not replace tests, acceptance checks, or evidence required to close the GitHub issue.
