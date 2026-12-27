import { requireNativeModule } from "expo-modules-core";
import { voiceDraft } from "../transactions/voice.mjs";
import { useState, useRef } from "react";
import { View, Image, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useLedger } from "../transactions/LedgerProvider";
import {
  parseAmount,
  parseIndiaInput,
  indiaInput,
  CATEGORIES,
} from "../transactions/ledger.mjs";
import {
  Type,
  Page,
  Header,
  Icon,
  IconButton,
  Button,
  Sheet,
  Field,
} from "../ui/components";
import { color, font, money } from "../ui/theme";

const payees = ["Piyush", "Shaurya", "Vidhan", "Vinit", "Arjun"];
export default function LogSpendScreen() {
  const router = useRouter();
  const { add, accounts, ready, busy } = useLedger();
  const [saveError, setSaveError] = useState("");
  const [savedId, setSavedId] = useState(null);
  const saving = useRef(false);
  const [payee, setPayee] = useState("Vidhan");
  const [amount, setAmount] = useState("200");
  const [accountId, setAccountId] = useState("cash");
  const [paymentDate, setPaymentDate] = useState(() =>
    indiaInput(new Date().toISOString()),
  );
  const [category, setCategory] = useState("Other");
  const [options, setOptions] = useState(false);
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState("");
  const [listening, setListening] = useState(false);
  async function dictate() {
    setListening(true);
    try {
      const text = await requireNativeModule("WdmLedger").dictate();
      const draft = voiceDraft(text);
      if (!draft) {
        setNotice(
          text === null
            ? "Cancelled. Type below."
            : "Could not identify one amount and recipient. Type below.",
        );
        return;
      }
      setPayee(draft.recipient);
      setAmount(draft.amount);
      setDirty(false);
      setNotice(
        "Review amount and recipient. Check account, time and category manually before logging.",
      );
    } catch {
      setNotice("Speech unavailable. Type below.");
    } finally {
      setListening(false);
    }
  }
  function key(value) {
    if (value === "delete") {
      setAmount((current) => current.slice(0, -1));
      setDirty(true);
      return;
    }
    setAmount((current) => {
      const next = !dirty ? (value === "." ? "0." : value) : current + value;
      if (
        (value === "." && current.includes(".") && dirty) ||
        !/^\d{0,7}(\.\d{0,2})?$/.test(next)
      )
        return current;
      return next;
    });
    setDirty(true);
  }
  async function log() {
    if (saving.current) return;
    saving.current = true;
    try {
      const record = await add({
        recipient: payee,
        amountPaise: parseAmount(amount),
        accountId,
        category,
        occurredAt: parseIndiaInput(paymentDate),
        kind: "spending",
        direction: "debit",
        status: "completed",
      });
      setSavedId(record.id);
      setSaved(true);
      setSaveError("");
    } catch (error) {
      setSaveError(error.message);
    } finally {
      saving.current = false;
    }
  }
  return (
    <Page
      style={s.page}
      footer={
        <View style={s.footer}>
          <Button
            disabled={
              listening ||
              !payee.trim() ||
              !Number(amount) ||
              saved ||
              !ready ||
              busy
            }
            onPress={log}
            icon="paper-plane-outline"
          >
            {saved ? "Saved locally" : busy ? "Saving…" : "Log spend"}
          </Button>
        </View>
      }
    >
      <Header
        title="Log spend"
        onBack={() => router.replace("/home")}
        action={
          <IconButton
            name="ellipsis-vertical"
            label="Spend options"
            onPress={() => setOptions(true)}
            style={{ backgroundColor: "transparent" }}
          />
        }
      />
      <View style={{ alignItems: "center", gap: 12 }}>
        <View style={s.payees}>
          {payees.map((name, index) => (
            <Pressable
              key={name}
              accessibilityRole="button"
              accessibilityLabel={`Select ${name}`}
              accessibilityState={{ selected: payee === name }}
              onPress={() => setPayee(name)}
              style={[s.payee, payee === name && s.selectedPayee]}
            >
              {name === "Vidhan" ? (
                <Image
                  source={require("../../assets/stitch/vidhan.png")}
                  style={s.photo}
                />
              ) : name === "Arjun" ? (
                <Image
                  source={require("../../assets/stitch/profile.png")}
                  style={s.photo}
                />
              ) : (
                <View
                  style={[
                    s.initial,
                    {
                      backgroundColor: [
                        color.peach,
                        color.mint,
                        color.lavender,
                        color.sky,
                      ][index % 4],
                    },
                  ]}
                >
                  <Type variant="heading">{name.slice(0, 1)}</Type>
                </View>
              )}
            </Pressable>
          ))}
        </View>
        <Type variant="small" style={{ color: color.muted }}>
          @{payee}
        </Type>
      </View>
      <View style={{ alignItems: "center", paddingVertical: 12 }}>
        <Type variant="amount" style={{ fontSize: 40, lineHeight: 48 }}>
          {money(Number(amount) || 0)}
        </Type>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Choose payment source"
          onPress={() => setOptions(true)}
        >
          <Type variant="tiny" style={{ color: color.muted }}>
            {accounts.find((item) => item.id === accountId)?.name || "Cash"} ·
            Local entry
          </Type>
        </Pressable>
      </View>
      <View style={s.keypad}>
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "delete"].map(
          (value) => (
            <Pressable
              key={value}
              disabled={saved}
              accessibilityRole="button"
              accessibilityLabel={
                value === "delete"
                  ? "Backspace"
                  : value === "."
                    ? "Decimal point"
                    : value
              }
              onPress={() => key(value)}
              style={({ pressed }) => [
                s.key,
                (value === "." || value === "delete") && {
                  backgroundColor: "#FFF",
                },
                pressed && { opacity: 0.6 },
              ]}
            >
              {value === "delete" ? (
                <Icon name="backspace-outline" size={26} />
              ) : (
                <Type style={s.keyText}>{value}</Type>
              )}
            </Pressable>
          ),
        )}
      </View>
      <Type variant="tiny" style={{ textAlign: "center", color: color.muted }}>
        Local demo workspace · This records a spend; it does not make a payment.
        Records stay on this device.
      </Type>
      {saveError !== "" && (
        <Type variant="small" style={{ color: color.error }}>
          {saveError}
        </Type>
      )}
      <Sheet
        title="Spend details"
        visible={options}
        onClose={() => setOptions(false)}
      >
        <Type variant="small">
          Voice entry · English (India). Say “Paid 200 rupees to Ravi”.
          Android’s speech provider uses the microphone and may send or store
          audio online. This replaces amount and recipient only.
        </Type>
        <Button secondary disabled={listening} onPress={dictate}>
          Allow speech and dictate
        </Button>
        {!!notice && <Type variant="small">{notice}</Type>}
        <Field
          label="Recipient"
          value={payee}
          onChangeText={setPayee}
          maxLength={50}
        />
        <Field
          label="Amount (₹)"
          value={amount}
          onChangeText={(value) => {
            setDirty(true);
            setAmount(value);
          }}
          keyboardType="decimal-pad"
        />
        {accounts.map((account) => (
          <Button
            key={account.id}
            secondary={accountId !== account.id}
            onPress={() => {
              setAccountId(account.id);
            }}
          >
            {account.name}
          </Button>
        ))}
        <Field
          label="Payment date and time (IST)"
          value={paymentDate}
          onChangeText={setPaymentDate}
          placeholder="YYYY-MM-DD HH:mm"
          maxLength={16}
        />
        <Type variant="small">Category</Type>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {CATEGORIES.map((name) => (
            <Button
              key={name}
              secondary={category !== name}
              onPress={() => setCategory(name)}
            >
              {name}
            </Button>
          ))}
        </View>
        <Button onPress={() => setOptions(false)}>Done</Button>
      </Sheet>
      <Sheet
        title="Spend saved locally"
        visible={saved}
        onClose={() => {
          setSaved(false);
          router.replace("/home");
        }}
      >
        <Type variant="amount">{money(Number(amount))}</Type>
        <Type>
          {payee} · {accounts.find((item) => item.id === accountId)?.name}
        </Type>
        <Type variant="small" style={{ color: color.muted }}>
          Your entry is in History and survives a reload. Home totals follow its
          payment source and payment date. You can edit it from its detail
          screen.
        </Type>
        <Button
          onPress={() => {
            setSaved(false);
            router.replace("/home");
          }}
        >
          Back to home
        </Button>
        <Button
          secondary
          onPress={() => {
            setSaved(false);
            router.replace(`/transaction/${savedId}`);
          }}
        >
          View and edit entry
        </Button>
      </Sheet>
    </Page>
  );
}
const s = StyleSheet.create({
  page: { flexGrow: 1, justifyContent: "space-between", gap: 20 },
  footer: { padding: 20, paddingTop: 12, backgroundColor: "#FFF" },
  payees: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    minHeight: 106,
    width: "100%",
  },
  payee: { width: "14%", height: 56, borderRadius: 16, overflow: "hidden" },
  selectedPayee: {
    width: "26%",
    height: 96,
    padding: 6,
    backgroundColor: color.lavender,
    borderRadius: 22,
  },
  photo: { width: "100%", height: "100%", borderRadius: 14 },
  initial: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
  },
  keypad: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  key: {
    width: "32%",
    flexGrow: 1,
    minHeight: 68,
    borderRadius: 14,
    backgroundColor: color.soft,
    justifyContent: "center",
    alignItems: "center",
  },
  keyText: { fontFamily: font.display, fontSize: 32, lineHeight: 40 },
});
