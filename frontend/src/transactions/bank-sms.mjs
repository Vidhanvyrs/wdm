import {
  matchAccount,
  parseAmount,
  parseIndiaInput,
  STATUSES,
} from "./ledger.mjs";

// Synthetic profiles only. No production sender has been qualified.
const profiles = new Map([
  [
    "TEST-SBI",
    [
      "SBI",
      /^A\/C XX(?<suffix>\d{4}) (?<verb>debited|credited) INR (?<amount>[\d.,]+) on (?<time>[\d :-]+) IST; (?<purpose>[^;]+); (?<recipient>[^;]+); Ref (?<ref>[\w-]+)$/,
    ],
  ],
  [
    "TEST-HDFC",
    [
      "HDFC Bank",
      /^Rs[.] (?<amount>[\d.,]+) (?<verb>debited|credited) A\/c \*(?<suffix>\d{4}) at (?<time>[\d :-]+) IST - (?<purpose>[^;]+); (?<recipient>[^;]+); Ref (?<ref>[\w-]+)$/,
    ],
  ],
  [
    "TEST-ICICI",
    [
      "ICICI Bank",
      /^ICICI Bank Acct X(?<suffix>\d{4}): (?<verb>debited|credited) Rs (?<amount>[\d.,]+); (?<recipient>[^;]+); (?<purpose>[^;]+); (?<time>[\d :-]+) IST; Ref (?<ref>[\w-]+)$/,
    ],
  ],
  [
    "TEST-AXIS",
    [
      "Axis Bank",
      /^INR (?<amount>[\d.,]+) (?<verb>debited|credited) AXIS XX(?<suffix>\d{4}); (?<purpose>[^;]+); (?<recipient>[^;]+); (?<time>[\d :-]+) IST; Ref (?<ref>[\w-]+)$/,
    ],
  ],
]);
const kinds = new Map([
  ["UPI purchase", "spending"],
  ["bank purchase", "spending"],
  ["purchase", "spending"],
  ["salary income", "income"],
  ["transfer between own accounts", "own-transfer"],
  ["loan disbursement", "loan"],
  ["credit card repayment", "repayment"],
  [
    "repayment of another person share already excluded from spending",
    "reimbursement",
  ],
]);
function iso(s) {
  return (
    typeof s === "string" &&
    Number.isFinite(Date.parse(s)) &&
    new Date(s).toISOString() === s
  );
}
function manual(reason) {
  return {
    disposition: "review",
    record: null,
    reviewReasons: [reason],
    manualRoute: "/log-spend",
  };
}
function extract(body, bank, pattern) {
  const m = pattern.exec(body)?.groups;
  if (m)
    return {
      ...m,
      status: "completed",
      direction: m.verb === "credited" ? "credit" : "debit",
    };
  const fields = body.split(" | ");
  const [
    marker,
    name,
    purpose,
    currency,
    account,
    direction,
    status,
    recipient,
    stamp,
    reference,
  ] = fields;
  if (
    fields.length !== 10 ||
    marker !== "SYNTHETIC TEST ONLY" ||
    name !== bank ||
    !currency.startsWith("INR ") ||
    !/^account XX\d{4}$/.test(account) ||
    !stamp.startsWith("paymentTime=") ||
    !/^ref=[\w-]+$/.test(reference)
  )
    return null;
  return {
    purpose,
    amount: currency.slice(4),
    suffix: account.slice(-4),
    direction,
    status,
    recipient,
    time: stamp.slice(12),
    ref: reference.slice(4),
  };
}
export function parseBankSms(source, accounts) {
  const profile = profiles.get(source?.sender);
  const ignored = { disposition: "ignore", record: null, reviewReasons: [] };
  const alert = source?.alert;
  if (!profile && !alert) return ignored;
  const { parts, receiptAt, firstReadAt, sender } = source;
  let fields,
    bankName,
    body = "";
  if (alert) {
    if (
      !["SBI", "Axis Bank", "HDFC Bank", "ICICI Bank"].includes(alert.bank) ||
      !["Bank", "Card"].includes(alert.type) ||
      !/^\d{4}$/.test(alert.suffix) ||
      !/^[a-f0-9]{64}$/.test(alert.fingerprint) ||
      typeof alert.amount !== "string" ||
      typeof alert.recipient !== "string"
    )
      return ignored;
    bankName = alert.bank;
    fields = {
      purpose:
        alert.purchase === true && alert.recipient.trim()
          ? "purchase"
          : "unknown",
      amount: alert.amount,
      suffix: alert.suffix,
      direction: "debit",
      status: "completed",
      recipient: alert.recipient.trim() || "Unknown recipient",
      time: alert.time,
      ref: alert.fingerprint,
    };
  } else {
    if (
      !Array.isArray(parts) ||
      !parts.length ||
      parts.length > 16 ||
      parts.some((p) => typeof p !== "string" || !p.length || p.length > 1024)
    )
      return manual("invalid-parts");
    body = parts.join("");
    bankName = profile[0];
    fields = extract(body, bankName, profile[1]);
  }
  if (!fields)
    return /\b(?:INR|Rs|debited|credited)\b/.test(body)
      ? manual("unsupported-format")
      : ignored;
  if (!iso(receiptAt) || !iso(firstReadAt) || firstReadAt < receiptAt)
    return manual("invalid-discovery-time");
  const { amount, suffix, recipient, direction, status, time, purpose, ref } =
    fields;
  if (
    !STATUSES.includes(status) ||
    !["credit", "debit"].includes(direction) ||
    !recipient.trim() ||
    recipient.length > 100 ||
    ref.length > 80
  )
    return manual("invalid-fields");
  let amountPaise;
  try {
    if (
      amount.includes(",") &&
      !/^\d{1,3}(?:,\d{2})*,\d{3}(?:\.\d{1,2})?$/.test(amount)
    )
      return manual("invalid-amount");
    amountPaise = parseAmount(amount.replace(/,/g, ""));
  } catch {
    return manual("invalid-amount");
  }
  let occurredAt = null;
  try {
    if (alert) {
      if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:[0-5]\d$/.test(time))
        occurredAt = new Date(
          Date.parse(parseIndiaInput(time.slice(0, 16))) +
            Number(time.slice(-2)) * 1000,
        ).toISOString();
    } else occurredAt = iso(time) ? time : parseIndiaInput(time);
  } catch {
    /* Missing or invalid payment time stays unknown. */
  }
  const reviewReasons = [];
  if (!occurredAt || occurredAt > receiptAt) {
    occurredAt = null;
    reviewReasons.push("unknown-time");
  }
  const hint = { bankName, suffix, type: alert?.type || "Bank" };
  const normalize = (name) =>
    name
      ?.trim()
      .toLowerCase()
      .replace(/^state bank of india$/, "sbi")
      .replace(/ bank$/, "");
  const candidates = accounts.filter(
    (a) =>
      a.type === hint.type &&
      a.suffix === suffix &&
      (!a.bankName || normalize(a.bankName) === normalize(bankName)),
  );
  const accountId = matchAccount(candidates, { suffix });
  if (!accountId)
    reviewReasons.push(
      candidates.length > 1 ? "ambiguous-account" : "unknown-account",
    );
  let kind = kinds.get(purpose) || "unclassified";
  if (
    kind !== "unclassified" &&
    ["income", "loan", "reimbursement"].includes(kind) !==
      (direction === "credit")
  )
    kind = "unclassified";
  if (kind === "unclassified")
    reviewReasons.push(
      purpose.startsWith("refund") ? "unlinked-refund" : "unknown-purpose",
    );
  const record = {
    amountPaise,
    recipient: recipient.trim(),
    direction,
    status,
    kind,
    accountId,
    occurredAt,
  };
  return {
    disposition: reviewReasons.length ? "review" : "record",
    reviewReasons,
    record,
    source: {
      origin: "sms",
      isSample: !alert,
      label: bankName + (alert ? " SMS" : " sample SMS"),
      key: (alert ? "alert" : sender) + ":" + ref,
      receivedAt: receiptAt,
      readAt: firstReadAt,
      hint,
    },
  };
}
