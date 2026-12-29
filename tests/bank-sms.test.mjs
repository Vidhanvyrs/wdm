import test from "node:test";
import assert from "node:assert/strict";
import { loadFixtureInputs } from "../scripts/check-bank-fixtures.mjs";
import { createLedgerRepository } from "../frontend/src/transactions/repository.mjs";
import { parseBankSms } from "../frontend/src/transactions/bank-sms.mjs";
import { spendingEffect } from "../frontend/src/transactions/ledger.mjs";
const { corpus } = loadFixtureInputs();
const names = {
  sbi: "SBI",
  hdfc: "HDFC Bank",
  icici: "ICICI Bank",
  axis: "Axis Bank",
};
function memory() {
  let raw = null;
  return {
    getItem: async () => raw,
    setItem: async (k, v) => {
      raw = v;
    },
  };
}
for (const item of corpus.cases)
  test(item.split + " " + item.id, async () => {
    const repo = createLedgerRepository(memory());
    for (const a of item.knownAccounts)
      await repo.saveAccount({
        id: a.id,
        name: a.id,
        type: "Bank",
        suffix: a.lastFour,
        bankName: names[a.bank],
      });
    const { source, expected } = item;
    if (expected.duplicateOf)
      await repo.ingestSms(
        corpus.cases.find((c) => c.id === expected.duplicateOf).source,
      );
    const before = await repo.load();
    const result = await repo.ingestSms(source);
    assert.equal(result.disposition, expected.disposition);
    assert.deepEqual(result.reviewReasons, expected.reviewReasons);
    if (expected.record) {
      for (const [k, v] of Object.entries(expected.record))
        assert.equal(result.record[k], v, k);
      if (!expected.duplicateOf) {
        assert.equal(result.record.source.receivedAt, source.receiptAt);
        assert.equal(result.record.source.readAt, source.firstReadAt);
      }
    } else assert.equal(result.record, null);
    const added = (await repo.load()).transactions.slice(
      before.transactions.length,
    );
    assert.equal(
      added.reduce((n, t) => n + spendingEffect(t), 0),
      expected.spendingEffectPaise,
    );
  });
const sample = corpus.cases[0].source;
test("distinct local formats preserve paise, unknown purpose and IST", () => {
  for (const [sender, body] of [
    [
      "TEST-SBI",
      "A/C XX0012 debited INR 1,23,456.07 on 2026-12-01 12:00 IST; UPI purchase; Cafe; Ref A",
    ],
    [
      "TEST-HDFC",
      "Rs. 123456.07 debited A/c *0012 at 2026-12-01 12:00 IST - UPI purchase; Cafe; Ref A",
    ],
    [
      "TEST-ICICI",
      "ICICI Bank Acct X0012: debited Rs 123456.07; Cafe; UPI purchase; 2026-12-01 12:00 IST; Ref A",
    ],
    [
      "TEST-AXIS",
      "INR 123456.07 debited AXIS XX0012; UPI purchase; Cafe; 2026-12-01 12:00 IST; Ref A",
    ],
  ]) {
    const parse = (text) =>
      parseBankSms({ ...sample, sender, parts: [text] }, [
        { id: "a", suffix: "0012", type: "Bank", bankName: sender.slice(5) },
      ]);
    const result = parse(body);
    assert.equal(result.disposition, "record");
    assert.equal(result.record.amountPaise, 12345607);
    assert.equal(result.record.occurredAt, "2026-12-01T06:30:00.000Z");
    assert.equal(
      parse(body.replace("UPI purchase", "UPI")).disposition,
      "review",
    );
    assert.equal(parse(body + " Balance INR 100").manualRoute, "/log-spend");
  }
});
test("replay after restart preserves corrections and conflicting amounts require review", async () => {
  const store = memory();
  const repo = createLedgerRepository(store);
  const first = await repo.ingestSms(sample);
  await repo.edit(first.record.id, { amountPaise: 222 });
  const reopened = createLedgerRepository(store);
  const duplicate = await reopened.ingestSms({
    ...sample,
    identity: "changed",
  });
  assert.equal(duplicate.disposition, "duplicate");
  assert.equal(duplicate.record.amountPaise, 222);
  const conflict = await reopened.ingestSms({
    ...sample,
    parts: [sample.parts[0].replace("123.45", "500.00")],
  });
  assert.equal(conflict.disposition, "review");
  assert.equal((await reopened.load()).transactions.length, 1);
  assert.ok(!(await store.getItem()).includes("SYNTHETIC TEST ONLY"));
});
test("backup restoration preserves corrections and deletion suppresses replay",async()=>{
 const db=memory(),repo=createLedgerRepository(db);
 const {record}=await repo.ingestSms(sample);
 await repo.edit(record.id,{amountPaise:310});
 const backup=await db.getItem();
 const other=createLedgerRepository(memory());
 await other.restore(backup);
 assert.equal((await other.load()).transactions[0].edits.length,1);
 await assert.rejects(other.restore(backup));
 await repo.removeRecord(record.id);
 await repo.ingestSms(sample);
 assert.equal((await repo.load()).transactions.length,0);
 await assert.rejects(repo.restore(backup));
});

test("private Android purchase is scoped, counted once and remains editable",async()=>{
 const db=memory(),repo=createLedgerRepository(db);
 const alert={type:"Card",bank:"HDFC Bank",suffix:"0011",amount:"1,250.75",time:"2026-12-28 21:35:12",recipient:"Tea Shop",purchase:true,fingerprint:"a".repeat(64)};
 const source={alert,receiptAt:"2026-12-28T16:06:00.000Z",firstReadAt:"2026-12-28T16:06:10.000Z"};
 await repo.saveAccount({type:"Card",bankName:"HDFC",id:"card",name:"Daily",suffix:"0011"});
 const {record}=await repo.ingestSms(source);
 assert.equal(record.accountId,"card");
 assert.equal(record.occurredAt,"2026-12-28T16:05:12.000Z");
 assert.equal(record.source.isSample,false);
 assert.equal(spendingEffect(record),125075);
 await repo.edit(record.id,{amountPaise:500});
 assert.equal((await repo.ingestSms(source)).disposition,"duplicate");
 assert.equal((await repo.load()).transactions[0].amountPaise,500);
 for(const patch of [{time:""},{time:"2026-12-29 00:00:00"},{suffix:"0000"},{purchase:false},{recipient:""}]){
 const result=parseBankSms({...source,alert:{...alert,...patch}},(await repo.load()).accounts);
 assert.equal(result.disposition,"review");
 assert.equal(spendingEffect(result.record),0);
 }
});
