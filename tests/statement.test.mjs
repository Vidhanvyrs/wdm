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
