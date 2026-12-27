import { indiaInput, addRecord } from "./ledger.mjs";
import Papa from "papaparse";
import { parseAmount, parseIndiaInput } from "./ledger.mjs";
export function eligibleStatementAccount(account) {
  return (
    account?.type === "Bank" &&
    !account.archived &&
    /^(icici|axis|hdfc|sbi|state bank of india)( bank)?$/i.test(
      account.bankName?.trim() || "",
    )
  );
}

function normalizeDate(value) {
  const parts = /^(\d{1,2})[ -]([A-Za-z]{3})[ -](\d{4})( \d{2}:\d{2})?$/.exec(
    value,
  );
  if (!parts) return value;
  const month =
    "jan feb mar apr may jun jul aug sep oct nov dec"
      .split(" ")
      .indexOf(parts[2].toLowerCase()) + 1;
  if (!month) throw Error("Unknown statement month.");
  return (
    parts[3] +
    "-" +
    String(month).padStart(2, "0") +
    "-" +
    parts[1].padStart(2, "0") +
    (parts[4] || "")
  );
}

export function preview(text, account, day) {
  parseIndiaInput(day + " 00:00");
  if (!eligibleStatementAccount(account))
    throw Error("Choose an active ICICI, HDFC, Axis or SBI bank account.");
  if (text.length > 1048576) throw Error("Choose a CSV under 1 MB.");
  const { data, errors } = Papa.parse(text, {
    delimiter: ",",
    skipEmptyLines: "greedy",
  });
  if (errors.length || !data.length || data.length > 2001)
    throw Error("Invalid CSV or more than 2,000 rows.");
  const headers = data
    .shift()
    .map((h) => h.toLowerCase().replace(/[^a-z]/g, ""));
  function column(pattern, optional = false) {
    const indices = headers.flatMap((h, i) => (pattern.test(h) ? [i] : []));
    if (indices.length > 1 || (!optional && !indices.length))
      throw Error("Missing or ambiguous statement headers.");
    return indices[0];
  }
  const date = column(
    /^(date|txndate|transactiondate|transactiondt|trandate|transactiondatetime)$/,
  );
  const merchant = column(
    /^(narration|description|remarks|transactiondetails|transactionremarks|particulars|transactionparticulars)$/,
  );
  const debit = column(/^(withdrawal|withdrawals|debit)(amt|amount)?(inr)?$/);
  const credit = column(/^(deposit|deposits|credit)(amt|amount)?(inr)?$/);
  const acct = column(
    /^(account|accountnumber|accountno|acno|lastfour)$/,
    true,
  );
  const rows = [];
  for (const raw of data) {
    const r = raw.map((s) => s.trim());
    if (
      r.length !== headers.length ||
      (acct !== undefined &&
        !new RegExp("^[Xx*]*" + account.suffix + "$").test(r[acct]))
    )
      throw Error("Row or masked account mismatch.");
    const value = normalizeDate(r[date]);
    const m = value.match(
      /^(\d{2})[/-](\d{2})[/-](\d{2}|\d{4})(?: (\d\d:\d\d))?$/,
    );
    const dt = m
      ? (m[3].length === 2 ? "20" : "") +
        m[3] +
        "-" +
        m[2] +
        "-" +
        m[1] +
        (m[4] ? " " + m[4] : "")
      : value;
    const when = dt.length === 10 ? dt + " 00:00" : dt;
    parseIndiaInput(when);
    if (when.slice(0, 10) !== day) continue;
    const values = [r[debit], r[credit]].map((x) =>
      /^(?:-|0(?:\.00)?)?$/.test(x) ? "" : x,
    );
    if (values.filter(Boolean).length !== 1)
      throw Error("Expected one debit or credit per row.");
    const amount = values.find(Boolean);
    if (
      amount.includes(",") &&
      !/^\d{1,3}(,\d{2})*,\d{3}(\.\d{1,2})?$/.test(amount)
    )
      throw Error("Ambiguous amount.");
    const amountPaise = parseAmount(amount.replace(/,/g, ""));
    const key = JSON.stringify([
      account.id,
      dt,
      amountPaise,
      !!values[0],
      r[merchant].replace(/\d{5,}/g, "…").slice(0, 100),
    ]);
    rows.push({
      key,
      originalAmount: amountPaise,
      accountId: account.id,
      recipient: r[merchant].replace(/\d{5,}/g, "…").slice(0, 100),
      amount: (amountPaise / 100).toFixed(2),
      payment: dt,
      direction: values[0] ? "debit" : "credit",
      kind: "unclassified",
      selected: false,
    });
  }
  if (!rows.length || rows.length > 100)
    throw Error("Select a day with 1–100 rows.");
  return rows;
}

export function assess(state, row, day) {
  if (
    state.transactions.some(
      (t) => t.source.origin === "statement" && t.source.key === row.key,
    )
  )
    return "Imported";
  if (!state.accounts.some((a) => !a.archived && a.id === row.accountId))
    return "Unavailable";
  try {
    const amount = parseAmount(row.amount);
    if (
      !row.recipient.trim() ||
      row.recipient.length > 100 ||
      row.payment.slice(0, 10) !== day ||
      !parseIndiaInput(row.payment)
    )
      return "Check recipient and time";
    const prior = state.transactions.find((t) =>
      [t, t.original].some(
        (x) =>
          x.accountId === row.accountId &&
          x.direction === row.direction &&
          indiaInput(x.occurredAt).startsWith(day) &&
          ([amount, row.originalAmount].includes(x.amountPaise) ||
            x.recipient === row.recipient),
      ),
    );
    return prior
      ? "Possible match · " +
          prior.recipient +
          " ₹" +
          (prior.amountPaise / 100).toFixed(2)
      : "New";
  } catch {
    return "Check amount and time";
  }
}
export function reviewRows(state, rows, day, now) {
  let staged = state;
  return rows.map((r, i) => {
    const status = assess(staged, r, day);
    if (!r.selected) return status;
    try {
      staged = reconcile(staged, [r], day, now, () => "preview-" + i);
      return status;
    } catch {
      return "Recheck selection · " + status;
    }
  });
}

export function reconcile(state, rows, day, now, id) {
  return rows
    .filter((r) => r.selected)
    .reduce((current, r) => {
      const status = assess(current, r, day);
      if (
        status !== "New" &&
        !(status.startsWith("Possible match") && r.distinct)
      )
        throw Error("Review changed or repeated rows before saving.");
      return addRecord(
        current,
        {
          id: id(),
          recipient: r.recipient,
          amountPaise: parseAmount(r.amount),
          accountId: r.accountId,
          kind: r.kind,
          direction: r.direction,
          occurredAt: parseIndiaInput(r.payment),
          source: {
            origin: "statement",
            key: r.key,
            receivedAt: null,
            readAt: now,
            isSample: false,
            label: "CSV statement",
          },
        },
        now,
      );
    }, state);
}
