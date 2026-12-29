import { useState, useEffect } from "react";
import { Platform, PermissionsAndroid as P } from "react-native";
import { requireNativeModule } from "expo-modules-core";
import { Button, Type } from "../ui/components";

import { useAuth } from "../auth/AuthProvider";

const native =
  Platform.OS === "android" ? requireNativeModule("WdmLedger") : null;
export const phoneTrial = native?.phoneTrial === true;
const bridge = __DEV__ || phoneTrial ? native : null;
let generation = 0;
export async function clearInbox(id) {
  generation++;
  if (bridge) await bridge.clearInbox(id);
}
export function useSms(repository, id, ready) {
  const [status, set] = useState("");
  useEffect(() => {
    if (!bridge || !id || !ready) return;
    let stopped = false,
      timer;
    async function drain() {
      const current = generation;
      try {
        const owner = await bridge.testOwner();
        if (owner !== id) {
          if (!stopped) set("");
          return;
        }
        if (!(await P.check(P.PERMISSIONS.RECEIVE_SMS))) {
          if (!stopped) set("SMS permission revoked. Enable again to resume.");
          return;
        }
        let list = JSON.parse(await bridge.queue(id, ""));
        while (!stopped && current === generation && list.length) {
          const item = list[0];
          const result = await repository.ingestSms({
            ...(phoneTrial
              ? { alert: item.alert }
              : { sender: "TEST-SBI", parts: [item.body] }),
            receiptAt: new Date(item.time).toISOString(),
            firstReadAt: new Date().toISOString(),
          });
          if (stopped || current !== generation) return;
          if (!["duplicate", "ignore"].includes(result.disposition))
            set(
              result.disposition === "record"
                ? "Payment saved. Check History."
                : "Review History or log the missing payment manually.",
            );
          list = JSON.parse(await bridge.queue(id, item.id));
        }
      } catch {
        if (!stopped) set("SMS processing paused. Reopen WDM to retry.");
      } finally {
        if (!stopped) timer = globalThis.setTimeout(drain, 2500);
      }
    }
    drain();
    return () => {
      stopped = true;
      globalThis.clearTimeout(timer);
    };
  }, [id, ready, repository]);
  return status;
}
export async function disableSms() {
  generation++;
  if (bridge) await bridge.enableTest("");
}
export function SmsControls({ smsStatus }) {
  const { user } = useAuth();

  const [message, set] = useState("");
  const [enabled, mark] = useState(false);
  const [busy, wait] = useState(false);
  useEffect(() => {
    if (bridge)
      bridge
        .testOwner()
        .then((value) => mark(value === user.id))
        .catch(() => set("Unable to read SMS preference."));
  }, [user.id]);
  if (!bridge)
    return <Type>Automatic tracking is unavailable on this build.</Type>;
  async function toggle(enable) {
    wait(true);
    try {
      if (
        enable &&
        (await P.request(P.PERMISSIONS.RECEIVE_SMS)) !== P.RESULTS.GRANTED
      ) {
        set("Permission denied. Manual entry remains available.");
        return;
      }
      if (enable) await bridge.enableTest(user.id);
      else await disableSms();
      mark(enable);
      set(enable ? "Enabled for this account." : "Disabled.");
    } catch {
      set("Could not update SMS tracking.");
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <Type>{enabled ? "Tracking enabled" : "Tracking off"}</Type>
      <Type>
        {phoneTrial
          ? "If you allow SMS access, Android delivers new texts to WDM even in the background. WDM checks them on this phone for selected SBI, HDFC, ICICI and Axis alerts. It saves extracted payment details encrypted for this login. No SMS history scan, message upload or full text storage. Clear purchases count automatically. Check History for uncertain debits."
          : "Emulator test only. Android gives access to incoming SMS. WDM keeps only marked SBI test messages from 5551234."}
      </Type>
      <Type>
        Up to 32 alerts can wait until you reopen WDM. Force-stop can prevent
        delivery. Disabling stops collection. Pending entries stay encrypted
        until you resume or reset local data.
      </Type>
      <Button disabled={busy} onPress={() => toggle(true)}>
        {phoneTrial ? "Enable bank SMS" : "Enable test SMS"}
      </Button>
      <Button disabled={busy} secondary onPress={() => toggle(false)}>
        Disable SMS
      </Button>
      <Type>{message}</Type>
      <Type>{smsStatus}</Type>
    </>
  );
}
