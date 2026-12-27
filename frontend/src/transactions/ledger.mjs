import { sha256 } from "@noble/hashes/sha256";
import { bytesToHex } from "@noble/hashes/utils";
// Financial rules are independent of React, storage, and future SMS adapters.
export const CATEGORIES = [
  "Transport",
  "Shopping",
  "Food & drinks",
  "Bills",
  "Health",
  "Other",
];
export const KINDS = [
  "spending",
  "income",
  "own-transfer",
  "loan",
  "repayment",
  "reimbursement",
  "refund",
  "unclassified",
];
export const STATUSES = ["completed", "pending", "failed", "reversed"];
export const EDITABLE = [
  "amountPaise",
  "recipient",
  "accountId",
  "category",
  "occurredAt",
  "kind",
  "direction",
  "status",
  "notes",
  "relatedTransactionId",
];
const OFFSET = 330 * 60 * 1000;
const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
function requireValue(condition, message) {
  if (!condition) throw new Error(message);
}
function timestamp(value, nullable = false) {
  if (nullable && value === null) return;
  requireValue(
    typeof value === "string" &&
      Number.isFinite(Date.parse(value)) &&
      new Date(value).toISOString() === value,
    "Invalid timestamp",
  );
}
export function parseAmount(text) {
  requireValue(
    typeof text === "string" && /^\d{1,9}(\.\d{1,2})?$/.test(text.trim()),
    "Enter a positive amount with at most two decimal places.",
  );
  const [rupees, fraction = ""] = text.trim().split(".");
  const paise = Number(rupees) * 100 + Number(fraction.padEnd(2, "0"));
  requireValue(
    Number.isSafeInteger(paise) && paise > 0,
    "Amount must be greater than zero.",
  );
  return paise;
}
export function indiaInput(iso) {
  return iso
    ? new Date(Date.parse(iso) + OFFSET)
        .toISOString()
        .slice(0, 16)
        .replace("T", " ")
    : "";
}
export function parseIndiaInput(text) {
  requireValue(
    /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(text),
    "Use YYYY-MM-DD HH:mm in India time.",
  );
  const date = new Date(`${text.replace(" ", "T")}:00.000+05:30`);
  requireValue(
    Number.isFinite(date.getTime()) && indiaInput(date.toISOString()) === text,
    "Enter a real date and time.",
  );
  return date.toISOString();
}
export function reportingStarts(now) {
  const shifted = new Date(Date.parse(now) + OFFSET);
  const year = shifted.getUTCFullYear(),
    month = shifted.getUTCMonth(),
    day = shifted.getUTCDate();
  const daily = Date.UTC(year, month, day) - OFFSET;
  return {
    daily,
    weekly: daily - ((shifted.getUTCDay() + 6) % 7) * 86400000,
    monthly: Date.UTC(year, month, 1) - OFFSET,
  };
}
export function createEmptyLedger() {
  return {
    version: 1,
    preferredAccountId: "cash",
    accounts: [
      {
        id: "cash",
        name: "Cash",
        type: "Cash",
        suffix: "",
        icon: "wallet-outline",
        archived: false,
      },
    ],
    transactions: [],
  };
}
export function matchAccount(accounts, { bankName, suffix, type }) {
  if (typeof suffix !== "string" || !/^\d{4}$/.test(suffix)) return null;
  const bank = bankName?.trim().toLowerCase();
  const candidates = accounts.filter(
    (a) =>
      a.suffix === suffix &&
      (!type || a.type === type) &&
      (!bank || !a.bankName || a.bankName.toLowerCase() === bank),
  );
  const only = candidates[0];
  return candidates.length === 1 && only.bankName && !only.archived
    ? only.id
    : null;
}

export function accountError(accounts, draft) {
  const name = draft.name.trim();
  const bank = draft.bankName?.trim() || "";
  if (!name || name.length > 80) return "Enter an account nickname.";
  if (
    accounts.some(
      (a) =>
        a.id !== draft.id &&
        !a.archived &&
        a.name.toLowerCase() === name.toLowerCase(),
    )
  )
    return "Choose a different nickname for this account.";
  if (draft.type !== "Cash" && (!bank || bank.length > 80))
    return "Enter the bank name.";
  if ([name, bank].some((value) => value.replace(/\D/g, "").length > 4))
    return "Keep account numbers out of names.";
  if (
    draft.type !== "Cash" &&
    (typeof draft.suffix !== "string" || !/^\d{4}$/.test(draft.suffix))
  )
    return "Enter exactly the last four digits.";
  return "";
}

