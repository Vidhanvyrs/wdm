import { useState } from "react";
import { View } from "react-native";
import * as Picker from "expo-document-picker";
import * as FS from "expo-file-system";
import { useLedger } from "./LedgerProvider";
import { indiaInput } from "./ledger.mjs";
import { preview } from "./statement.mjs";
import { Button, Type, Field } from "../ui/components";
export default function Statement({ close }) {
  const { accounts, clock } = useLedger();
  const [id, choose] = useState("");
  const [day, date] = useState(indiaInput(clock).slice(0, 10));
  const [rows, set] = useState([]);
  const [error, show] = useState("");
  const [busy, wait] = useState(false);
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
        ICICI, HDFC, Axis or SBI CSV · Confirm the account yourself if the
        statement omits its last four digits. Dates use India time.
      </Type>
      {accounts
        .filter((a) => a.type === "Bank" && a.bankName)
        .map((a) => (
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
        const edit = (patch) =>
          set((old) => old.map((r, j) => (j === i ? { ...r, ...patch } : r)));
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
            <Type>Classification requires review</Type>
          </View>
        );
      })}
      {!!error && <Type accessibilityRole="alert">{error}</Type>}
      <Button secondary onPress={close}>
        Cancel
      </Button>
    </>
  );
}
