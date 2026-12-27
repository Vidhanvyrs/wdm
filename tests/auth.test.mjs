import test from "node:test";
import assert from "node:assert/strict";
import { createAuthController } from "../frontend/src/auth/controller.mjs";
import { createSecureSessionStorage } from "../frontend/src/auth/secure-storage.mjs";
import { createLedgerRepository, userLedgerKey, STORAGE_KEY } from "../frontend/src/transactions/repository.mjs";

const user = { id: "11111111-1111-4111-8111-111111111111", email: "tester@example.com", email_confirmed_at: "2026-12-04T00:00:00Z" };
const session = { expires_at: Math.floor(Date.now() / 1000) + 3600 };
const settle = () => new Promise((resolve) => setImmediate(resolve));
function provider(overrides = {}) {
  let listener;
  const calls = [];
  return {
    calls,
    emit: (event) => listener(event),
    getSession: async () => ({ data: { session: null }, error: null }),
    getUser: async () => ({ data: { user }, error: null }),
    signInWithOtp: async (input) => { calls.push(["send", input]); return { error: null }; },
    verifyOtp: async (input) => { calls.push(["verify", input]); return { data: { session, user }, error: null }; },
    signOut: async (input) => { calls.push(["logout", input]); return { error: null }; },
    onAuthStateChange: (callback) => { listener = callback; return { data: { subscription: { unsubscribe() {} } } }; },
    ...overrides,
  };
}
test("email validation, duplicate requests, cooldown, and real provider verification govern login", async () => {
  let clock = 1000;
  const sdk = provider();
  const auth = createAuthController(sdk, { now: () => clock });
  const stop = auth.start(); await settle();
  assert.equal(await auth.send("bad-address"), false);
  assert.equal(sdk.calls.length, 0);
  const send = auth.send(" tester@example.com ");
  assert.equal(await auth.send("tester@example.com"), false);
  assert.equal(await send, true);
  assert.equal(auth.getSnapshot().status, "signedOut");
  assert.deepEqual(sdk.calls[0][1], { email: "tester@example.com", options: { shouldCreateUser: true } });
  assert.equal(await auth.send("tester@example.com"), false);
  assert.equal(await auth.verify("1234"), false);
  assert.equal(await auth.verify("654321"), true);
  assert.equal(auth.getSnapshot().user.id, user.id);
  assert.deepEqual(sdk.calls[1][1], { email: "tester@example.com", token: "654321", type: "email" });
  assert.equal(await auth.signOut(), true);
  assert.equal(auth.getSnapshot().user, null);
  assert.equal(auth.getSnapshot().email, "");
  assert.deepEqual(sdk.calls[2][1], { scope: "local" });
  clock += 60000; assert.equal(await auth.send("tester@example.com"), true);
  stop();
});
test("wrong or expired codes and SMTP errors never grant access or expose raw provider errors", async () => {
  const sdk = provider({ verifyOtp: async () => ({ error: { code: "otp_expired", message: "sensitive provider details" } }) });
  const auth = createAuthController(sdk); const stop = auth.start(); await settle();
  await auth.send("tester@example.com");
  assert.equal(await auth.verify("123456"), false);
  assert.equal(auth.getSnapshot().user, null);
  assert.match(auth.getSnapshot().error, /invalid or expired/);
  sdk.signInWithOtp = async () => ({ error: { status: 500, message: "SMTP secret" } });
  const other = createAuthController(sdk); const end = other.start(); await settle();
  assert.equal(await other.send("tester@example.com"), false);
  assert.equal(other.getSnapshot().email, "");
  assert.doesNotMatch(other.getSnapshot().error, /SMTP secret/);
  stop(); end();
});
test("restored sessions require remote validation and late responses cannot undo logout", async () => {
  let finish;
  const sdk = provider({ getSession: async () => ({ data: { session: { ...session, user } } }), getUser: () => new Promise((resolve) => { finish = resolve; }) });
  const auth = createAuthController(sdk); const stop = auth.start(); await settle();
  assert.equal(auth.getSnapshot().status, "loading");
  sdk.emit("SIGNED_OUT");
  finish({ data: { user }, error: null }); await settle();
  assert.equal(auth.getSnapshot().status, "signedOut");
  assert.equal(auth.getSnapshot().user, null);
  stop();
  const offline = createAuthController(provider({ getSession: sdk.getSession, getUser: async () => { throw new Error("offline"); } }));
  const end = offline.start(); await settle();
  assert.equal(offline.getSnapshot().status, "error");
  assert.equal(offline.getSnapshot().user, null); end();
});
test("logout failure keeps the session visible and session events are verified outside the callback", async () => {
  const sdk = provider({ getSession: async () => ({ data: { session } }), signOut: async () => ({ error: { status: 503 } }) });
  const auth = createAuthController(sdk); const stop = auth.start(); await settle();
  assert.equal(auth.getSnapshot().status, "signedIn");
  assert.equal(await auth.signOut(), false);
  assert.equal(auth.getSnapshot().user.id, user.id);
  sdk.emit("TOKEN_REFRESHED"); await Promise.resolve();
  assert.equal(auth.getSnapshot().status, "signedIn"); await settle();
  assert.equal(auth.getSnapshot().status, "signedIn"); stop();
});
test("native session chunks survive failed replacement, reload, and logout", async () => {
  const values = new Map(); let fail = false;
  const native = { getItemAsync: async (key) => values.get(key) ?? null, setItemAsync: async (key, value) => { if (fail && key.endsWith(".1")) throw new Error("disk"); values.set(key, value); }, deleteItemAsync: async (key) => { values.delete(key); } };
  const storage = createSecureSessionStorage(native);
  const text = "🫶".repeat(2000);
  await storage.setItem("auth", text);
  for (const value of values.values()) assert.ok(Buffer.byteLength(value, "utf8") < 2048);
  fail = true;
  await assert.rejects(storage.setItem("auth", "x".repeat(3000)));
  assert.equal(await createSecureSessionStorage(native).getItem("auth"), text);
  fail = false;
  await storage.setItem("auth", "replacement");
  assert.equal(values.size, 2);
  await storage.removeItem("auth"); assert.equal(values.size, 0);
  assert.equal(await storage.getItem("auth"), null);
});
test("different users never load the shared legacy ledger or each other's records", async () => {
  const values = new Map([[STORAGE_KEY, "legacy sample data"]]);
  const store = { getItem: async (key) => values.get(key) ?? null, setItem: async (key, value) => { values.set(key, value); } };
  const a = createLedgerRepository(store, { storageKey: userLedgerKey(user.id) });
  const bId = "22222222-2222-4222-8222-222222222222";
  const b = createLedgerRepository(store, { storageKey: userLedgerKey(bId) });
  await a.saveAccount({ id: "a-only", name: "Private account", bankName:"Example", type: "Bank", suffix: "4321" });
  assert.equal((await b.load()).accounts.some((account) => account.id === "a-only"), false);
  const reload = createLedgerRepository(store, { storageKey: userLedgerKey(user.id) });
  assert.equal((await reload.load()).accounts.some((account) => account.id === "a-only"), true);
  assert.equal(values.get(STORAGE_KEY), "legacy sample data");
  assert.throws(() => userLedgerKey(undefined));
});