function validateAccount(account) {
  requireValue(
    account?.bankName === undefined ||
      (typeof account.bankName === "string" &&
        account.bankName.trim().length > 0 &&
        account.bankName.length <= 80),
    "Invalid bank name",
  );
  requireValue(
    account &&
      typeof account.id === "string" &&
      account.id.length > 0 &&
      typeof account.name === "string" &&
      account.name.trim().length > 0 &&
      account.name.length <= 80,
    "Invalid account",
  );
  requireValue(
    ["Bank", "Card", "Cash"].includes(account.type) &&
      typeof account.archived === "boolean",
    "Invalid account type",
  );
  requireValue(
    account.type === "Cash"
      ? account.suffix === ""
      : /^\d{4}$/.test(account.suffix),
    "Use only the last four account digits.",
  );
}
function validateRecord(record, state) {
  requireValue(
    record && typeof record.id === "string" && record.id.length > 0,
    "Invalid transaction ID",
  );
  requireValue(
    Number.isSafeInteger(record.amountPaise) && record.amountPaise > 0,
    "Amount must be positive paise.",
  );
  requireValue(
    typeof record.recipient === "string" &&
      record.recipient.trim().length > 0 &&
      record.recipient.length <= 100,
    "Enter a recipient.",
  );
  requireValue(
    record.accountId === null ||
      state.accounts.some((account) => account.id === record.accountId),
    "Account not found.",
  );
  requireValue(
    CATEGORIES.includes(record.category) &&
      KINDS.includes(record.kind) &&
      STATUSES.includes(record.status) &&
      ["debit", "credit"].includes(record.direction),
    "Invalid classification",
  );
  requireValue(
    record.kind !== "spending" || record.direction === "debit",
    "Spending must be a debit.",
  );
  requireValue(
    !["income", "refund", "reimbursement"].includes(record.kind) ||
      record.direction === "credit",
    "This classification requires a credit.",
  );
  timestamp(record.occurredAt, true);
  timestamp(record.createdAt);
  timestamp(record.updatedAt);
  requireValue(
    typeof record.notes === "string" && record.notes.length <= 1000,
    "Notes must be at most 1,000 characters.",
  );
  requireValue(
    record.source &&
      ["manual", "sms", "statement"].includes(record.source.origin) &&
      typeof record.source.isSample === "boolean",
    "Invalid source",
  );
  requireValue(
    record.source.key === null ||
      (typeof record.source.key === "string" && record.source.key.length > 0),
    "Invalid source key",
  );
  requireValue(
    record.source.origin === "manual" || record.source.key !== null,
    "Detected records need a stable source key.",
  );
  timestamp(record.source.receivedAt, true);
  timestamp(record.source.readAt, true);
  requireValue(
    typeof record.source.label === "string" &&
      record.source.label.length <= 120,
    "Invalid source label",
  );
  requireValue(
    record.source.origin !== "sms" || record.source.readAt !== null,
    "SMS records need a read timestamp.",
  );
  requireValue(
    record.relatedTransactionId === null ||
      typeof record.relatedTransactionId === "string",
    "Invalid related transaction",
  );
  if (record.kind === "refund") {
    const purchase = state.transactions.find(
      (item) => item.id === record.relatedTransactionId,
    );
    requireValue(
      purchase &&
        purchase.kind === "spending" &&
        purchase.status === "completed" &&
        purchase.id !== record.id,
      "Link the refund to its purchase.",
    );
  }
  requireValue(Array.isArray(record.edits), "Invalid edit history");
  for (const edit of record.edits) {
    timestamp(edit.at);
    requireValue(
      edit.before &&
        edit.after &&
        Object.keys(edit.before).every((key) => EDITABLE.includes(key)) &&
        Object.keys(edit.after).every((key) => EDITABLE.includes(key)),
      "Invalid edit history",
    );
  }
  requireValue(
    record.original && EDITABLE.every((key) => has(record.original, key)),
    "Missing original detection",
  );
}
export function decodeLedger(raw) {
  const state = JSON.parse(raw);
  requireValue(
    state &&
      state.version === 1 &&
      Array.isArray(state.accounts) &&
      Array.isArray(state.transactions),
    "Unsupported ledger format; stored records were not changed.",
  );
  state.accounts.forEach(validateAccount);
  requireValue(
    new Set(state.accounts.map((item) => item.id)).size ===
      state.accounts.length &&
      state.accounts.some(
        (item) => item.id === "cash" && item.type === "Cash" && !item.archived,
      ),
    "Invalid account list",
  );
  requireValue(
    state.preferredAccountId === "all" ||
      state.accounts.some(
        (item) => item.id === state.preferredAccountId && !item.archived,
      ),
    "Invalid preferred account",
  );
  if (has(state, "deleted")) {
    requireValue(
      Array.isArray(state.deleted) &&
        state.deleted.every(
          (value) => typeof value === "string" && /^[a-f0-9]{64}$/.test(value),
        ),
      "Invalid deleted records",
    );
  }
  if (has(state, "plans")) {
    requireValue(
      state.plans &&
        typeof state.plans === "object" &&
        !Array.isArray(state.plans),
      "Invalid budgets",
    );
    for (const [scope, plan] of Object.entries(state.plans)) {
      requireValue(
        (scope === "all" || state.accounts.some((a) => a.id === scope)) &&
          plan &&
          [plan.income, plan.limit].every(
            (v) => Number.isSafeInteger(v) && v >= 0,
          ) &&
          Array.isArray(plan.items) &&
          plan.items.every(
            (item) =>
              item &&
              typeof item.id === "string" &&
              item.id &&
              typeof item.name === "string" &&
              item.name.trim() &&
              CATEGORIES.includes(item.category) &&
              Number.isSafeInteger(item.limit) &&
              item.limit > 0,
          ) &&
          new Set(plan.items.map((i) => i.id)).size === plan.items.length &&
          new Set(plan.items.map((i) => i.category)).size === plan.items.length,
        "Invalid budget",
      );
    }
  }
  if (has(state, "reminders")) {
    requireValue(
      Array.isArray(state.reminders) &&
        state.reminders.every(
          (r) =>
            r &&
            typeof r.id === "string" &&
            r.id &&
            typeof r.name === "string" &&
            r.name.trim() &&
            typeof r.date === "string" &&
            parseIndiaInput(r.date + " 09:00") === r.at,
        ) &&
        new Set(state.reminders.map((r) => r.id)).size ===
          state.reminders.length,
      "Invalid reminders",
    );
  }
  const ids = new Set(),
    sources = new Set();
  for (const record of state.transactions) {
    requireValue(!ids.has(record.id), "Duplicate transaction ID");
    ids.add(record.id);
    if (record.source?.key) {
      const key = `${record.source.origin}:${record.source.key}`;
      requireValue(!sources.has(key), "Duplicate detected source");
      sources.add(key);
    }
    validateRecord(record, state);
  }
  return state;
}
export function suppressed(state, source) {
  return (
    !!source?.key &&
    !!state.deleted?.includes(
      bytesToHex(sha256(source.origin + ":" + source.key)),
    )
  );
}
export function removeRecord(state, id) {
  const record = state.transactions.find((t) => t.id === id);
  requireValue(
    record && !state.transactions.some((t) => t.relatedTransactionId === id),
    "Remove linked records first.",
  );
  const deleted = state.deleted || [];
  if (record.source.key)
    return {
      ...state,
      deleted: [
        ...deleted,
        bytesToHex(sha256(record.source.origin + ":" + record.source.key)),
      ],
      transactions: state.transactions.filter((t) => t.id !== id),
    };
  return {
    ...state,
    transactions: state.transactions.filter((t) => t.id !== id),
  };
}
export function addRecord(state, input, now) {
  requireValue(
    !suppressed(state, input.source),
    "This source was previously deleted.",
  );
  timestamp(now);
  const existing = state.transactions.find(
    (record) =>
      record.id === input.id ||
      (input.source?.key &&
        record.source.origin === input.source.origin &&
        record.source.key === input.source.key),
  );
  if (existing) return state; // Re-reading evidence never overwrites a user's correction.
  requireValue(typeof input.recipient === "string", "Enter a recipient.");
  const record = {
    id: input.id,
    amountPaise: input.amountPaise,
    recipient: input.recipient.trim(),
    accountId: input.accountId,
    category: input.category || "Other",
    occurredAt: input.occurredAt,
    kind: input.kind || "spending",
    direction: input.direction || "debit",
    status: input.status || "completed",
    notes: input.notes || "",
    relatedTransactionId: input.relatedTransactionId || null,
    source: input.source || {
      origin: "manual",
      key: null,
      receivedAt: null,
      readAt: null,
      isSample: false,
      label: "Manual entry",
    },
    createdAt: now,
    updatedAt: now,
    edits: [],
  };
  record.original = Object.fromEntries(
    EDITABLE.map((key) => [key, record[key]]),
  );
  validateRecord(record, state);
  return { ...state, transactions: [...state.transactions, record] };
}
export function editRecord(state, id, patch, now) {
  timestamp(now);
  requireValue(
    patch && Object.keys(patch).every((key) => EDITABLE.includes(key)),
    "Source metadata and IDs cannot be edited.",
  );
  const previous = state.transactions.find((record) => record.id === id);
  requireValue(previous, "Transaction not found.");
  const next = {
    ...previous,
    ...patch,
    recipient: (patch.recipient ?? previous.recipient).trim(),
  };
  validateRecord(next, state);
  const keys = EDITABLE.filter((key) => next[key] !== previous[key]);
  if (keys.length === 0) return state;
  next.updatedAt = now;
  next.edits = [
    ...previous.edits,
    {
      at: now,
      before: Object.fromEntries(keys.map((key) => [key, previous[key]])),
      after: Object.fromEntries(keys.map((key) => [key, next[key]])),
    },
  ];
  // A linked refund must continue to reference a spending record.
  if (next.kind !== "spending" || next.status !== "completed")
    requireValue(
      !state.transactions.some(
        (record) =>
          record.kind === "refund" && record.relatedTransactionId === id,
      ),
      "Edit linked refunds before changing this purchase classification.",
    );
  return {
    ...state,
    transactions: state.transactions.map((record) =>
      record.id === id ? next : record,
    ),
  };
}
export function saveAccount(state, input) {
  const error = accountError(state.accounts, input);
  requireValue(!error, error);
  const previous = state.accounts.find((account) => account.id === input.id);
  const account = {
    id: input.id,
    name: input.name.trim(),
    ...(input.type === "Cash" ? {} : { bankName: input.bankName.trim() }),
    type: input.type,
    suffix: input.type === "Cash" ? "" : input.suffix,
    archived: previous?.archived || false,
    icon:
      input.type === "Card"
        ? "card-outline"
        : input.type === "Cash"
          ? "wallet-outline"
          : "business-outline",
  };
  requireValue(
    account.id !== "cash" || account.type === "Cash",
    "The cash source must remain Cash.",
  );
  validateAccount(account);
  return {
    ...state,
    accounts: previous
      ? state.accounts.map((item) => (item.id === account.id ? account : item))
      : [...state.accounts, account],
  };
}
export function archiveAccount(state, id) {
  requireValue(id !== "cash", "Cash cannot be archived.");
  requireValue(
    state.accounts.some((account) => account.id === id),
    "Account not found.",
  );
  return {
    ...state,
    preferredAccountId:
      state.preferredAccountId === id ? "cash" : state.preferredAccountId,
    accounts: state.accounts.map((account) =>
      account.id === id ? { ...account, archived: true } : account,
    ),
  };
}
export function selectScope(state, id) {
  requireValue(
    id === "all" ||
      state.accounts.some((account) => account.id === id && !account.archived),
    "Account not found.",
  );
  return { ...state, preferredAccountId: id };
}
export function needsReview(record) {
  return (
    record.kind === "unclassified" ||
    record.accountId === null ||
    record.occurredAt === null
  );
}
export function scopedRecords(state, scope = state.preferredAccountId) {
  return state.transactions.filter(
    (record) => scope === "all" || record.accountId === scope,
  );
}
export function spendingEffect(record) {
  if (record.status !== "completed" || needsReview(record)) return 0;
  return record.kind === "spending"
    ? record.amountPaise
    : record.kind === "refund"
      ? -record.amountPaise
      : 0;
}
export function selectTotals(state, now, scope = state.preferredAccountId) {
  const starts = reportingStarts(now),
    end = Date.parse(now);
  return Object.fromEntries(
    Object.entries(starts).map(([period, start]) => {
      const records = scopedRecords(state, scope).filter(
        (record) =>
          record.occurredAt &&
          Date.parse(record.occurredAt) >= start &&
          Date.parse(record.occurredAt) <= end,
      );
      const purchases = records.reduce(
        (sum, record) => sum + Math.max(0, spendingEffect(record)),
        0,
      );
      const refunds = records.reduce(
        (sum, record) => sum + Math.max(0, -spendingEffect(record)),
        0,
      );
      return [
        period,
        {
          netPaise: purchases - refunds,
          purchasesPaise: purchases,
          refundsPaise: refunds,
        },
      ];
    }),
  );
}
export function sortedHistory(
  state,
  {
    scope = "all",
    order = "occurredAt",
    source = "all",
    query = "",
    reviewOnly = false,
  } = {},
) {
  const text = query.trim().toLowerCase();
  return scopedRecords(state, scope)
    .filter(
      (record) =>
        (source === "all" || record.source.origin === source) &&
        (!reviewOnly || needsReview(record)) &&
        (!text ||
          `${record.recipient} ${record.category} ${record.notes}`
            .toLowerCase()
            .includes(text)),
    )
    .sort((a, b) => {
      const time = (record) =>
        order === "readAt"
          ? record.source.readAt || record.createdAt
          : record.occurredAt || record.createdAt;
      return time(b).localeCompare(time(a)) || b.id.localeCompare(a.id);
    });
}
