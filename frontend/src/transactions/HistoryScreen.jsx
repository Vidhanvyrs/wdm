import { useState } from "react";
import { View, Pressable, StyleSheet } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useLedger } from "./LedgerProvider";
import { sortedHistory, needsReview } from "./ledger.mjs";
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
import EmptyState from "../ui/EmptyState";

export default function HistoryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { state, allAccounts, ready, busy, loadSamples } = useLedger();
  const [scope, setScope] = useState("all");
  const [source, setSource] = useState("all");
  const [query, setQuery] = useState(
    () =>
      state.transactions.find((t) => t.id === params.related)?.recipient || "",
  );
  const [order, setOrder] = useState("occurredAt");
  const [reviewOnly, setReviewOnly] = useState(params.review === "1");
  const [accountPicker, setAccountPicker] = useState(false);
  const [error, setError] = useState("");
  const records = sortedHistory(state, {
    scope,
    source,
    query,
    order,
    reviewOnly,
  });
  return (
    <Page>
      <Header
        title="Transaction history"
        onBack={() => router.replace("/home")}
      />
      <Type variant="small" style={{ color: color.muted }}>
        Payments keep their original dates, even when messages are read later.
        All amounts below belong to the local demo workspace.
      </Type>
      <Field
        label="Search history"
        placeholder="Recipient, category, or notes"
        value={query}
        onChangeText={setQuery}
      />
      <View style={common.between}>
        <Button
          secondary
          onPress={() => setAccountPicker(true)}
          style={{ flex: 1 }}
        >
          {scope === "all"
            ? "All accounts + cash"
            : allAccounts.find((account) => account.id === scope)?.name ||
              "Unassigned"}
        </Button>
        <Button
          secondary={!reviewOnly}
          onPress={() => setReviewOnly((value) => !value)}
        >
          Needs review
        </Button>
      </View>
      <View style={s.chips}>
        {["all", "manual", "sms", "statement"].map((value) => (
          <Pressable
            key={value}
            accessibilityRole="tab"
            accessibilityState={{ selected: source === value }}
            onPress={() => setSource(value)}
            style={[s.chip, source === value && s.selected]}
          >
            <Type
              variant="small"
              style={{ color: source === value ? "#FFF" : color.ink }}
            >
              {value === "all"
                ? "All sources"
                : value === "sms"
                  ? "SMS"
                  : value === "manual"
                    ? "Manual"
                    : "Statement"}
            </Type>
          </Pressable>
        ))}
      </View>
      <View style={common.between}>
        <Type variant="small">{records.length} record(s)</Type>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            setOrder((value) =>
              value === "occurredAt" ? "readAt" : "occurredAt",
            )
          }
        >
          <Type variant="small">
            Sort:{" "}
            {order === "occurredAt" ? "Payment time" : "Read / added time"} ↕
          </Type>
        </Pressable>
      </View>
      {!ready && <Type>Loading local history…</Type>}
      {ready && records.length === 0 && (
        <EmptyState
          title="No matching transactions"
          description={
            query || source !== "all" || scope !== "all" || reviewOnly
              ? "Our tiny detective found nothing. Try clearing your filters."
              : "Your history is waiting for its first entry. Log a spend to get started."
          }
        >
          {(query || source !== "all" || scope !== "all" || reviewOnly) && (
            <Button
              secondary
              onPress={() => {
                setQuery("");
                setSource("all");
                setScope("all");
                setReviewOnly(false);
              }}
            >
              Clear filters
            </Button>
          )}
          <Button disabled={busy} onPress={() => router.push("/log-spend")}>
            Log a spend
          </Button>
          <Button
            secondary
            disabled={busy}
            onPress={async () => {
              try {
                await loadSamples();
                setError("");
              } catch {
                setError("Sample records could not be saved.");
              }
            }}
          >
            Load sample history
          </Button>
        </EmptyState>
      )}
      {error !== "" && (
        <Type variant="small" style={{ color: color.error }}>
          {error}
        </Type>
      )}
      {records.map((record, index) => (
        <Pressable
          key={record.id}
          accessibilityRole="button"
          accessibilityLabel={`Open ${record.recipient}`}
          onPress={() => router.push(`/transaction/${record.id}`)}
          style={[
            s.record,
            {
              backgroundColor: [
                color.peach,
                color.lavender,
                color.mint,
                color.soft,
              ][index % 4],
            },
          ]}
        >
          <View style={common.between}>
            <Type variant="title" style={{ flex: 1 }}>
              {record.recipient}
            </Type>
            <Type variant="subheading">
              {record.direction === "credit" ? "+" : "−"}
              {money(record.amountPaise / 100)}
            </Type>
          </View>
          <Type variant="small">
            {KIND_LABELS[record.kind]} · {STATUS_LABELS[record.status]}
          </Type>
          <Type variant="small">Payment: {formatStamp(record.occurredAt)}</Type>
          {record.source.origin !== "manual" && (
            <Type variant="small">
              Read by WDM: {formatStamp(record.source.readAt)}
            </Type>
          )}
          <View style={common.between}>
            <Type variant="tiny">
              {record.source.origin.toUpperCase()}
              {record.source.isSample ? " · Synthetic sample" : ""} ·{" "}
              {allAccounts.find((account) => account.id === record.accountId)
                ?.name || "Account needs review"}
            </Type>
            {needsReview(record) && (
              <Type variant="tiny" style={{ color: color.error }}>
                Review
              </Type>
            )}
          </View>
          {record.edits.length > 0 && (
            <Type variant="tiny">Edited · {formatStamp(record.updatedAt)}</Type>
          )}
        </Pressable>
      ))}
      <Sheet
        title="Filter account"
        visible={accountPicker}
        onClose={() => setAccountPicker(false)}
      >
        {[
          { id: "all", name: "All accounts + cash" },
          { id: null, name: "Unassigned" },
          ...allAccounts,
        ].map((account) => (
          <Button
            key={account.id ?? "unassigned"}
            secondary={scope !== account.id}
            onPress={() => {
              setScope(account.id);
              setAccountPicker(false);
            }}
          >
            {account.name}
            {account.archived ? " · Archived" : ""}
          </Button>
        ))}
      </Sheet>
    </Page>
  );
}
const s = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 30,
    backgroundColor: color.soft,
  },
  selected: { backgroundColor: "#000" },
  record: { borderRadius: 22, padding: 16, gap: 8 },
});
