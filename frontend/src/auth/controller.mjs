function rateLimited(error) {
  return (
    error?.status === 429 || /rate_limit|over_.*rate/.test(error?.code || "")
  );
}
function transientFailure(error) {
  return (
    error?.status >= 500 ||
    ["AuthRetryableFetchError", "AbortError", "TypeError"].includes(error?.name)
  );
}
export function authMessage(error, action) {
  if (rateLimited(error))
    return "Too many attempts. Please wait a minute before trying again.";
  if (
    action === "verify" &&
    (error?.status >= 500 ||
      error?.name === "AuthRetryableFetchError" ||
      error?.name === "AbortError")
  )
    return "Could not verify your code. Check your connection and try again.";
  if (action === "verify")
    return "That code is invalid or expired. Check the latest email or request a new code.";
  if (action === "send")
    return "We couldn’t send your code. Please try again shortly.";
  if (action === "logout")
    return "Could not finish signing out. Check your connection and try again.";
  return "Could not check your session. Reconnect and try again.";
}

// Supabase owns credentials. This controller exposes user identity, never tokens.
export function createAuthController(auth, { now = Date.now } = {}) {
  let state = {
    status: "loading",
    user: null,
    email: "",
    resendAt: 0,
    busy: false,
    expiresAt: 0,
    error: "",
  };
  let epoch = 0;
  let actionEpoch = 0;
  let active = true;
  let subscription;
  const listeners = new Set();
  const publish = (patch) => {
    if (!active) return;
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener(state));
  };
  function accept(user, session) {
    if (!user?.id || !user.email_confirmed_at)
      throw new Error("Unverified identity");
    const expiresAt = session?.expires_at * 1000;
    if (!Number.isFinite(expiresAt) || expiresAt <= now())
      throw new Error("Expired session");
    if (state.user && state.user.id !== user.id) ++actionEpoch;
    publish({ status: "signedIn", user, expiresAt, error: "" });
  }
  async function restore() {
    const request = ++epoch;
    // A focus/token-refresh check must not unmount an already verified, unexpired
    // workspace. Removing its navigator resets the selected tab and open forms.
    publish({
      ...(state.status === "signedIn" && state.expiresAt > now()
        ? {}
        : { status: "loading" }),
      error: "",
    });
    try {
      const { data, error } = await auth.getSession();
      if (request !== epoch) return;
      if (error) throw error;
      if (!data.session) {
        publish({ status: "signedOut", user: null });
        return;
      }
      // Validate the restored identity with the provider, not a cached user object.
      const result = await auth.getUser();
      if (request !== epoch) return;
      if (result.error) throw result.error;
      accept(result.data.user, data.session);
    } catch (error) {
      if (request === epoch) {
        if (
          state.status === "signedIn" &&
          state.expiresAt > now() &&
          transientFailure(error)
        ) {
          publish({
            error: "Could not check your session. Reconnect and try again.",
          });
          return;
        }
        ++actionEpoch;
        publish({
          status: "error",
          user: null,
          error: authMessage(null, "restore"),
        });
      }
    }
  }
  async function action(kind, operation) {
    if (state.busy || state.status === "loading") return false;
    const request = ++actionEpoch;
    const current = () => active && request === actionEpoch;
    publish({ busy: true, error: "" });
    try {
      return (await operation(current)) !== false;
    } catch (error) {
      if (!current()) return false;
      if (rateLimited(error)) publish({ resendAt: now() + 60000 });
      publish({ error: authMessage(error, kind) });
      return false;
    } finally {
      publish({ busy: false });
    }
  }
  return {
    getSnapshot: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    start() {
      active = true;
      subscription = auth.onAuthStateChange((event) => {
        if (event === "SIGNED_OUT") {
          ++epoch;
          ++actionEpoch;
          publish({
            status: "signedOut",
            user: null,
            email: "",
            resendAt: 0,
            error: "",
          });
        } else if (
          ["SIGNED_IN", "TOKEN_REFRESHED", "USER_UPDATED"].includes(event)
        ) {
          // Never await another Auth method inside its state-change callback.
          queueMicrotask(() => {
            if (active) void restore();
          });
        }
      }).data.subscription;
      void restore();
      return () => {
        active = false;
        ++epoch;
        ++actionEpoch;
        subscription.unsubscribe();
      };
    },
    retry: restore,
    clearError: () => publish({ error: "" }),
    send(email) {
      const normalized = email.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
        publish({ error: "Enter a valid email address." });
        return Promise.resolve(false);
      }
      if (now() < state.resendAt) {
        publish({ error: "Please wait before requesting another code." });
        return Promise.resolve(false);
      }
      return action("send", async (current) => {
        const { error } = await auth.signInWithOtp({
          email: normalized,
          options: { shouldCreateUser: true },
        });
        if (!current()) return false;
        if (error) throw error;
        publish({ email: normalized, resendAt: now() + 60000 });
      });
    },
    verify(token) {
      if (!state.email || !/^\d{6}$/.test(token)) {
        publish({ error: "Enter your email and its six-digit code." });
        return Promise.resolve(false);
      }
      return action("verify", async (current) => {
        const { data, error } = await auth.verifyOtp({
          email: state.email,
          token,
          type: "email",
        });
        if (!current()) return false;
        if (error) throw error;
        if (!data.session) throw new Error("No session");
        ++epoch;
        accept(data.user, data.session);
      });
    },
    signOut() {
      return action("logout", async () => {
        const { error } = await auth.signOut({ scope: "local" });
        if (error) throw error;
        ++epoch;
        publish({ status: "signedOut", user: null, email: "", resendAt: 0 });
      });
    },
  };
}
