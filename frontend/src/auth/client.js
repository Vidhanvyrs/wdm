import "react-native-url-polyfill/auto";
import { createClient } from "@supabase/supabase-js";
import { sessionStorage } from "./session-storage";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const authConfigured = Boolean(
  url?.startsWith("https://") && key?.startsWith("sb_publishable_"),
);
export const supabase = authConfigured
  ? createClient(url, key, {
      global: {
        fetch: async (input, options = {}) => {
          const abort = new globalThis.AbortController();
          const cancel = () => abort.abort();
          const timer = globalThis.setTimeout(cancel, 15000);
          if (options.signal?.aborted) cancel();
          options.signal?.addEventListener("abort", cancel);
          try {
            return await globalThis.fetch(input, {
              ...options,
              signal: abort.signal,
            });
          } finally {
            globalThis.clearTimeout(timer);
            options.signal?.removeEventListener("abort", cancel);
          }
        },
      },
      auth: {
        storage: sessionStorage,
        storageKey: `wdm-auth-${new globalThis.URL(url).hostname.split(".")[0]}`,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;
