import {
  reportingStarts,
  scopedRecords,
  spendingEffect,
  needsReview,
} from "./ledger.mjs";
export function report(state, clock, range = "This month", income = false) {
  const month = range === "This month",
    period = month ? "monthly" : "weekly",
    day = 86400000;
  const start =
    reportingStarts(clock)[period] - (range === "Last week" ? 7 * day : 0);
  const end = range === "Last week" ? start + 7 * day - 1 : Date.parse(clock);
  const prior = reportingStarts(new Date(start - 1).toISOString())[period];
  const days = month
    ? ["1–5", "6–10", "11–15", "16–20", "21–25", "26–31"]
    : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const values = days.map(() => 0),
    categories = new Map(),
    recipients = new Map();
  let total = 0,
    refunds = 0,
    previous = 0;
  const index = new Map(state.transactions.map((t) => [t.id, t]));
  for (const t of scopedRecords(state)) {
    const time = Date.parse(t.occurredAt);
    if (
      needsReview(t) ||
      t.status !== "completed" ||
      time < prior ||
      time > end
    )
      continue;
    const amount = income
      ? t.kind === "income"
        ? t.amountPaise
        : 0
      : spendingEffect(t);
    if (!amount) continue;
    if (time < start) {
      previous += amount;
      continue;
    }
    const target = amount < 0 ? index.get(t.relatedTransactionId) || t : t;
    for (const [group, key] of [
      [categories, target.category],
      [recipients, target.recipient],
    ])
      group.set(key, (group.get(key) || 0) + amount);
    if (amount < 0) {
      refunds -= amount;
      continue;
    }
    total += amount;
    values[
      Math.min(
        days.length - 1,
        Math.floor((time - start) / day / (month ? 5 : 1)),
      )
    ] += amount;
  }
  return {
    days,
    values,
    total,
    refunds,
    net: total - refunds,
    previous,
    categories,
    recipients,
  };
}

export function updatePlan(state, scope, patch) {
  if (scope !== state.preferredAccountId)
    throw Error("Account changed. Reopen Budgets.");
  const plan = state.plans?.[scope] || { income: 0, limit: 0, items: [] };
  const next = { ...plan };
  if (patch.item) {
    const item = patch.item;
    if (
      !item.name.trim() ||
      !Number.isSafeInteger(item.limit) ||
      item.limit <= 0
    )
      throw Error("Enter a nickname and positive limit.");
    if (
      plan.items.some((i) => i.id !== item.id && i.category === item.category)
    )
      throw Error("Edit the existing limit for this category.");
    next.items = [...plan.items.filter((i) => i.id !== item.id), item];
  } else {
    for (const key of ["income", "limit"]) {
      if (!Number.isSafeInteger(patch[key]) || patch[key] < 0)
        throw Error("Invalid amount.");
      next[key] = patch[key];
    }
  }
  return { ...state, plans: { ...state.plans, [scope]: next } };
}
