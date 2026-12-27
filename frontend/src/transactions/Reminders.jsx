import { useState } from "react";
import { Platform, View } from "react-native";
import { Button, Field, Type } from "../ui/components";
import { useLedger } from "./LedgerProvider";
const api = Platform.OS === "android" ? require("expo-notifications") : null;
export default function Reminders() {
  const { state, saveReminder, alertStatus, busy } = useLedger();
  const [draft, set] = useState({ name: "", date: "" });
  const [error, show] = useState("");
  async function save(item) {
    try {
      if (api && !item.remove) {
        await api.setNotificationChannelAsync("default", {
          name: "Reminders",
          importance: 3,
        });
        await api.requestPermissionsAsync();
      }
      await saveReminder(item);
      set({ name: "", date: "" });
      show("");
    } catch {
      show("Check the name and future date, then retry.");
    }
  }
  return (
    <View style={{ gap: 10 }}>
      <Type variant="heading">Upcoming payments</Type>
      <Type>
        One alert at 09:00 IST. Saving requests notification access. No payment
        is made.
      </Type>
      {(state.reminders || []).map((r) => (
        <View key={r.id}>
          <Type>
            {r.date} · {r.name}
          </Type>
          <Button secondary onPress={() => set(r)}>
            Reschedule
          </Button>
          <Button
            secondary
            disabled={busy}
            onPress={() => save({ ...r, remove: true })}
          >
            Remove
          </Button>
        </View>
      ))}
      <Field
        label="Reminder"
        value={draft.name}
        maxLength={60}
        onChangeText={(name) => set({ ...draft, name })}
      />
      <Field
        label="Date (YYYY-MM-DD)"
        value={draft.date}
        onChangeText={(date) => set({ ...draft, date })}
      />
      <Button disabled={busy} onPress={() => save(draft)}>
        {draft.id ? "Save changes" : "Add reminder"}
      </Button>
      <Type>{error || alertStatus}</Type>
    </View>
  );
}
