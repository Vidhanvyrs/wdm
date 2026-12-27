import test from "node:test";
import assert from "node:assert/strict";
import {voiceDraft} from "../frontend/src/transactions/voice.mjs";
test("recognition supplies only editable amount and recipient",()=>{
 assert.deepEqual(voiceDraft("Paid ₹12.50 to Test Cafe."),{amount:"12.50",recipient:"Test Cafe"});
 assert.equal(voiceDraft("200 rupees to Ravi").recipient,"Ravi");
});
test("cancel, noise, unsupported language, partial and ambiguous drafts fail closed",()=>{
 for(const value of [null,undefined,"","uh 80 to Raj","दस रुपये","12 to","0 to Cafe","20 to Raj or Ram","20 to Raj yesterday","12 to Cafe 40"]) assert.equal(voiceDraft(value),null,value);
});
