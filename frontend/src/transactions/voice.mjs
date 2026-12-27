import { parseAmount } from "./ledger.mjs";
export function voiceDraft(text) {
  if (typeof text !== "string" || text.length > 120) return null;
  const match =
    /^(?:paid\s+)?(?:₹\s*|inr\s+)?(\d{1,7}(?:\.\d{1,2})?)(?:\s+rupees)?\s+to\s+([a-z][a-z' -]{0,49})[.]?$/i.exec(
      text.trim(),
    );
  if (
    !match ||
    /\b(and|or|at|on|for|using|from|via|yesterday|today|tomorrow|to|rupees|cash|by|with|then|maybe|plus|minus)\b/i.test(
      match[2],
    )
  )
    return null;
  try {
    parseAmount(match[1]);
    return { amount: match[1], recipient: match[2].trim() };
  } catch {
    return null;
  }
}
