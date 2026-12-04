export const KIND_LABELS = {
  spending: "Spending",
  income: "Income",
  "own-transfer": "Own transfer",
  loan: "Loan",
  repayment: "Repayment",
  reimbursement: "Reimbursement",
  refund: "Refund",
  unclassified: "Needs classification",
};
export const STATUS_LABELS = {
  completed: "Completed",
  pending: "Pending",
  failed: "Failed",
  reversed: "Reversed",
};
export function formatStamp(value) {
  return value
    ? new Date(value).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }) + " IST"
    : "Not available";
}
