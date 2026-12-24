import { useState } from "react";
import { Platform, View } from "react-native";
import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Button, Type } from "../ui/components";

// Native bridge evidence only. Never reads session keys or financial records.
export default function NativeBaselineCheck() {
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState([]);
  if (!__DEV__ || Platform.OS !== "android") return null;
  async function run() {
    setBusy(true);
    setResults([]);
    const key = `wdm.baseline.${Date.now()}.${Math.random().toString(36).slice(2)}`;
    const value = "synthetic-native-check";
    const checks = [
      [
        "SecureStore",
        {
          set: (k, v) => SecureStore.setItemAsync(k, v),
          get: (k) => SecureStore.getItemAsync(k),
          remove: (k) => SecureStore.deleteItemAsync(k),
        },
      ],
      [
        "AsyncStorage",
        {
          set: (k, v) => AsyncStorage.setItem(k, v),
          get: (k) => AsyncStorage.getItem(k),
          remove: (k) => AsyncStorage.removeItem(k),
        },
      ],
    ];
    const completed = [];
    try {
      for (const [name, storage] of checks) {
        let failure;
        try {
          await storage.set(key, value);
          if ((await storage.get(key)) !== value)
            throw new Error("Read-back mismatch");
        } catch (error) {
          failure = error.message;
        }
        try {
          await storage.remove(key);
          if ((await storage.get(key)) !== null)
            throw new Error("Cleanup read-back mismatch");
        } catch (error) {
          failure = `Cleanup failed: ${error.message}`;
        }
        completed.push(
          `${name}: ${failure ? `FAILED — ${failure}` : "PASS · write, read, delete"}`,
        );
      }
      setResults(completed);
    } finally {
      setBusy(false);
    }
  }
  return (
    <View style={{ gap: 8 }}>
      <Type variant="subheading">Android development checks</Type>
      <Type variant="small">
        Checks disposable test values through native storage. This does not
        qualify financial-data encryption, session recovery, or SMS.
      </Type>
      <Button secondary disabled={busy} onPress={run}>
        {busy ? "Checking native storage…" : "Check native storage"}
      </Button>
      {results.map((result) => (
        <Type key={result} variant="small" accessibilityRole="alert">
          {result}
        </Type>
      ))}
    </View>
  );
}
