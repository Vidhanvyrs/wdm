import { useAlerts } from "./useAlerts";

import { clearInbox, useSms } from "./sms";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Platform, View } from "react-native";
import { requireNativeModule } from "expo-modules-core";
import { protectedStorage } from "./protected-storage.mjs";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createLedgerRepository, userLedgerKey } from "./repository.mjs";
import { createEmptyLedger, selectTotals } from "./ledger.mjs";
import { sampleRecords } from "./samples.mjs";
import { Type, Button } from "../ui/components";
import { color } from "../ui/theme";

const none = [];
const Context = createContext(null);
const empty = createEmptyLedger();
export function LedgerProvider({ userId = null, children }) {
  const [generation, reload] = useState(0);
  const repository = useMemo(
    () =>
      userId
        ? createLedgerRepository(
            Platform.OS === "android"
              ? protectedStorage(
                  userId,
                  requireNativeModule("WdmLedger"),
                  AsyncStorage,
                )
              : AsyncStorage,
            {
              storageKey: userLedgerKey(userId),
            },
          )
        : null,
    // A retry must discard the cached snapshot and read the current native revision.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [userId, generation],
  );
  const owner = useRef(repository);
  owner.current = repository;
  const [stored, setStored] = useState({ owner: null, snapshot: null });
  const [activity, setActivity] = useState({
    owner: null,
    error: "",
    writes: 0,
  });
  const snapshot = stored.owner === repository ? stored.snapshot : null;
  const { error, writes } =
    activity.owner === repository ? activity : { error: "", writes: 0 };
  const [clock, setClock] = useState(() => new Date().toISOString());
  const load = useCallback(() => {
    if (!repository) return;
    setActivity({ owner: repository, writes: 0, error: "" });
    repository
      .load()
      .then((value) => {
        if (owner.current === repository)
          setStored({ owner: repository, snapshot: value });
      })
      .catch(() => {
        if (owner.current === repository)
          setActivity((current) => ({
            ...current,
            owner: repository,
            error:
              "Could not open local records. Stored data has not been replaced.",
          }));
      });
  }, [repository]);
  useEffect(() => {
    if (!repository) return;
    const unsubscribe = repository.subscribe((value) => {
      if (owner.current === repository)
        setStored({ owner: repository, snapshot: value });
    });
    load();
    return unsubscribe;
  }, [load, repository]);
  useEffect(() => {
    const timer = globalThis.setInterval(
      () => setClock(new Date().toISOString()),
      30000,
    );
    return () => globalThis.clearInterval(timer);
  }, []);
  function updateActivity(change) {
    if (owner.current !== repository) return;
    setActivity((current) => ({
      owner: repository,
      ...change(
        current.owner === repository ? current : { error: "", writes: 0 },
      ),
    }));
  }
  async function run(action) {
    if (!snapshot || owner.current !== repository)
      throw new Error("Local records are still loading.");
    updateActivity((current) => ({ ...current, writes: current.writes + 1 }));
    try {
      const result = await action();
      updateActivity((current) => ({ ...current, error: "" }));
      if (owner.current === repository) setClock(new Date().toISOString());
      return result;
    } catch (failure) {
      updateActivity((current) => ({
        ...current,
        error:
          "Could not confirm this change. Reload and check History before retrying.",
      }));
      throw failure;
    } finally {
      updateActivity((current) => ({ ...current, writes: current.writes - 1 }));
    }
  }
  const alertStatus = useAlerts(snapshot ? snapshot.reminders || none : null);
  const smsStatus = useSms(repository, userId, !!snapshot);
  const state = snapshot || empty;
  const accounts = state.accounts.filter((account) => !account.archived);
  const totals = selectTotals(state, clock);
  return (
    <Context.Provider
      value={{
        state,
        smsStatus,
        accounts,
        allAccounts: state.accounts,
        accountId: state.preferredAccountId,
        activeAccount: accounts.find(
          (account) => account.id === state.preferredAccountId,
        ),
        ready: snapshot !== null,
        busy: writes > 0,
        error,
        clock,
        totals,
        retry: () => reload((n) => n + 1),
        alertStatus,
        removeRecord: (id) => run(() => repository.removeRecord(id)),
        restore: (raw) => run(() => repository.restore(raw)),
        saveReminder: (item) => run(() => repository.saveReminder(item)),
        savePlan: (scope, patch) =>
          run(() => repository.savePlan(scope, patch)),
        importRows: (rows, day) => run(() => repository.importRows(rows, day)),
        add: (input) => run(() => repository.add(input)),
        edit: (id, patch) => run(() => repository.edit(id, patch)),
        saveAccount: (input) => run(() => repository.saveAccount(input)),
        removeAccount: (id) => run(() => repository.archiveAccount(id)),
        setAccountId: (id) => run(() => repository.selectScope(id)),
        reset: () =>
          run(async () => {
            await clearInbox(userId);
            return repository.reset();
          }),
        loadSamples: () =>
          run(() =>
            repository.addSamples(sampleRecords(new Date().toISOString())),
          ),
      }}
    >
      {error !== "" && (
        <View style={{ padding: 14, gap: 8, backgroundColor: color.peach }}>
          <Type variant="small" accessibilityRole="alert">
            {error}
          </Type>
          <Button secondary onPress={() => reload((n) => n + 1)}>
            Retry local storage
          </Button>
        </View>
      )}
      {children}
    </Context.Provider>
  );
}
export const useLedger = () => useContext(Context);
