import { useState } from "react";
import { View, Image, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useDemo } from "./DemoProvider";
import {
  Type,
  Icon,
  IconButton,
  Button,
  Page,
  SectionTitle,
  Sheet,
  common,
} from "../ui/components";
import { color, money } from "../ui/theme";
import { useLedger } from "../transactions/LedgerProvider";
import {
  scopedRecords,
  spendingEffect,
  needsReview,
  reportingStarts,
} from "../transactions/ledger.mjs";
import MintCard from "../ui/MintCard";
import EmptyState from "../ui/EmptyState";

const periods = [
  { id: "daily", title: "Daily" },
  { id: "weekly", title: "Weekly" },
  { id: "monthly", title: "Monthly" },
];
export default function HomeScreen() {
  const router = useRouter();
  const { profile } = useDemo();
  const {
    state,
    totals,
    activeAccount,
    accountId,
    ready,
    busy,
    clock,
    loadSamples,
  } = useLedger();
  const [saveError, setSaveError] = useState("");
  const [period, setPeriod] = useState("daily");
  const [sheet, setSheet] = useState(null);
  const current = periods.find((item) => item.id === period);
  const recipients = scopedRecords(state)
    .filter(
      (record) =>
        spendingEffect(record) > 0 &&
        Date.parse(record.occurredAt) >= reportingStarts(clock)[period] &&
        Date.parse(record.occurredAt) <= Date.parse(clock),
    )
    .sort((a, b) => b.amountPaise - a.amountPaise)
    .slice(0, 5);
  const reviewCount = state.transactions.filter(needsReview).length;
  const periodDate =
    period === "daily"
      ? `Today · ${new Date(clock).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}`
      : period === "weekly"
        ? "This week · Monday–Sunday"
        : "This calendar month";
  return (
    <Page style={{ gap: 16 }}>
      <View style={common.between}>
        <View style={common.row}>
          <Image
            accessibilityLabel="Demo profile"
            source={require("../../assets/stitch/profile.png")}
            style={s.avatar}
          />
          <View>
            <Type variant="small" style={{ color: color.muted }}>
              Welcome,
            </Type>
            <Type variant="title">{profile.name}</Type>
          </View>
        </View>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <View>
            <IconButton
              name="notifications-outline"
              label="Habit resolution notifications"
              onPress={() => setSheet("notifications")}
            />
            <View style={s.badge} />
          </View>
          <IconButton
            name="sync-outline"
            label="Sync SMS transactions"
            onPress={() => setSheet("sms")}
          />
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <MintCard>
          <View style={s.cardContent}>
            <View style={common.between}>
              <View>
                <Type>{current.title} spend</Type>
                <Type variant="small">{periodDate}</Type>
              </View>
              <Image
                source={require("../../assets/stitch/hero-logo.png")}
                accessibilityLabel="WDM"
                resizeMode="contain"
                style={{ width: 42, height: 32 }}
              />
            </View>
            <View style={[common.between, { alignItems: "baseline" }]}>
              <Type
                variant="amount"
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.65}
                style={s.cardAmount}
              >
                {money(totals[period].netPaise / 100)}
              </Type>
              <Type variant="small" numberOfLines={1} style={s.cardAccount}>
                {accountId === "all"
                  ? "All accounts"
                  : activeAccount?.suffix
                    ? `${activeAccount.name} · ${activeAccount.suffix}`
                    : activeAccount?.name}
              </Type>
            </View>
          </View>
        </MintCard>
        <View style={[common.between, { marginTop: 2 }]}>
          <Type variant="tiny" style={{ color: color.muted }}>
            Purchases {money(totals[period].purchasesPaise / 100)}
          </Type>
          <Type variant="tiny" style={{ color: color.muted }}>
            Refunds {money(totals[period].refundsPaise / 100)}
          </Type>
        </View>
        <View style={{ flexDirection: "row", gap: 6 }}>
          {periods.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="tab"
              accessibilityState={{ selected: period === item.id }}
              onPress={() => setPeriod(item.id)}
              style={[
                s.period,
                { backgroundColor: period === item.id ? "#000" : color.soft },
              ]}
            >
              <Type
                variant="tiny"
                style={{
                  color: period === item.id ? "#FFFFFFCC" : color.muted,
                }}
              >
                {item.title}
              </Type>
              <Type
                variant="label"
                style={{ color: period === item.id ? "#FFF" : color.ink }}
              >
                {money(totals[item.id].netPaise / 100)}
              </Type>
            </Pressable>
          ))}
        </View>
      </View>
      <View style={s.actions}>
        <IconButton
          name="arrow-down"
          label="Import SMS"
          onPress={() => setSheet("sms")}
          style={s.action}
          size={22}
        />
        <IconButton
          name="document-attach-outline"
          label="Upload daily bank statement"
          onPress={() => setSheet("statement")}
          style={s.action}
          size={22}
        />
        <IconButton
          name="add"
          label="Add spend"
          onPress={() => router.push("/log-spend")}
          style={s.action}
          size={24}
        />
        <IconButton
          name="grid-outline"
          label="All categories"
          onPress={() => setSheet("categories")}
          dark
          style={[s.action, { flex: 1.65 }]}
        />
      </View>
      <View style={common.group}>
        <View style={common.between}>
          <SectionTitle>Top spends</SectionTitle>
          <Button
            secondary
            onPress={() => router.push("/history")}
            style={{ minHeight: 36, paddingVertical: 7, paddingHorizontal: 12 }}
          >
            History
          </Button>
        </View>
        {!ready && <Type variant="small">Loading local records…</Type>}
        {ready && recipients.length === 0 && (
          <EmptyState
            variant="spending"
            title="No spending in this period"
            description="Nothing to see… yet. Log a spend and it will show up here."
          >
            <Button onPress={() => router.push("/log-spend")}>
              Log a spend
            </Button>
            <Button
              disabled={!ready || busy}
              onPress={async () => {
                try {
                  await loadSamples();
                  router.push("/history");
                  setSaveError("");
                } catch {
                  setSaveError("Could not save sample records.");
                }
              }}
            >
              Load sample history
            </Button>
          </EmptyState>
        )}
        {saveError !== "" && (
          <Type variant="small" style={{ color: color.error }}>
            {saveError}
          </Type>
        )}
        {reviewCount > 0 && (
          <Button secondary onPress={() => router.push("/history?review=1")}>
            {reviewCount} record(s) need review
          </Button>
        )}
        {recipients.map((recipient) => (
          <Pressable
            key={recipient.id}
            accessibilityRole="button"
            accessibilityLabel={`${recipient.recipient}, ${money(recipient.amountPaise / 100)}`}
            onPress={() => router.push(`/transaction/${recipient.id}`)}
            style={({ pressed }) => [
              s.spend,
              {
                backgroundColor: [
                  color.peach,
                  color.lavender,
                  color.mint,
                  color.soft,
                ][recipients.indexOf(recipient) % 4],
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <View style={{ gap: 3 }}>
              <Type variant="title">{recipient.recipient}</Type>
              <Type variant="small">
                {new Date(recipient.occurredAt).toLocaleDateString("en-IN", {
                  timeZone: "Asia/Kolkata",
                })}{" "}
                · {recipient.source.origin}
              </Type>
            </View>
            <Type variant="subheading">
              −{money(recipient.amountPaise / 100)}
            </Type>
          </Pressable>
        ))}
      </View>
      <Type variant="tiny" style={{ color: color.muted }}>
        Local demo workspace ·{" "}
        {accountId === "all" ? "All accounts + cash" : activeAccount?.name}.
        History and edits are saved on this device. SMS detection is not
        connected. Local financial storage is still for synthetic testing.
      </Type>
      <Sheet
        title={
          typeof sheet === "object" && sheet
            ? sheet.name
            : {
                notifications: "Habit resolutions",
                sms: "SMS detection",
                statement: "Upload daily statement",
                categories: "Spending categories",
              }[sheet] || ""
        }
        visible={sheet !== null}
        onClose={() => setSheet(null)}
      >
        {sheet === "notifications" && (
          <>
            <Type variant="small" style={{ color: color.muted }}>
              Sample smart alerts to curb overspending
            </Type>
            {[
              [
                "Evening delivery cap",
                "Late orders hit 38% of daily spend. Try a ₹150 evening limit.",
                color.peach,
              ],
              [
                "Friday split nudge",
                "Review your share of group purchases before counting spending.",
                color.lavender,
              ],
              [
                "Daily pacing win",
                "Your sample spending is below last week’s pace.",
                color.mint,
              ],
            ].map(([title, body, backgroundColor]) => (
              <View key={title} style={[common.card, { backgroundColor }]}>
                <Type variant="title">{title}</Type>
                <Type variant="small">{body}</Type>
              </View>
            ))}
            <Button
              onPress={() => {
                setSheet(null);
                router.replace("/settings");
              }}
            >
              Manage notification rules
            </Button>
          </>
        )}
        {sheet === "sms" && (
          <>
            <Type>
              SMS detection is not connected in this UI preview. No messages
              have been read or imported.
            </Type>
            <Button
              onPress={() => {
                setSheet(null);
                router.replace("/settings");
              }}
            >
              View tracking preferences
            </Button>
          </>
        )}
        {sheet === "statement" && (
          <>
            <View style={[common.card, { alignItems: "center" }]}>
              <Icon name="document-attach-outline" size={32} />
              <Type variant="title">Bring your past spending along</Type>
            </View>
            <Type>
              Import a bank transaction statement for one day to add past
              transactions or check a day when SMS tracking missed something.
            </Type>
            <Type>
              You will choose the bank account and date, review extracted
              transactions, and confirm changes before totals update. Existing
              entries and corrections will be checked to avoid duplicates.
            </Type>
            <Type variant="small" style={{ color: color.muted }}>
              Statement upload is planned. This preview does not select, read,
              or send files. Supported bank formats will be listed here when
              importing is available.
            </Type>
            <Button secondary onPress={() => setSheet(null)}>
              Got it
            </Button>
          </>
        )}
        {sheet === "categories" && (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {[
              "Transport",
              "Shopping",
              "Food & drinks",
              "Bills",
              "Health",
              "Other",
            ].map((name, index) => (
              <View
                key={name}
                style={[
                  common.card,
                  {
                    backgroundColor: [
                      color.peach,
                      color.lavender,
                      color.mint,
                      color.sky,
                    ][index % 4],
                    width: "48%",
                  },
                ]}
              >
                <Icon
                  name={
                    [
                      "car-outline",
                      "bag-outline",
                      "restaurant-outline",
                      "receipt-outline",
                      "heart-outline",
                      "grid-outline",
                    ][index]
                  }
                />
                <Type variant="label">{name}</Type>
              </View>
            ))}
          </View>
        )}
      </Sheet>
    </Page>
  );
}

const s = StyleSheet.create({
  cardContent: { flex: 1, justifyContent: "center", paddingTop: 16, gap: 8 },
  cardAmount: { fontSize: 40, lineHeight: 48, flex: 1, minWidth: 0 },
  cardAccount: { maxWidth: 110, textAlign: "right" },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 24,
    backgroundColor: color.soft,
  },
  badge: {
    position: "absolute",
    width: 7,
    height: 7,
    backgroundColor: color.error,
    borderRadius: 5,
    right: 10,
    top: 8,
  },
  wdm: {
    backgroundColor: color.white,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 7,
  },
  period: {
    flex: 1,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 3,
  },
  actions: { flexDirection: "row", gap: 6 },
  action: { flex: 1, height: 54, borderRadius: 18 },
  spend: {
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
});
