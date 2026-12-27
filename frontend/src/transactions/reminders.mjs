import { parseIndiaInput } from "./ledger.mjs";
export function changeReminder(state, item, now) {
  const rest = (state.reminders || []).filter((r) => r.id !== item.id);
  if (item.remove) return { ...state, reminders: rest };
  const at = parseIndiaInput(item.date + " 09:00");
  if (!item.name.trim() || at <= now)
    throw Error("Enter a name and a future date at 09:00 IST.");
  return {
    ...state,
    reminders: [
      ...rest,
      { id: item.id, name: item.name.trim(), date: item.date, at },
    ].sort((a, b) => a.at.localeCompare(b.at)),
  };
}
