import { useState, useEffect } from "react";
import { Platform, PermissionsAndroid as P } from "react-native";
import { requireNativeModule } from "expo-modules-core";
import { Button, Type } from "../ui/components";

import { useAuth } from "../auth/AuthProvider";

const bridge =
  __DEV__ && Platform.OS === "android"
    ? requireNativeModule("WdmLedger")
    : null;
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
        if ((await bridge.testOwner()) !== id) return;
        if (!(await P.check(P.PERMISSIONS.RECEIVE_SMS))) {
          if (!stopped) set("SMS permission revoked. Enable again to resume.");
          return;
        }
        let list = JSON.parse(await bridge.queue(id, ""));
        while (!stopped && current === generation && list.length) {
          const item = list[0];
          const result = await repository.ingestSms({
            sender: "TEST-SBI",
            parts: [item.body],
            receiptAt: new Date(item.time).toISOString(),
            firstReadAt: new Date().toISOString(),
          });
          if (stopped || current !== generation) return;
          if (result.disposition !== "duplicate")
            set(
              result.disposition === "record"
                ? "Test payment saved. Check History."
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
  if (bridge) await bridge.enableTest("");
}
export function SmsControls({ smsStatus }) {
  const { user } = useAuth();

  const [message, set] = useState("");
  if (!bridge)
    return <Type>Automatic tracking is unavailable on this build.</Type>;
  async function toggle(enable) {
    try {
      if (
        enable &&
        (await P.request(P.PERMISSIONS.RECEIVE_SMS)) !== P.RESULTS.GRANTED
      ) {
        set("Permission denied. Manual entry remains available.");
        return;
      }
      await bridge.enableTest(enable ? user.id : "");
      set(enable ? "Enabled for this test account." : "Disabled.");
    } catch {
      set("Could not update SMS tracking.");
    }
  }
  return (
    <>
      <Type>
        Emulator test only. Android gives access to incoming SMS. WDM keeps only
        marked SBI test messages from 5551234 in an encrypted queue on this
        device until processed. Up to 32 can wait. Delivery may stop after
        force-stop.
      </Type>
      <Button onPress={() => toggle(true)}>Enable test SMS</Button>
      <Button secondary onPress={() => toggle(false)}>
        Disable test SMS
      </Button>
      <Type>{message || smsStatus}</Type>
    </>
  );
}
