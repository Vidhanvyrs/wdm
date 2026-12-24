import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import {
  KINDS,
  STATUSES,
  spendingEffect,
} from "../frontend/src/transactions/ledger.mjs";

const fixtureUrl = new URL(
  "../experiments/phase0/fixtures/synthetic.json",
  import.meta.url,
);
const experimentUrl = new URL(
  "../experiments/phase0/experiment.json",
  import.meta.url,
);
const banks = ["sbi", "hdfc", "icici", "axis"];
const dispositions = ["record", "review", "ignore", "duplicate"];
const requiredScenarios = [
  "completed-upi",
  "duplicate-delivery",
  "unknown-purpose",
  "income",
  "own-transfer",
  "pending",
  "failed",
  "reversal",
  "unknown-time",
  "unknown-account",
  "last-four-collision",
  "multipart",
  "midnight-boundary",
  "completed-bank-purchase",
  "delayed-receipt",
  "monday-boundary",
  "month-boundary",
  "unknown-credit",
  "unlinked-refund",
  "borrowed-money",
  "credit-card-repayment",
  "reimbursement",
  "unrelated",
  "untrusted-sender",
  "malformed-amount",
];
function check(condition, message) {
  if (!condition) throw new Error(message);
}
function iso(value) {
  return (
    typeof value === "string" &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString() === value
  );
}
export function loadFixtureInputs() {
  return {
    corpus: JSON.parse(readFileSync(fixtureUrl, "utf8")),
    experiment: JSON.parse(readFileSync(experimentUrl, "utf8")),
  };
}
export function validateBankFixtures(corpus, experiment) {
  check(
    corpus.version === 1 &&
      Array.isArray(corpus.cases) &&
      corpus.cases.length > 0,
    "Invalid fixture corpus",
  );
  check(
    requiredScenarios.every((scenario) =>
      corpus.requiredScenarios.includes(scenario),
    ),
    "Missing required scenario declaration",
  );
  check(
    experiment.coverage.realConsentedFixtures === 0 &&
      experiment.coverage.verifiedBanks.length === 0,
    "Synthetic validation cannot establish consented examples or verified bank support",
  );
  const ids = new Map();
  const families = new Map();
  const identities = new Map();
  const summary = {
    cases: corpus.cases.length,
    development: 0,
    evaluation: 0,
    review: 0,
    banks: {},
  };
  for (const item of corpus.cases) {
    const label = item.id || "unnamed fixture";
    check(
      typeof item.id === "string" && !ids.has(item.id),
      `${label}: duplicate fixture id`,
    );
    ids.set(item.id, item);
    check(banks.includes(item.bank), `${label}: invalid fixture bank context`);
    check(
      ["development", "evaluation"].includes(item.split),
      `${label}: invalid split`,
    );
    check(
      requiredScenarios.includes(item.scenario),
      `${label}: invalid scenario`,
    );
    check(
      typeof item.family === "string" &&
        item.family.startsWith(`${item.bank}-`),
      `${label}: missing family`,
    );
    check(
      !families.has(item.family) || families.get(item.family) === item.split,
      `${label}: family leaks across splits`,
    );
    families.set(item.family, item.split);
    check(
      item.provenance === "synthetic-authored-for-wdm-not-bank-observed",
      `${label}: missing synthetic provenance`,
    );
    check(
      Array.isArray(item.knownAccounts) && item.knownAccounts.length > 0,
      `${label}: missing account context`,
    );
    const accountIds = new Set();
    for (const account of item.knownAccounts) {
      check(
        account.bank === item.bank &&
          /^\d{4}$/.test(account.lastFour) &&
          typeof account.id === "string" &&
          !accountIds.has(account.id),
        `${label}: invalid account context`,
      );
      accountIds.add(account.id);
    }
    const { source, expected } = item;
    check(
      source &&
        Array.isArray(source.parts) &&
        source.parts.length > 0 &&
        source.parts.every(
          (part) => typeof part === "string" && part.length > 0,
        ),
      `${label}: invalid source parts`,
    );
    check(
      source.parts.join("").startsWith("SYNTHETIC TEST ONLY |"),
      `${label}: source must be explicitly synthetic`,
    );
    check(
      iso(source.receiptAt) &&
        iso(source.firstReadAt) &&
        source.firstReadAt >= source.receiptAt,
      `${label}: invalid discovery timestamps`,
    );
    check(
      typeof source.identity === "string" &&
        source.identity.startsWith(`test:${item.bank}:`),
      `${label}: invalid source identity`,
    );
    check(
      expected &&
        dispositions.includes(expected.disposition) &&
        Array.isArray(expected.reviewReasons),
      `${label}: invalid expected outcome`,
    );
    check(
      new Set(expected.reviewReasons).size === expected.reviewReasons.length &&
        expected.reviewReasons.every(
          (reason) => typeof reason === "string" && reason.length > 0,
        ),
      `${label}: invalid review reasons`,
    );
    check(
      (expected.disposition === "review") === expected.reviewReasons.length > 0,
      `${label}: review reasons disagree with disposition`,
    );
    check(
      Number.isSafeInteger(expected.spendingEffectPaise),
      `${label}: effect must use integer paise`,
    );
    check(
      source.sender ===
        (item.scenario === "untrusted-sender"
          ? "TEST-UNKNOWN"
          : `TEST-${item.bank.toUpperCase()}`),
      `${label}: only synthetic sender identifiers are allowed`,
    );
    if (expected.record !== null) {
      const record = expected.record;
      check(
        Number.isSafeInteger(record.amountPaise) && record.amountPaise > 0,
        `${label}: amount must use positive integer paise`,
      );
      check(
        KINDS.includes(record.kind) &&
          STATUSES.includes(record.status) &&
          ["debit", "credit"].includes(record.direction),
        `${label}: invalid financial classification`,
      );
      check(
        typeof record.recipient === "string" && record.recipient.length > 0,
        `${label}: missing recipient label`,
      );
      check(
        record.kind !== "spending" || record.direction === "debit",
        `${label}: spending must be a debit`,
      );
      check(
        !["income", "refund", "reimbursement"].includes(record.kind) ||
          record.direction === "credit",
        `${label}: credit classification mismatch`,
      );
      check(
        record.accountId === null || accountIds.has(record.accountId),
        `${label}: unknown expected account`,
      );
      check(
        record.occurredAt === null || iso(record.occurredAt),
        `${label}: invalid payment time`,
      );
      const ambiguous =
        record.accountId === null ||
        record.occurredAt === null ||
        record.kind === "unclassified";
      check(
        !ambiguous || expected.disposition === "review",
        `${label}: uncertain evidence must enter review`,
      );
      check(
        expected.spendingEffectPaise ===
          (expected.disposition === "record" ? spendingEffect(record) : 0),
        `${label}: spending effect disagrees with ledger rules`,
      );
    } else {
      check(
        ["ignore", "review"].includes(expected.disposition) &&
          expected.spendingEffectPaise === 0,
        `${label}: missing record cannot affect totals`,
      );
    }
    if (expected.disposition === "ignore")
      check(
        expected.record === null,
        `${label}: ignored source must not produce a record`,
      );
    if (expected.disposition === "duplicate") {
      const original = ids.get(expected.duplicateOf);
      check(
        original &&
          original !== item &&
          original.bank === item.bank &&
          original.split === item.split &&
          original.family === item.family &&
          original.expected.disposition === "record",
        `${label}: invalid duplicate relationship`,
      );
      check(
        original.source.identity === source.identity &&
          original.source.sender === source.sender &&
          JSON.stringify(original.source.parts) ===
            JSON.stringify(source.parts) &&
          JSON.stringify(original.expected.record) ===
            JSON.stringify(expected.record),
        `${label}: duplicate evidence differs`,
      );
      check(
        expected.spendingEffectPaise === 0,
        `${label}: duplicate adds spending`,
      );
    } else {
      check(
        !identities.has(source.identity) && expected.duplicateOf === undefined,
        `${label}: unmarked duplicate source`,
      );
      identities.set(source.identity, item.id);
    }
    summary[item.split]++;
    summary.review += Number(expected.disposition === "review");
    summary.banks[item.bank] = (summary.banks[item.bank] || 0) + 1;
  }
  for (const bank of banks) {
    for (const scenario of requiredScenarios)
      check(
        corpus.cases.some(
          (item) => item.bank === bank && item.scenario === scenario,
        ),
        `${bank}: missing scenario ${scenario}`,
      );
    check(
      corpus.cases.some(
        (item) => item.bank === bank && item.split === "evaluation",
      ),
      `${bank}: missing evaluation cases`,
    );
  }
  for (const item of corpus.cases) {
    if (item.scenario === "multipart")
      check(
        item.source.parts.length > 1,
        `${item.id}: multipart evidence needs parts`,
      );
    if (item.scenario === "last-four-collision") {
      const counts = item.knownAccounts.map((account) => account.lastFour);
      check(
        new Set(counts).size < counts.length &&
          item.expected.record?.accountId === null,
        `${item.id}: collision must remain unassigned`,
      );
    }
    if (item.scenario === "unknown-time")
      check(
        item.expected.record?.occurredAt === null,
        `${item.id}: unknown payment time was guessed`,
      );
    if (item.scenario === "delayed-receipt")
      check(
        item.expected.record?.occurredAt < item.source.receiptAt &&
          item.source.receiptAt.slice(0, 10) !==
            item.expected.record.occurredAt.slice(0, 10),
        `${item.id}: delayed payment must retain its date`,
      );
  }
  const contract = experiment.coverage.fixtureContract;
  check(
    contract.developmentCases === summary.development &&
      contract.evaluationCases === summary.evaluation,
    "Experiment fixture counts disagree with corpus",
  );
  check(
    contract.consentedRealExamples === 0,
    "Synthetic examples must not count as consented bank examples",
  );
  return summary;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    const { corpus, experiment } = loadFixtureInputs();
    console.log(
      JSON.stringify(validateBankFixtures(corpus, experiment), null, 2),
    );
    console.log(
      "Synthetic contract integrity passed. Parser accuracy, observed bank formats and native SMS delivery are NOT measured.",
    );
  } catch (error) {
    console.error(`Fixture validation failed: ${error.message}`);
    process.exitCode = 1;
  }
}