test("transient foreground checks preserve a verified unexpired workspace; expiry and rejection block it", async () => {
  let clock = 1000;
  const sdk = provider({ getSession: async () => ({ data: { session: { expires_at: 10 } } }) });
  const auth = createAuthController(sdk, { now: () => clock });
  const stop = auth.start(); await settle();
  assert.equal(auth.getSnapshot().status, "signedIn");
  sdk.getUser = async () => { throw new TypeError("Network request failed"); };
  await auth.retry();
  assert.equal(auth.getSnapshot().status, "signedIn");
  assert.equal(auth.getSnapshot().user.id, user.id);
  assert.match(auth.getSnapshot().error, /Reconnect/);
  clock = 11000;
  await auth.retry();
  assert.equal(auth.getSnapshot().status, "error");
  assert.equal(auth.getSnapshot().user, null);
  clock = 1000;
  sdk.getUser = async () => ({ data: { user }, error: null });
  await auth.retry();
  sdk.getUser = async () => ({ error: { status: 401, code: "session_not_found" } });
  await auth.retry();
  assert.equal(auth.getSnapshot().status, "error");
  assert.equal(auth.getSnapshot().user, null);
  stop();
});

test("late verification and send responses cannot revive a signed-out session", async () => {
  let finishVerify;
  const sdk = provider({ verifyOtp: () => new Promise((resolve) => { finishVerify = resolve; }) });
  const auth = createAuthController(sdk);
  const stop = auth.start(); await settle();
  await auth.send("tester@example.com");
  const pending = auth.verify("123456");
  sdk.emit("SIGNED_OUT");
  finishVerify({ data: { session, user }, error: null });
  assert.equal(await pending, false);
  assert.equal(auth.getSnapshot().status, "signedOut");
  assert.equal(auth.getSnapshot().user, null);
  let finishSend;
  sdk.signInWithOtp = () => new Promise((resolve) => { finishSend = resolve; });
  const sending = auth.send("tester@example.com");
  sdk.emit("SIGNED_OUT");
  finishSend({ error: null });
  assert.equal(await sending, false);
  assert.equal(auth.getSnapshot().email, "");
  stop();
});

