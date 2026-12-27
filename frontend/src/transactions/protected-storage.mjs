import { decodeLedger } from "./ledger.mjs";
import { userLedgerKey } from "./repository.mjs";

export function protectedStorage(owner, native, legacy) {
  const key = userLedgerKey(owner);
  let revision;
  return {
    async getItem(requested) {
      if (requested !== key) throw new Error("Wrong ledger owner");
      let row = await native.read(owner);
      const old = await legacy.getItem(key);
      if (row.revision === "" && old !== null) {
        decodeLedger(old);
        const saved = await native.write(owner, "", old);
        row = await native.read(owner);
        if (row.revision !== saved.revision || row.value !== old)
          throw new Error("Migration could not be verified");
      }
      if (row.revision !== "") {
        decodeLedger(row.value);
        if (old !== null) {
          if (old !== row.value) throw new Error("Conflicting ledger copies");
          await legacy.removeItem(key);
        }
      }
      revision = row.revision;
      return row.value ?? null;
    },
    async setItem(requested, value) {
      if (requested !== key || revision === undefined)
        throw new Error("Reload ledger first");
      decodeLedger(value);
      revision = (await native.write(owner, revision, value)).revision;
    },
  };
}
