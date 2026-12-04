import { parseIndiaInput, indiaInput } from "./ledger.mjs";
// Synthetic evidence only; never claims to read the device's messages.
export function sampleRecords(now) {
  const today = indiaInput(now).slice(0, 10);
  const yesterday = indiaInput(
    new Date(Date.parse(now) - 86400000).toISOString(),
  ).slice(0, 10);
  const at = (date, time) => {
    const value = parseIndiaInput(`${date} ${time}`);
    return Date.parse(value) > Date.parse(now) ? now : value;
  };
  const source = (key, receivedAt) => ({
    origin: "sms",
    key: `sample:${today}:${key}`,
    receivedAt,
    readAt: now,
    isSample: true,
    label: "Synthetic bank-alert example",
  });
  const base = {
    category: "Other",
    kind: "spending",
    status: "completed",
    direction: "debit",
    notes: "",
  };
  const purchase = at(today, "09:00");
  const delayed = at(yesterday, "19:00");
  return [
    {
      ...base,
      id: `sample-${today}-lunch`,
      amountPaise: 12352,
      recipient: "Lunch cafe",
      accountId: "hdfc",
      category: "Food & drinks",
      occurredAt: purchase,
      source: source("lunch", purchase),
    },
    {
      ...base,
      id: `sample-${today}-delayed`,
      amountPaise: 99900,
      recipient: "Yesterday’s groceries",
      accountId: "hdfc",
      category: "Shopping",
      occurredAt: delayed,
      source: source("delayed", delayed),
      notes: "Payment happened yesterday; WDM discovered this sample today.",
    },
    {
      ...base,
      id: `sample-${today}-transfer`,
      amountPaise: 500000,
      recipient: "Own SBI account",
      accountId: "hdfc",
      kind: "own-transfer",
      occurredAt: at(today, "10:00"),
      source: source("transfer", at(today, "10:00")),
    },
    {
      ...base,
      id: `sample-${today}-pending`,
      amountPaise: 20000,
      recipient: "Pending shop payment",
      accountId: "hdfc",
      status: "pending",
      occurredAt: at(today, "11:00"),
      source: source("pending", at(today, "11:00")),
    },
    {
      ...base,
      id: `sample-${today}-review`,
      amountPaise: 45000,
      recipient: "Unmatched bank alert",
      accountId: null,
      kind: "unclassified",
      occurredAt: null,
      source: source("review", now),
      notes:
        "Unknown account and payment time; excluded from period totals until reviewed.",
    },
  ];
}
