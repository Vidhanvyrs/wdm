import { requireNativeModule } from "expo-modules-core";
import { createContext, useContext, useEffect, useState } from "react";
import { AppState, Platform } from "react-native";
import { supabase, authConfigured } from "./client";
import { createAuthController } from "./controller.mjs";

const controller = supabase ? createAuthController(supabase.auth) : null;
const Context = createContext(null);
const notConfigured = {
  status: "error",
  user: null,
  email: "",
  resendAt: 0,
  busy: false,
  error:
    "Email sign-in is not configured. Add the Supabase URL and publishable key, then restart the app.",
};
export function AuthProvider({ children }) {
  const [snapshot, setSnapshot] = useState(
    () => controller?.getSnapshot() || notConfigured,
  );
  useEffect(() => {
    if (!controller) return;
    const unsubscribe = controller.subscribe(setSnapshot);
    const stop = controller.start();
    const lifecycle =
      Platform.OS !== "web"
        ? AppState.addEventListener("change", (state) => {
            if (state === "active") {
              supabase.auth.startAutoRefresh();
              void controller.retry();
            } else supabase.auth.stopAutoRefresh();
          })
        : null;
    return () => {
      unsubscribe();
      stop();
      lifecycle?.remove();
    };
  }, []);
  useEffect(() => {
    if (snapshot.status !== "signedIn") return;
    const timer = globalThis.setTimeout(
      () => {
        void controller.retry();
      },
      Math.max(1, snapshot.expiresAt - Date.now()),
    );
    return () => globalThis.clearTimeout(timer);
  }, [snapshot.status, snapshot.expiresAt]);
  useEffect(() => {
    if (
      Platform.OS !== "android" ||
      !["signedIn", "signedOut"].includes(snapshot.status)
    )
      return;
    const ledger = requireNativeModule("WdmLedger");
    let stale = false;
    ledger
      .testOwner()
      .then((owner) => {
        if (!stale && owner && owner !== snapshot.user?.id)
          return ledger.enableTest("");
      })
      .catch(() => {});
    return () => {
      stale = true;
    };
  }, [snapshot.status, snapshot.user?.id]);
  return (
    <Context.Provider
      value={{
        ...snapshot,
        configured: authConfigured,
        send: controller?.send,
        verify: controller?.verify,
        signOut: controller?.signOut,
        retry: controller?.retry,
        clearError: controller?.clearError,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export const useAuth = () => useContext(Context);
