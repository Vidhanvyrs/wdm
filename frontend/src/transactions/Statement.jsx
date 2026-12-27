import { useState } from "react";
import { View } from "react-native";
import * as Picker from "expo-document-picker";
import * as FS from "expo-file-system";
import { useLedger } from "./LedgerProvider";
import { indiaInput } from "./ledger.mjs";
import { eligibleStatementAccount, preview, reviewRows } from "./statement.mjs";
import { Button, Type, Field } from "../ui/components";
export default function Statement({ close }) {
  const { accounts, clock, state, importRows } = useLedger();
  const [id, choose] = useState("");
  const [day, date] = useState(indiaInput(clock).slice(0, 10));
  const [rows, set] = useState([]);
  const [error, show] = useState("");
  const [busy, wait] = useState(false);
  const eligible = accounts.filter(eligibleStatementAccount);
  const statuses = reviewRows(state, rows, day, clock);
  async function pick() {
    wait(true);
    show("");
    set([]);
    try {
      const file = await Picker.getDocumentAsync({
        copyToCacheDirectory: true,
      });
      if (file.canceled) return;
      const a = file.assets[0];
      try {
        if (!/\.csv$/i.test(a.name) || !(a.size > 0 && a.size <= 1048576))
          throw Error("Choose a CSV up to 1 MB.");
        const data = await FS.readAsStringAsync(a.uri);
        set(
          preview(
            data,
            accounts.find((a) => a.id === id),
            day,
          ),
        );
      } finally {
        if (FS.cacheDirectory && a.uri.startsWith(FS.cacheDirectory))
          await FS.deleteAsync(a.uri, { idempotent: true });
      }
    } catch (e) {
      show(
        e.message?.includes("/")
          ? "Could not read the CSV. Check the file and date."
          : e.message,
      );
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <Type>
        Choose an ICICI, HDFC, Axis or SBI account. CSV needs date, description
        and separate debit and credit columns. Confirm the account yourself if
        the statement omits its last four digits. Dates use India time.
      </Type>
      {eligible.length === 0 && (
        <Type>
          In Settings, add or edit a Bank account with its bank name and last
          four digits. Then return here to choose it.
        </Type>
      )}
      {eligible.map((a) => (
        <Button
          disabled={busy}
          key={a.id}
          secondary={id !== a.id}
          onPress={() => {
            choose(a.id);
            set([]);
          }}
        >
          {a.name} · {a.suffix}
        </Button>
      ))}
      <Field
        editable={!busy}
        label="Day (YYYY-MM-DD)"
        value={day}
        onChangeText={(v) => {
          date(v);
          set([]);
        }}
      />
      <Button disabled={!id || busy} onPress={pick}>
        Choose CSV
      </Button>
      {rows.map((row, i) => {
        const status = statuses[i];
        const edit = (patch) =>
          set((old) =>
            old.map((r, j) =>
              j === i
                ? { ...r, selected: false, distinct: false, ...patch }
                : r,
            ),
          );
        return (
          <View key={i} style={{ gap: 8 }}>
            <Type>
              {i + 1} · {row.direction}
            </Type>
            {Object.entries({
              recipient: "Recipient",
              amount: "Amount (₹)",
              payment: "Payment (YYYY-MM-DD HH:mm)",
            }).map(([k, label]) => (
              <Field
                key={k}
                label={label}
                value={row[k]}
                onChangeText={(v) => edit({ [k]: v })}
              />
            ))}
            <Type>{status}</Type>
            {[
              "unclassified",
              "own-transfer",
              row.direction === "credit" ? "income" : "spending",
            ].map((kind) => (
              <Button
                key={kind}
                secondary={row.kind !== kind}
                onPress={() => edit({ kind })}
              >
                {kind}
              </Button>
            ))}
            <Button
              disabled={
                busy ||
                (!row.selected &&
                  !(status === "New" || status.startsWith("Possible")))
              }
              secondary={!row.selected}
              onPress={() =>
                edit({
                  selected: !row.selected,
                  distinct: status.startsWith("Possible"),
                })
              }
            >
              {row.selected
                ? "Exclude row"
                : status.startsWith("Possible")
                  ? "Confirm separate payment"
                  : "Include row"}
            </Button>
          </View>
        );
      })}
      {rows.length > 0 && (
        <Button
          disabled={
            busy ||
            statuses.some((s) => s.startsWith("Recheck")) ||
            !rows.some((r) => r.selected)
          }
          onPress={async () => {
            wait(true);
            try {
              await importRows(rows, day);
              close();
            } catch {
              show("Could not import. Review duplicates and retry.");
            } finally {
              wait(false);
            }
          }}
        >
          Save selected · spending +₹
          {(
            rows.reduce(
              (sum, r) =>
                sum +
                (r.selected && r.kind === "spending"
                  ? Math.round(Number(r.amount) * 100)
                  : 0),
              0,
            ) / 100
          ).toFixed(2)}
        </Button>
      )}
      {!!error && <Type accessibilityRole="alert">{error}</Type>}
      <Button secondary onPress={close}>
        Cancel
      </Button>
    </>
  );
}
