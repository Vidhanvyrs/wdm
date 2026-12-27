import test from "node:test";
import assert from "node:assert/strict";
import {createLedgerRepository} from "../frontend/src/transactions/repository.mjs";

test("restore rejects invalid extensions, interrupted writes and unsupported versions before retry",async()=>{
 const now=()=>"2026-12-01T12:00:00.000Z";
 let stored=null, fail=false;
 const db={getItem:async()=>stored,setItem:async(_,raw)=>{if(fail)throw Error("interrupted");stored=raw}};
 const source=createLedgerRepository(db,{now});
 await source.savePlan("cash",{income:200,limit:100});
 await source.savePlan("cash",{item:{id:"food",category:"Food & drinks",name:"Tea",limit:80}});
 await source.saveReminder({name:"Rent",date:"2026-12-04"});
 const valid=JSON.parse(stored);
 stored=null;
 const target=createLedgerRepository(db,{now});
 for(const patch of [{version:2},{deleted:["bad"]},{reminders:[{...valid.reminders[0],at:now()}]},{plans:{cash:{...valid.plans.cash,limit:-1}}}]){
   await assert.rejects(target.restore(JSON.stringify({...valid,...patch})));
   assert.equal(stored,null);
 }
 fail=true;
 await assert.rejects(target.restore(JSON.stringify(valid)),/interrupted/);
 assert.equal((await target.load()).plans,undefined);
 fail=false;
 await target.restore(JSON.stringify(valid));
 const recovered=await createLedgerRepository(db,{now}).load();
 assert.deepEqual(recovered.plans,valid.plans);
 assert.deepEqual(recovered.reminders,valid.reminders);
});
