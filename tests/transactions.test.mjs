import { test } from "node:test";
import assert from "node:assert/strict";
import { setTimeout as pause } from "node:timers/promises";
import {
  createEmptyLedger,
  saveAccount,
  selectScope,
  matchAccount,
  parseAmount,
  parseIndiaInput,
  indiaInput,
  reportingStarts,
  addRecord,
  editRecord,
  archiveAccount,
  selectTotals,
  sortedHistory,
  decodeLedger,
  needsReview,
} from "../frontend/src/transactions/ledger.mjs";
import {
  createLedgerRepository,
  STORAGE_KEY,
} from "../frontend/src/transactions/repository.mjs";
import { sampleRecords } from "../frontend/src/transactions/samples.mjs";
const bank = {
  id: "hdfc",
  name: "Everyday",
  type: "Bank",
  bankName: "Example Bank",
  suffix: "0012",
};
function withBank() {
  return selectScope(saveAccount(createEmptyLedger(), bank), bank.id);
}
const now = "2026-12-03T09:30:00.000Z";
const manual = (id, extra = {}) => ({
  id,
  amountPaise: 101,
  recipient: "Test shop",
  accountId: "hdfc",
  category: "Shopping",
  kind: "spending",
  direction: "debit",
  status: "completed",
  occurredAt: now,
  ...extra,
});
function memoryStorage(initial = null) {
  const data = new Map(initial === null ? [] : [[STORAGE_KEY, initial]]);
  return {
    data,
    async getItem(key) {
      return data.get(key) ?? null;
    },
    async setItem(key, value) {
      await pause(2);
      data.set(key, value);
    },
  };
}

