import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { preview } from "../frontend/src/transactions/statement.mjs";

test("Android recovery guide fixture isolates dates and reconciles exact amounts", () => {
  const csv = readFileSync(new URL("../docs/qa/recovery.csv", import.meta.url), "utf8");
  for (const bankName of ["SBI", "ICICI", "HDFC", "Axis"]) {
    const account = { id: "qa", bankName, suffix: "0011", type: "Bank" };
    const rows = preview(csv, account, "2026-12-01");
    assert.equal(rows.length, 3);
    assert.equal(rows.filter(r => r.direction === "debit").reduce((sum,r) => sum + r.originalAmount, 0), 6234);
    assert.equal(rows.find(r => r.direction === "credit").originalAmount, 20000);
    assert.equal(preview(csv, account, "2026-12-02").length, 1);
  }
});
