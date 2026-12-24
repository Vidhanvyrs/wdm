import test from "node:test";
import assert from "node:assert/strict";
import {
  loadFixtureInputs,
  validateBankFixtures,
} from "../scripts/check-bank-fixtures.mjs";
import {
  reportingStarts,
  parseIndiaInput,
} from "../frontend/src/transactions/ledger.mjs";

function inputs() {
  return structuredClone(loadFixtureInputs());
}
function rejectsMutation(change, expected) {
  const { corpus, experiment } = inputs();
  change(corpus, experiment);
  assert.throws(() => validateBankFixtures(corpus, experiment), expected);
}

test("synthetic coverage is complete, family-separated and distinct from qualified document formats", () => {
  const { corpus, experiment } = inputs();
  assert.deepEqual(validateBankFixtures(corpus, experiment), {
    cases: 100,
    development: 52,
    evaluation: 48,
    review: 28,
    banks: { sbi: 25, hdfc: 25, icici: 25, axis: 25 },
  });
  assert.equal(experiment.coverage.realConsentedFixtures, 0);
  assert.deepEqual(experiment.coverage.verifiedBanks, []);
});

test("validator rejects split leakage and broken duplicate evidence", () => {
  rejectsMutation((corpus) => {
    corpus.cases[1].split = "evaluation";
  }, /family leaks/);
  rejectsMutation((corpus) => {
    corpus.cases[1].source.parts = [
      "SYNTHETIC TEST ONLY | a different payment",
    ];
  }, /duplicate evidence differs/);
  rejectsMutation((corpus) => {
    corpus.cases[1].expected.spendingEffectPaise = 12345;
  }, /spending effect disagrees/);
});

test("validator rejects unsafe auto-acceptance of ambiguous financial evidence", () => {
  for (const scenario of [
    "unknown-purpose",
    "unknown-time",
    "unknown-account",
    "last-four-collision",
  ]) {
    rejectsMutation((corpus) => {
      const item = corpus.cases.find((entry) => entry.scenario === scenario);
      item.expected.disposition = "record";
      item.expected.reviewReasons = [];
    }, /uncertain evidence must enter review/);
  }
  rejectsMutation((corpus) => {
    const item = corpus.cases.find(
      (entry) => entry.scenario === "last-four-collision",
    );
    item.expected.record.accountId = item.knownAccounts[0].id;
  }, /collision must remain unassigned/);
});

test("validator rejects misleading coverage, provenance and missing required cases", () => {
  rejectsMutation((corpus, experiment) => {
    experiment.coverage.realConsentedFixtures = 75;
  }, /cannot establish consented/);
  rejectsMutation((corpus, experiment) => {
    experiment.coverage.verifiedBanks = ["SBI"];
  }, /cannot establish consented/);
  rejectsMutation((corpus) => {
    corpus.cases[0].provenance = "observed";
  }, /synthetic provenance/);
  rejectsMutation((corpus) => {
    corpus.cases[0].source.sender = "REAL-BANK";
  }, /synthetic sender/);
  rejectsMutation((corpus) => {
    corpus.cases = corpus.cases.filter((item) => item.scenario !== "multipart");
  }, /missing scenario multipart/);
});

test("fixture timing and amounts preserve exact payment dates and discovery ordering", () => {
  rejectsMutation((corpus) => {
    corpus.cases[0].expected.record.amountPaise = 123.45;
  }, /positive integer paise/);
  rejectsMutation((corpus) => {
    corpus.cases[0].source.firstReadAt = "2026-01-01T00:00:00.000Z";
  }, /discovery timestamps/);
  const { corpus } = inputs();
  for (const bank of ["sbi", "hdfc", "icici", "axis"]) {
    const get = (scenario) =>
      corpus.cases.find(
        (item) => item.bank === bank && item.scenario === scenario,
      );
    assert.equal(
      get("midnight-boundary").expected.record.occurredAt,
      parseIndiaInput("2026-12-01 00:00"),
    );
    const monday = parseIndiaInput("2026-11-30 00:00");
    assert.equal(
      Date.parse(get("monday-boundary").expected.record.occurredAt),
      reportingStarts(monday).weekly - 1000,
    );
    const month = parseIndiaInput("2026-12-01 00:00");
    assert.equal(
      Date.parse(get("month-boundary").expected.record.occurredAt),
      reportingStarts(month).monthly - 1000,
    );
    assert.equal(get("unknown-time").expected.record.occurredAt, null);
  }
});

test("non-spending movements, failed/pending payments and controls have no spending effect", () => {
  const { corpus } = inputs();
  for (const item of corpus.cases) {
    if (
      item.expected.disposition !== "record" ||
      item.expected.record.kind !== "spending" ||
      item.expected.record.status !== "completed"
    )
      assert.equal(item.expected.spendingEffectPaise, 0, item.id);
  }
  assert.equal(
    corpus.cases.filter((item) => item.source.parts.length > 1).length,
    4,
  );
});

test("original acceptance thresholds remain predeclared and are not measured results", () => {
  const { experiment } = inputs();
  const targets = experiment.predeclaredTargets;
  assert.equal(targets.minimumConsentedExamplesPerBank, 100);
  assert.equal(targets.supportedCompletedPaymentRecall, 0.98);
  assert.equal(targets.autoAcceptedAmountAccuracy, 1);
  assert.equal(targets.autoAcceptedAccountAccuracy, 1);
  assert.equal(targets.duplicateFinancialRecords, 0);
  assert.equal(targets.nonSpendingCasesIncorrectlyCounted, 0);
  assert.equal(targets.foregroundReceiptToDisplayP95Seconds, 5);
  assert.equal(targets.automaticCompletedPurchaseClassificationCoverage, 0.9);
  assert.equal(targets.uncertainCasesMustEnterReview, 1);
  assert.match(targets.evaluation, /not measured results/);
  assert.equal(experiment.nativeIntegration.implemented, false);
});
