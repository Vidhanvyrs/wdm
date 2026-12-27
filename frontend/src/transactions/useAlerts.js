import { useState, useEffect } from "react";
import { AppState, Platform } from "react-native";
const api = Platform.OS === "android" ? require("expo-notifications") : null;
let queue = Promise.resolve();
export function useAlerts(items) {
  const [message, set] = useState("");
  useEffect(() => {
    if (!api || !items) return;
    let stopped = false;
    function sync() {
      queue = queue
        .then(async () => {
          if (stopped) return;
          const { granted } = await api.getPermissionsAsync();
          const active = granted
            ? items.filter((r) => Date.parse(r.at) > Date.now())
            : [];
          const scheduled = await api.getAllScheduledNotificationsAsync();
          for (const s of scheduled)
            if (
              s.identifier.startsWith("wdm-") &&
              !active.some((r) => "wdm-" + r.id + r.at === s.identifier)
            )
              await api.cancelScheduledNotificationAsync(s.identifier);
          for (const r of active) {
            const identifier = "wdm-" + r.id + r.at;
            if (!scheduled.some((s) => s.identifier === identifier))
              await api.scheduleNotificationAsync({
                identifier,
                content: { title: "WDM", body: "You have a payment reminder." },
                trigger: new Date(r.at),
              });
          }
          if (!stopped)
            set(
              granted ? "" : "Notifications off. Reminders are visible here.",
            );
        })
        .catch(() => {
          if (!stopped)
            set("Could not sync notifications. Reopen WDM to retry.");
        });
    }
    sync();
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") sync();
    });
    return () => {
      stopped = true;
      sub.remove();
    };
  }, [items]);
  return message;
}