test("currency uses integer paise and rejects ambiguous amounts", () => {
  assert.equal(parseAmount("0.10"), 10);
  assert.equal(parseAmount("123.52"), 12352);
  for (const invalid of ["0", "-1", "1.001", "1e3", "abc", "1,000"])
    assert.throws(() => parseAmount(invalid));
});
test("India calendar boundaries include Monday, month rollover, and valid local dates", () => {
  const monday = reportingStarts("2026-12-06T18:30:00.000Z");
  assert.equal(monday.daily, Date.parse("2026-12-06T18:30:00.000Z"));
  assert.equal(monday.weekly, monday.daily);
  const sunday = reportingStarts("2026-12-06T18:29:59.000Z");
  assert.equal(sunday.weekly, Date.parse("2026-11-29T18:30:00.000Z"));
  assert.equal(
    reportingStarts(now).monthly,
    Date.parse("2026-11-30T18:30:00.000Z"),
  );
  assert.equal(parseIndiaInput("2026-12-03 15:00"), now);
  assert.equal(indiaInput(now), "2026-12-03 15:00");
  assert.throws(() => parseIndiaInput("2026-02-30 10:00"));
});
test("delayed SMS uses payment date, and uncertain, transfer, failed, or pending records do not inflate today", () => {
  let state = sampleRecords(now).reduce(
    (state, record) => addRecord(state, record, now),
    withBank(),
  );
  assert.equal(selectTotals(state, now).daily.netPaise, 12352);
  assert.equal(selectTotals(state, now).weekly.netPaise, 112252);
  assert(
    needsReview(state.transactions.find((record) => record.accountId === null)),
  );
  const delayed = state.transactions.find((record) =>
    record.recipient.includes("groceries"),
  );
  assert.equal(delayed.source.readAt, now);
  assert.notEqual(delayed.occurredAt, now);
  state = addRecord(
    state,
    manual("failed", { status: "failed", amountPaise: 999999 }),
    now,
  );
  assert.equal(selectTotals(state, now).daily.netPaise, 12352);
});
test("edits change the financial total, retain original evidence, and survive source replay", () => {
  const input = sampleRecords(now)[0];
  let state = addRecord(withBank(), input, now);
  const original = state.transactions[0];
  state = editRecord(
    state,
    input.id,
    { amountPaise: 8000, recipient: "Corrected cafe" },
    "2026-12-03T10:00:00.000Z",
  );
  assert.equal(selectTotals(state, now).daily.netPaise, 8000);
  assert.deepEqual(state.transactions[0].source, original.source);
  assert.equal(state.transactions[0].original.amountPaise, 12352);
  assert.equal(state.transactions[0].edits[0].before.amountPaise, 12352);
  assert.equal(state.transactions[0].edits[0].after.amountPaise, 8000);
  const replay = addRecord(
    state,
    { ...input, id: "another-parse-id", amountPaise: 999999 },
    now,
  );
  assert.strictEqual(replay, state);
  assert.throws(() => editRecord(state, input.id, { source: {} }, now));
  const moved = editRecord(
    state,
    input.id,
    { occurredAt: parseIndiaInput("2026-12-02 10:00") },
    now,
  );
  assert.equal(selectTotals(moved, now).daily.netPaise, 0);
});
test("linked refunds count on their own dates, and cash/account scopes stay distinct", () => {
  let state = addRecord(
    withBank(),
    manual("old-purchase", {
      occurredAt: "2026-11-15T10:00:00.000Z",
      amountPaise: 50000,
    }),
    now,
  );
  state = addRecord(
    state,
    manual("refund", {
      direction: "credit",
      kind: "refund",
      relatedTransactionId: "old-purchase",
      amountPaise: 20000,
    }),
    now,
  );
  state = addRecord(
    state,
    manual("cash", { accountId: "cash", amountPaise: 8000 }),
    now,
  );
  assert.equal(selectTotals(state, now).daily.netPaise, -20000);
  assert.equal(selectTotals(state, now, "all").daily.netPaise, -12000);
  assert.equal(selectTotals(state, now, "cash").daily.netPaise, 8000);
  assert.throws(() =>
    editRecord(state, "old-purchase", { kind: "own-transfer" }, now),
  );
});
test("archiving an account preserves history and switching sort uses read time", () => {
  let state = addRecord(
    withBank(),
    manual("old-read-now", {
      occurredAt: "2026-12-01T10:00:00.000Z",
      source: {
        origin: "sms",
        key: "sms-1",
        receivedAt: "2026-12-01T10:00:00.000Z",
        readAt: now,
        isSample: true,
        label: "Test",
      },
    }),
    now,
  );
  state = addRecord(
    state,
    manual("new-manual", { occurredAt: "2026-12-02T10:00:00.000Z" }),
    "2026-12-02T10:00:00.000Z",
  );
  assert.equal(sortedHistory(state)[0].id, "new-manual");
  assert.equal(sortedHistory(state, { order: "readAt" })[0].id, "old-read-now");
  state = archiveAccount(state, "hdfc");
  assert.equal(state.transactions.length, 2);
  assert.equal(state.preferredAccountId, "cash");
  assert.equal(
    sortedHistory(state, { source: "sms", query: "Test shop" }).length,
    1,
  );
});
test("repository serializes writes and restores edits after a fresh instance loads", async () => {
  const storage = memoryStorage(JSON.stringify(withBank()));
  const repo = createLedgerRepository(storage, { now: () => now });
  await Promise.all([repo.add(manual("one")), repo.add(manual("two"))]);
  await repo.edit("one", { amountPaise: 555 });
  assert.equal((await repo.load()).transactions[0].amountPaise, 555);
  const reopened = await createLedgerRepository(storage).load();
  assert.equal(reopened.transactions.length, 2);
  assert.equal(reopened.transactions[0].edits.length, 1);
  assert.equal(reopened.transactions[0].amountPaise, 555);
});
test("failed writes do not publish false success, and corrupted data is never silently replaced", async () => {
  const storage = memoryStorage(JSON.stringify(withBank()));
  const repo = createLedgerRepository(storage, { now: () => now });
  await repo.add(manual("saved"));
  let notifications = 0;
  repo.subscribe(() => notifications++);
  storage.setItem = async () => {
    throw new Error("quota");
  };
  await assert.rejects(repo.edit("saved", { amountPaise: 999 }));
  assert.equal((await repo.load()).transactions[0].amountPaise, 101);
  assert.equal(notifications, 0);
  const corrupt = memoryStorage("{broken");
  await assert.rejects(createLedgerRepository(corrupt).load());
  assert.equal(corrupt.data.get(STORAGE_KEY), "{broken");
  assert.throws(() =>
    decodeLedger(JSON.stringify({ ...withBank(), version: 999 })),
  );
});

import { protectedStorage } from "../frontend/src/transactions/protected-storage.mjs";
import * as repos from "../frontend/src/transactions/repository.mjs";

