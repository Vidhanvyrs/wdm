import { changeReminder } from "./reminders.mjs";
import { updatePlan } from "./report.mjs";
import { reconcile } from "./statement.mjs";
import { parseBankSms } from "./bank-sms.mjs";
import {
  indiaInput,
  createEmptyLedger,
  removeRecord,
  suppressed,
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
    saveReminder: (item) =>
      change((state) =>
        changeReminder(state, { ...item, id: item.id || id() }, now()),
      ),
    savePlan: (scope, patch) =>
      change((state) => updatePlan(state, scope, patch)),
    importRows: (rows, day) =>
      change((state) => reconcile(state, rows, day, now(), id)),
    removeRecord: (id) => change((state) => removeRecord(state, id)),
    restore: (raw) =>
      change((state) => {
        if (
          state.transactions.length ||
          state.accounts.length !== 1 ||
          state.plans ||
          state.reminders?.length ||
          state.accounts[0].name !== "Cash"
        )
          throw Error("Restore requires an empty workspace.");
        const backup = decodeLedger(raw);
        if (backup.transactions.some((t) => suppressed(state, t.source)))
          throw Error("Backup includes deleted entries.");
        return {
          ...backup,
          deleted: [
            ...new Set([...(state.deleted || []), ...(backup.deleted || [])]),
          ],
        };
      }),
    async ingestSms(source) {
      let outcome;
      await change((state) => {
        outcome = parseBankSms(source, state.accounts);
        if (!outcome.record) return state;
        if (suppressed(state, outcome.source)) {
          outcome = { disposition: "ignore", record: null };
          return state;
        }
        const prior = state.transactions.find(
          (t) =>
            t.source.origin === "sms" && t.source.key === outcome.source.key,
        );
        if (prior) {
          const same =
            [
              "amountPaise",
              "direction",
              "status",
              "recipient",
              "occurredAt",
              "kind",
            ].every(
              (k) =>
                ((k === "kind" && prior.source.detectedKind) ||
                  prior.original[k]) === outcome.record[k],
            ) && prior.source.hint?.suffix === outcome.source.hint.suffix;
          outcome = {
            disposition: same ? "duplicate" : "review",
            record: prior,
            reviewReasons: same ? [] : ["conflicting-reference"],
          };
          return state;
        }
        const incoming = outcome.record;
        if (
          incoming.accountId &&
          incoming.occurredAt &&
          state.transactions.some(
            (t) =>
              t.source.origin !== "sms" &&
              [t, t.original].some(
                (x) =>
                  x.accountId === incoming.accountId &&
                  x.direction === incoming.direction &&
                  x.amountPaise === incoming.amountPaise &&
                  indiaInput(x.occurredAt).slice(0, 10) ===
                    indiaInput(incoming.occurredAt).slice(0, 10),
              ),
          )
        ) {
          outcome.disposition = "review";
          outcome.reviewReasons.push("possible-duplicate");
          outcome.source.detectedKind = incoming.kind;
          outcome.source.label += " · possible duplicate";
          outcome.record = { ...incoming, kind: "unclassified" };
        }
        const next = addRecord(
          state,
          { ...outcome.record, source: outcome.source, id: id() },
          now(),
        );
        outcome.record = next.transactions[next.transactions.length - 1];
        return next;
      });
      return outcome;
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
