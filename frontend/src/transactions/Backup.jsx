import { useState } from "react";
import { Platform } from "react-native";
import { requireNativeModule } from "expo-modules-core";
import * as FS from "expo-file-system";
import * as Picker from "expo-document-picker";
import { Button, Type, Field, Sheet } from "../ui/components";
import { useAuth } from "../auth/AuthProvider";
import { useLedger } from "./LedgerProvider";
export default function Backup() {
  const { user } = useAuth();
  const { state, restore, ready, busy } = useLedger();
  const [mode, set] = useState("");
  const [password, pass] = useState("");
  const [message, show] = useState("");
  const [working, wait] = useState(false);
  if (Platform.OS !== "android" || Platform.Version < 26) return null;
  async function run() {
    wait(true);
    try {
      const native = requireNativeModule("WdmLedger");
      if (mode === "Export") {
        const saf = FS.StorageAccessFramework;
        const dir = await saf.requestDirectoryPermissionsAsync();
        if (!dir.granted) return;
        const encrypted = await native.backup(
          user.id,
          password,
          JSON.stringify(state),
          false,
        );
        if (encrypted.length > 16000000) throw Error();
        const uri = await saf.createFileAsync(
          dir.directoryUri,
          "wdm-" + Date.now() + ".wdm",
          "application/octet-stream",
        );
        await FS.writeAsStringAsync(uri, encrypted);
        if ((await FS.readAsStringAsync(uri)) !== encrypted) throw Error();
        show("Backup verified.");
      } else {
        const file = await Picker.getDocumentAsync({
          copyToCacheDirectory: true,
        });
        if (file.canceled) return;
        const a = file.assets[0];
        try {
          if (!(a.size > 0 && a.size <= 16000000)) throw Error();
          await restore(
            await native.backup(
              user.id,
              password,
              await FS.readAsStringAsync(a.uri),
              true,
            ),
          );
          show("Restored.");
        } finally {
          if (FS.cacheDirectory && a.uri.startsWith(FS.cacheDirectory))
            await FS.deleteAsync(a.uri, { idempotent: true }).catch(() => {});
        }
      }
      set("");
    } catch {
      show(
        "Check the file, folder access, account and passphrase. Restore requires an empty workspace.",
      );
    } finally {
      pass("");
      wait(false);
    }
  }
  return (
    <>
      <Button
        secondary
        onPress={() => {
          set("Export");
          show("");
        }}
      >
        Encrypted backup
      </Button>
      <Button
        secondary
        onPress={() => {
          set("Restore");
          show("");
        }}
      >
        Restore backup
      </Button>
      {!mode && !!message && <Type>{message}</Type>}
      <Sheet
        title={mode}
        visible={!!mode}
        onClose={() => {
          if (!working) {
            pass("");
            set("");
          }
        }}
      >
        <Type>
          Use the same login and a private passphrase of at least 12 characters.
          Lost passphrases cannot be recovered. Manage external copies yourself.
          Restore only into an empty workspace.
        </Type>
        <Field
          label="Passphrase"
          secureTextEntry
          value={password}
          onChangeText={pass}
        />
        <Button
          disabled={!ready || busy || working || password.length < 12}
          onPress={run}
        >
          {mode} financial data
        </Button>
        <Type>{message}</Type>
      </Sheet>
    </>
  );
}