test("migration survives interruption, preserves corrections and rejects stale writers", async () => {
  const a = "11111111-1111-4111-8111-111111111111",
    b = "22222222-2222-4222-8222-222222222222";
  const key = repos.userLedgerKey(a);
  const data = new Map([[repos.STORAGE_KEY, "shared"]]),
    rows = new Map();
  let fail = true;
  const legacy = {
    getItem: async (k) => data.get(k) ?? null,
    setItem: async (k, v) => data.set(k, v),
    removeItem: async (k) => {
      if (fail) throw Error("interrupted");
      data.delete(k);
    },
  };
  const native = {
    read: async (id) => rows.get(id) ?? { revision: "" },
    write: async (id, rev, value) => {
      if ((rows.get(id)?.revision ?? "") !== rev) throw Error("stale");
      const row = { revision: String(Number(rev) + 1), value };
      rows.set(id, row);
      return row;
    },
  };
  const open = (id) =>
    repos.createLedgerRepository(protectedStorage(id, native, legacy), {
      storageKey: repos.userLedgerKey(id),
    });
  const old = repos.createLedgerRepository(legacy, { storageKey: key });
  const entry = await old.add({
    recipient: "Synthetic",
    amountPaise: 100,
    accountId: "cash",
    category: "Other",
    occurredAt: new Date().toISOString(),
    kind: "spending",
    direction: "debit",
    status: "completed",
  });
  await old.edit(entry.id, { amountPaise: 200 });
  await assert.rejects(open(a).load(), /interrupted/);
  assert.equal(data.get(key), rows.get(a).value);
  fail = false;
  const first = open(a),
    second = open(a);
  assert.deepEqual(await first.load(), await old.load());
  await second.load();
  assert.equal(data.has(key), false);
  assert.equal(data.get(repos.STORAGE_KEY), "shared");
  assert.equal((await open(b).load()).transactions.length, 0);
  await first.edit(entry.id, { amountPaise: 300 });
  await assert.rejects(second.edit(entry.id, { amountPaise: 400 }), /stale/);
  assert.equal((await open(a).load()).transactions[0].amountPaise, 300);
  data.set(repos.userLedgerKey(b), '{"version":999}');
  await assert.rejects(open(b).load());
  assert.equal(rows.has(b), false);
});

test("cash-only startup, arbitrary banks, collisions, edits and preferred scope survive restart", async () => {
  const storage = memoryStorage();
  const open = () => createLedgerRepository(storage);
  const repo = open();
  assert.deepEqual(
    (await repo.load()).accounts.map((a) => a.id),
    ["cash"],
  );
  for (const suffix of ["123", "12345", "A012", 1234])
    await assert.rejects(repo.saveAccount({ ...bank, suffix }));
  await assert.rejects(repo.saveAccount({ ...bank, bankName: " " }));
  await assert.rejects(repo.saveAccount({ ...bank, name: "12345678" }));
  await repo.saveAccount(bank);
  await repo.selectScope(bank.id);
  await repo.saveAccount({ ...bank, name: "Rent" });
  const saved = await open().load();
  assert.equal(saved.preferredAccountId, bank.id);
  assert.equal(saved.accounts.find((a) => a.id === bank.id).name, "Rent");
  assert.equal(matchAccount(saved.accounts, { suffix: "0012" }), bank.id);
  assert.equal(matchAccount(saved.accounts, { suffix: "1111" }), null);
  await repo.saveAccount({
    ...bank,
    id: "other",
    name: "Bills",
    bankName: "Local Cooperative",
  });
  const both = (await open().load()).accounts;
  assert.equal(matchAccount(both, { suffix: "0012" }), null);
  assert.equal(
    matchAccount(both, { suffix: "0012", bankName: "local cooperative" }),
    "other",
  );
  await repo.saveAccount({ ...bank, id: "third", name: "Travel" });
  assert.equal(matchAccount((await repo.load()).accounts, bank), null);
  await repo.archiveAccount(bank.id);
  assert.equal((await open().load()).preferredAccountId, "cash");
  await repo.selectScope("all");
  assert.equal((await open().load()).preferredAccountId, "all");
});
test("old accounts preserve history and require confirmation before matching", async () => {
  const old = addRecord(withBank(), manual("prior"), now);
  delete old.accounts[1].bankName;
  const repo = createLedgerRepository(memoryStorage(JSON.stringify(old)));
  assert.equal(matchAccount((await repo.load()).accounts, bank), null);
  await repo.saveAccount(bank);
  await repo.addSamples(sampleRecords(now));
  const state = await repo.load();
  assert.equal(state.transactions[0].accountId, bank.id);
  assert.equal(selectTotals(state, now).daily.netPaise, 101);
  assert.equal(matchAccount(state.accounts, bank), bank.id);
});
