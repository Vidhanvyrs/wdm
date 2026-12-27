import {
  createEmptyLedger,
  decodeLedger,
  addRecord,
  editRecord,
  saveAccount,
  archiveAccount,
  selectScope,
} from "./ledger.mjs";
export const STORAGE_KEY = "wdm:development-ledger:v1";
export function userLedgerKey(userId) {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      userId || "",
    )
  )
    throw new Error("A verified user ID is required for local records.");
  return `${STORAGE_KEY}:user:${userId}`;
}
export function createLedgerRepository(
  storage,
  {
    storageKey = STORAGE_KEY,
    now = () => new Date().toISOString(),
    id = () =>
      `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`,
  } = {},
) {
  let state,
    loading,
    queue = Promise.resolve();
  const listeners = new Set();
  const load = () =>
    state
      ? Promise.resolve(state)
      : (loading ||= storage
          .getItem(storageKey)
          .then((raw) => {
            state = raw === null ? createEmptyLedger() : decodeLedger(raw);
            return state;
          })
          .catch((error) => {
            loading = null;
            throw error;
          }));
  async function change(apply) {
    const work = queue.then(async () => {
      await load();
      const next = apply(state);
      if (next !== state) {
        await storage.setItem(storageKey, JSON.stringify(next)); // Publish only after a successful write.
        state = next;
        listeners.forEach((listener) => listener(state));
      }
      return state;
    });
    queue = work.catch(() => {});
    return work;
  }
  return {
    load,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    async add(input) {
      const recordId = input.id || id();
      const result = await change((state) =>
        addRecord(state, { ...input, id: recordId }, now()),
      );
      return result.transactions.find(
        (record) =>
          record.id === recordId ||
          (input.source?.key &&
            record.source.origin === input.source.origin &&
            record.source.key === input.source.key),
      );
    },
    edit: (recordId, patch) =>
      change((state) => editRecord(state, recordId, patch, now())),
    saveAccount: (input) =>
      change((state) => saveAccount(state, { ...input, id: input.id || id() })),
    archiveAccount: (accountId) =>
      change((state) => archiveAccount(state, accountId)),
    selectScope: (accountId) =>
      change((state) => selectScope(state, accountId)),
    addSamples: (records) =>
      change((state) => {
        if (!state.accounts.some((a) => a.id === "sample-bank")) {
          state = {
            ...state,
            accounts: [
              ...state.accounts,
              {
                id: "sample-bank",
                name: "Sample bank",
                type: "Bank",
                suffix: "0000",
                archived: false,
                icon: "business-outline",
              },
            ],
          };
        }
        return records.reduce(
          (next, record) =>
            addRecord(
              next,
              { ...record, accountId: record.accountId ? "sample-bank" : null },
              now(),
            ),
          state,
        );
      }),
    reset: () => change(() => createEmptyLedger()),
  };
}