test("provider code rate limits enforce cooldown and failed delivery can be retried safely", async () => {
  let clock = 1000;
  const sdk = provider({ signInWithOtp: async () => ({ error: { status: 400, code: "over_email_send_rate_limit", message: "private" } }) });
  const auth = createAuthController(sdk, { now: () => clock });
  const stop = auth.start(); await settle();
  assert.equal(await auth.send("tester@example.com"), false);
  assert.equal(auth.getSnapshot().resendAt, 61000);
  assert.doesNotMatch(auth.getSnapshot().error, /private/);
  clock = 61000;
  sdk.signInWithOtp = async () => ({ error: { status: 500, message: "SMTP secret" } });
  assert.equal(await auth.send("tester@example.com"), false);
  assert.equal(auth.getSnapshot().email, "");
  sdk.signInWithOtp = async () => ({ error: null });
  assert.equal(await auth.send("tester@example.com"), true);
  assert.equal(auth.getSnapshot().email, "tester@example.com");
  stop();
});

test("newer restore wins and a stopped verification cannot authenticate after restart", async () => {
  const sdk = provider();
  const auth = createAuthController(sdk);
  let stop = auth.start(); await settle();
  let finishOld;
  sdk.getSession = () => new Promise((resolve) => { finishOld = resolve; });
  const old = auth.retry();
  sdk.getSession = async () => ({ data: { session } });
  await auth.retry();
  assert.equal(auth.getSnapshot().status, "signedIn");
  finishOld({ data: { session: null } }); await old;
  assert.equal(auth.getSnapshot().status, "signedIn");
  await auth.send("tester@example.com");
  let finishVerify;
  sdk.verifyOtp = () => new Promise((resolve) => { finishVerify = resolve; });
  const verifying = auth.verify("123456");
  stop();
  sdk.getSession = async () => ({ data: { session: null } });
  stop = auth.start(); await settle();
  finishVerify({ data: { user, session } });
  assert.equal(await verifying, false);
  assert.equal(auth.getSnapshot().status, "signedOut");
  stop();
});

test("wrong, expired and replayed provider codes never establish a session", async () => {
  for (const code of ["otp_expired", "otp_disabled", "validation_failed"]) {
    const sdk = provider({ verifyOtp: async () => ({ error: { status: 403, code, message: "private provider detail" } }) });
    const auth = createAuthController(sdk);
    const stop = auth.start(); await settle();
    await auth.send("tester@example.com");
    assert.equal(await auth.verify("123456"), false);
    assert.equal(auth.getSnapshot().status, "signedOut");
    assert.equal(auth.getSnapshot().user, null);
    assert.doesNotMatch(auth.getSnapshot().error, /private provider detail/);
    stop();
  }
  for (const data of [
    { user: { ...user, email_confirmed_at: null }, session },
    { user, session: { expires_at: 0 } },
    { user, session: null },
  ]) {
    const auth = createAuthController(provider({ verifyOtp: async () => ({ data }) }));
    const stop = auth.start(); await settle();
    await auth.send("tester@example.com");
    assert.equal(await auth.verify("123456"), false);
    assert.equal(auth.getSnapshot().user, null);
    stop();
  }
});

test("offline cold start never trusts cached identity and reconnect restores it", async () => {
  const sdk = provider({
    getSession: async () => ({ data: { session: { ...session, user } } }),
    getUser: async () => { throw new TypeError("Network request failed"); },
  });
  const auth = createAuthController(sdk);
  const stop = auth.start(); await settle();
  assert.equal(auth.getSnapshot().status, "error");
  assert.equal(auth.getSnapshot().user, null);
  sdk.getUser = async () => ({ data: { user } });
  await auth.retry();
  assert.equal(auth.getSnapshot().status, "signedIn");
  assert.equal(auth.getSnapshot().error, "");
  stop();
});
