import { scopedRecords, spendingEffect, indiaInput } from "./ledger.mjs";
export function insights(state, now) {
  const groups = new Map();
  const records = scopedRecords(state)
    .filter((r) => spendingEffect(r) > 0 && r.occurredAt <= now)
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
  for (const record of records) {
    const key = record.recipient.trim().toLowerCase();
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(record);
  }
  const result = [];
  for (const rows of groups.values()) {
    const [latest, ...prior] = rows;
    if (prior.length < 2) continue;
    const amounts = prior.map((t) => t.amountPaise).sort((a, b) => a - b);
    const median = amounts[Math.floor(amounts.length / 2)];
    const dates = rows
      .slice(0, 3)
      .map((r) => indiaInput(r.occurredAt).slice(0, 10));
    const gaps = dates
      .slice(1)
      .map((date, i) => (Date.parse(dates[i]) - Date.parse(date)) / 86400000);
    const recurring =
      gaps.every((g) => g >= 27 && g <= 32) || gaps.every((g) => g === 7);
    const large = latest.amountPaise >= 2 * median;
    const suggestion =
      latest.category === "Other" &&
      prior[0].category !== "Other" &&
      prior.every((t) => t.category === prior[0].category)
        ? prior[0].category
        : null;
    if (recurring || large || suggestion)
      result.push({ latest, prior, median, large, recurring, suggestion });
  }
  return result;
}
