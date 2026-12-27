import { useState } from "react";
import { View, Pressable, StyleSheet } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useLedger } from "./LedgerProvider";
import {
  CATEGORIES,
  KINDS,
  STATUSES,
  parseAmount,
  parseIndiaInput,
  indiaInput,
  needsReview,
} from "./ledger.mjs";
import { KIND_LABELS, STATUS_LABELS, formatStamp } from "./presentation";
import {
  Type,
  Page,
  Header,
  Button,
  Field,
  Sheet,
  common,
} from "../ui/components";
import { color, money } from "../ui/theme";

function Choices({ label, value, choices, onChange }) {
  return (
    <View style={{ gap: 8 }}>
      <Type variant="small">{label}</Type>
      <View style={s.choices}>
        {choices.map((choice) => (
          <Pressable
            key={choice.id ?? "unassigned"}
            accessibilityRole="radio"
            accessibilityLabel={choice.name}
            accessibilityState={{ checked: value === choice.id }}
            onPress={() => onChange(choice.id)}
            style={[
              s.choice,
              value === choice.id && { backgroundColor: "#000" },
            ]}
          >
            <Type
              variant="small"
              style={{ color: value === choice.id ? "#FFF" : color.ink }}
            >
              {choice.name}
            </Type>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
export default function TransactionScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { state, allAccounts, ready, busy, edit, removeRecord } = useLedger();
  const record = state.transactions.find((item) => item.id === id);
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState("");
  const [confirm, ask] = useState(false);
  const [saved, setSaved] = useState(false);
  if (!ready || !record)
    return (
      <Page>
        <Header
          title="Transaction detail"
          onBack={() => router.replace("/history")}
        />
        <Type variant="heading">
          {ready ? "Transaction not found" : "Loading transaction…"}
        </Type>
        <Type>No financial record has been changed.</Type>
        <Button onPress={() => router.replace("/history")}>
          Back to history
        </Button>
      </Page>
    );
  const accountName = (accountId) =>
    allAccounts.find((account) => account.id === accountId)?.name ||
    "Unassigned";
  const displayValue = (key, value) =>
    key === "amountPaise"
      ? money(value / 100)
      : key === "occurredAt"
        ? formatStamp(value)
        : key === "accountId"
          ? accountName(value)
          : String(value ?? "None");
  function openEdit() {
    setDraft({
      ...record,
      amount: (record.amountPaise / 100).toFixed(2),
      date: indiaInput(record.occurredAt),
    });
    setError("");
    setSaved(false);
  }
  function update(patch) {
    setDraft((current) => ({ ...current, ...patch }));
  }
  async function save() {
    try {
      const patch = {
        amountPaise: parseAmount(draft.amount),
        recipient: draft.recipient,
        accountId: draft.accountId,
        category: draft.category,
        occurredAt:
          draft.date.trim() === "" ? null : parseIndiaInput(draft.date.trim()),
        kind: draft.kind,
        direction: draft.direction,
        status: draft.status,
        notes: draft.notes,
        relatedTransactionId: draft.relatedTransactionId,
      };
      await edit(record.id, patch);
      setDraft(null);
      setSaved(true);
    } catch (failure) {
      setError(failure.message);
    }
  }
  return (
    <Page>
      <Header
        title="Transaction detail"
        onBack={() => router.replace("/history")}
      />
      <View style={[common.card, { backgroundColor: color.mint, padding: 20 }]}>
        <Type variant="amount">
          {record.direction === "credit" ? "+" : "−"}
          {money(record.amountPaise / 100)}
        </Type>
        <Type variant="heading">{record.recipient}</Type>
        <Type>
          {record.category} · {KIND_LABELS[record.kind]} ·{" "}
          {STATUS_LABELS[record.status]}
        </Type>
        <Type variant="small">{accountName(record.accountId)}</Type>
        {needsReview(record) && (
          <Type variant="small" style={{ color: color.error }}>
            This record needs review and is excluded from spending totals.
          </Type>
        )}
      </View>
      <Button onPress={openEdit} disabled={busy}>
        Edit transaction
      </Button>
      {saved && (
        <Type accessibilityRole="alert" style={{ color: color.green }}>
          Changes saved. History and Home totals have been updated.
        </Type>
      )}
      <View style={common.group}>
        <Type variant="heading">Payment and detection</Type>
        {[
          ["Payment happened", formatStamp(record.occurredAt)],
          ["Message received", formatStamp(record.source.receivedAt)],
          ["Read by WDM", formatStamp(record.source.readAt)],
          ["Added to ledger", formatStamp(record.createdAt)],
          ["Last updated", formatStamp(record.updatedAt)],
          [
            "Source",
            `${record.source.origin.toUpperCase()}${record.source.isSample ? " · Synthetic sample" : ""}`,
          ],
          ["Source description", record.source.label],
        ].map(([label, value]) => (
          <View key={label} style={s.meta}>
            <Type variant="small" style={{ color: color.muted }}>
              {label}
            </Type>
            <Type variant="small" style={{ flex: 1, textAlign: "right" }}>
              {value}
            </Type>
          </View>
        ))}
        <Type variant="small" style={{ color: color.muted }}>
          Reports use the payment date. Message receipt and read times describe
          discovery, not when money was spent.
        </Type>
      </View>
      {record.notes !== "" && (
        <View style={common.card}>
          <Type variant="title">Notes</Type>
          <Type>{record.notes}</Type>
        </View>
      )}
      <View style={common.group}>
        <Type variant="heading">
          {record.source.origin === "manual"
            ? "Original entry"
            : "Original detected values"}
        </Type>
        <Type variant="small">
          {record.original.recipient} ·{" "}
          {money(record.original.amountPaise / 100)} ·{" "}
          {formatStamp(record.original.occurredAt)}
        </Type>
        <Type variant="small">
          {accountName(record.original.accountId)} ·{" "}
          {KIND_LABELS[record.original.kind]}
        </Type>
      </View>
      <View style={common.group}>
        <Type variant="heading">Edit history</Type>
        {record.edits.length === 0 ? (
          <Type variant="small" style={{ color: color.muted }}>
            No edits yet. Original source metadata is preserved when you edit.
          </Type>
        ) : (
          [...record.edits].reverse().map((change, index) => (
            <View key={`${change.at}-${index}`} style={common.card}>
              <Type variant="label">{formatStamp(change.at)}</Type>
              {Object.keys(change.after).map((key) => (
                <Type key={key} variant="small">
                  {key}: {displayValue(key, change.before[key])} →{" "}
                  {displayValue(key, change.after[key])}
                </Type>
              ))}
            </View>
          ))
        )}
      </View>
      <Type variant="tiny" style={{ color: color.muted }}>
        Local demo workspace · Live OTP and SMS are not connected.
      </Type>
      <Button
        secondary
        disabled={busy}
        onPress={async () => {
          if (!confirm) return ask(true);
          try {
            await removeRecord(id);
            router.replace("/history");
          } catch {
            setError("Could not delete. Check linked refunds.");
          }
        }}
      >
        {confirm ? "Confirm permanent deletion" : "Delete transaction"}
      </Button>
      {confirm && (
        <>
          <Type>{error}</Type>
          <Button secondary onPress={() => ask(false)}>
            Cancel deletion
          </Button>
        </>
      )}
      <Sheet
        title="Edit transaction"
        visible={draft !== null}
        onClose={() => {
          if (!busy) setDraft(null);
        }}
      >
        {draft && (
          <>
            <Field
              label="Recipient"
              value={draft.recipient}
              onChangeText={(recipient) => update({ recipient })}
              maxLength={100}
            />
            <Field
              label="Amount (₹)"
              value={draft.amount}
              onChangeText={(amount) => update({ amount })}
              keyboardType="decimal-pad"
              maxLength={12}
            />
            <Field
              label="Payment date and time (IST)"
              placeholder="YYYY-MM-DD HH:mm"
              value={draft.date}
              onChangeText={(date) => update({ date })}
              maxLength={16}
            />
            <Type variant="tiny" style={{ color: color.muted }}>
              Leave unknown payment time blank; WDM will keep the record for
              review.
            </Type>
            <Choices
              label="Account"
              value={draft.accountId}
              choices={[
                { id: null, name: "Unassigned" },
                ...allAccounts.filter(
                  (account) =>
                    !account.archived || account.id === draft.accountId,
                ),
              ]}
              onChange={(accountId) => update({ accountId })}
            />
            <Choices
              label="Category"
              value={draft.category}
              choices={CATEGORIES.map((name) => ({ id: name, name }))}
              onChange={(category) => update({ category })}
            />
            <Choices
              label="Direction"
              value={draft.direction}
              choices={[
                { id: "debit", name: "Money out" },
                { id: "credit", name: "Money in" },
              ]}
              onChange={(direction) =>
                update({ direction, kind: "unclassified" })
              }
            />
            <Choices
              label="Classification"
              value={draft.kind}
              choices={KINDS.filter((kind) =>
                draft.direction === "credit"
                  ? kind !== "spending"
                  : !["income", "refund", "reimbursement"].includes(kind),
              ).map((id) => ({ id, name: KIND_LABELS[id] }))}
              onChange={(kind) => update({ kind })}
            />
            {draft.kind === "refund" && (
              <Choices
                label="Refund for purchase"
                value={draft.relatedTransactionId}
                choices={state.transactions
                  .filter(
                    (item) => item.kind === "spending" && item.id !== record.id,
                  )
                  .map((item) => ({
                    id: item.id,
                    name: `${item.recipient} · ${money(item.amountPaise / 100)}`,
                  }))}
                onChange={(relatedTransactionId) =>
                  update({ relatedTransactionId })
                }
              />
            )}
            <Choices
              label="Payment status"
              value={draft.status}
              choices={STATUSES.map((id) => ({ id, name: STATUS_LABELS[id] }))}
              onChange={(status) => update({ status })}
            />
            <Field
              label="Notes"
              value={draft.notes}
              onChangeText={(notes) => update({ notes })}
              multiline
              maxLength={1000}
            />
            {error !== "" && (
              <Type variant="small" style={{ color: color.error }}>
                {error}
              </Type>
            )}
            <Button disabled={busy} onPress={save}>
              {busy ? "Saving…" : "Save changes"}
            </Button>
          </>
        )}
      </Sheet>
    </Page>
  );
}
const s = StyleSheet.create({
  choices: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  choice: {
    borderRadius: 30,
    backgroundColor: color.soft,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  meta: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: color.line,
  },
});
