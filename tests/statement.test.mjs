import test from "node:test";
import assert from "node:assert/strict";
import {preview} from "../frontend/src/transactions/statement.mjs";
const day="2026-12-01";
const account={type:"Bank",id:"a",bankName:"SBI",suffix:"0011"};
const csv='Txn Date,Description,Debit,Credit,Last Four\n01/12/2026,"Tea, Inc","1,000.05",,0011';
test("local CSV preserves precision, quoted text and uncertainty",()=>{
 for(const bankName of ["Axis Bank","ICICI","HDFC","SBI"]){
 const [row]=preview(csv,{...account,bankName},day);
 assert.equal(row.recipient,"Tea, Inc");
 assert.equal(row.amount,"1000.05");
 assert.equal(row.payment,day);
 assert.equal(row.selected,false);
 }
 for(const bad of [csv.replace("0011","0012"),csv.replace(",,",",90,"),csv.replace("01/12","02/12"),csv.replace("Debit","Balance")])assert.throws(()=>preview(bad,account,day));
});
import {createLedgerRepository} from "../frontend/src/transactions/repository.mjs";
test("atomic import, correction and replay",async()=>{
 let data=null;
 const repo=createLedgerRepository({getItem:async()=>data,setItem:async(_,v)=>{data=v}});
 await repo.saveAccount({...account,name:"Daily"});
 const row={...preview(csv,account,day)[0],selected:true,payment:day+" 12:00",kind:"spending"};
 await assert.rejects(repo.importRows([row,row],day));
 assert.equal((await repo.load()).transactions.length,0);
 const saved=await repo.importRows([row],day);
 await repo.edit(saved.transactions[0].id,{amountPaise:500});
 await assert.rejects(repo.importRows([row],day));
 assert.equal((await repo.load()).transactions[0].amountPaise,500);
});

import {reviewRows} from "../frontend/src/transactions/statement.mjs";
test("review same-file conflicts and hold delayed SMS out of spending",async()=>{
 const now="2026-12-02T00:00:00.000Z";
 const repo=createLedgerRepository({getItem:async()=>null,setItem:async()=>{}},{now:()=>now});
 await repo.saveAccount({...account,name:"Daily"});
 const row={...preview(csv,account,day)[0],selected:true,payment:day+" 12:00",kind:"spending"};
 const second={...row,key:"second",payment:day+" 12:10",selected:false};
 assert.match(reviewRows(await repo.load(),[row,second],day,now)[1],/^Possible match/);
 await repo.importRows([row,{...second,selected:true,distinct:true}],day);
 const sms=await repo.ingestSms({sender:"TEST-SBI",parts:["SYNTHETIC TEST ONLY | SBI | purchase | INR 1000.05 | account XX0011 | debit | completed | Tea | paymentTime=2026-12-01T06:30:00.000Z | ref=LATE"],receiptAt:now,firstReadAt:now});
 assert.equal(sms.disposition,"review");
 assert.equal(sms.record.kind,"unclassified");
 assert.ok(sms.reviewReasons.includes("possible-duplicate"));
});

import { eligibleStatementAccount } from "../frontend/src/transactions/statement.mjs";
test("synthetic statement variants retain the payment day and require explicit time",()=>{
 for(const [bankName,header,row] of [
  ["ICICI Bank","Transaction Date,Transaction Remarks,Withdrawal Amount (INR),Deposit Amount (INR)","01/12/2026,Tea,20.50,"],
  ["HDFC Bank","Date,Narration,Chq./Ref.No.,Value Dt,Withdrawal Amt.,Deposit Amt.","01/12/26,Tea,123,02/12/26,20.50,"],
  ["Axis Bank","Tran Date,Particulars,Debit,Credit,Balance","01-12-2026,Tea,20.50,,90"],
  ["State Bank of India","Txn Date,Value Date,Description,Debit,Credit","1 Dec 2026,2 Dec 2026,Tea,20.50,-"]
 ]){
  const [entry]=preview(header+"\n"+row,{...account,bankName},day);
  assert.equal(entry.payment,day);
  assert.equal(entry.originalAmount,2050);
 }
 assert.equal(eligibleStatementAccount({...account,archived:true}),false);
 assert.equal(eligibleStatementAccount({...account,type:"Card"}),false);
 assert.equal(eligibleStatementAccount({...account,bankName:"Another bank"}),false);
 assert.throws(()=>preview(csv.replace("01/12/2026","1 Xxx 2026"),account,day));
});
