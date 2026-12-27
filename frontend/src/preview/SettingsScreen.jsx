import NativeBaselineCheck from "../development/NativeBaselineCheck";
import { useRouter } from "expo-router";
import { useAuth } from "../auth/AuthProvider";
import { useState } from "react";
import {
  Image,
  View,
  Pressable,
  Switch,
  StyleSheet,
  Platform,
} from "react-native";
import { useDemo } from "./DemoProvider";
import { useLedger } from "../transactions/LedgerProvider";
import {
  selectTotals,
  scopedRecords,
  accountError,
} from "../transactions/ledger.mjs";
import {
  Type,
  Page,
  Icon,
  IconButton,
  Button,
  Sheet,
  Field,
  common,
} from "../ui/components";
import { color, money } from "../ui/theme";

const rules = [
  ["late", "Late-night", "After 8 PM cap"],
  ["limit", "Daily limit", "Above ₹500/day"],
  ["friday", "Friday splits", "Peer nudges"],
  ["digest", "Weekly recap", "Sun 8 PM"],
];
export default function SettingsScreen() {
  const router = useRouter();
  const auth = useAuth();
  const {
    preferences,
    setPreferences,
    profile,
    setProfile,
    reset: resetPreview,
  } = useDemo();
  const {
    state,
    accounts,
    busy,
    ready,
    accountId,
    setAccountId,
    activeAccount,
    saveAccount,
    removeAccount,
    reset: resetLedger,
    clock,
  } = useLedger();
  const entries = scopedRecords(state);
  async function safely(action) {
    try {
      await action();
    } catch (failure) {
      setError(failure.message);
    }
  }
  const [sheet, setSheet] = useState(null);
  const [draft, setDraft] = useState({ name: "", type: "Bank", suffix: "" });
  const [profileDraft, setProfileDraft] = useState(profile);
  const [error, setError] = useState("");
  const [exported, setExported] = useState(false);
  function editAccount(account = { name: "", type: "Bank", suffix: "" }) {
    setDraft(account);
    setError("");
    setSheet("account");
  }
  function toggle(key) {
    setPreferences((current) => ({ ...current, [key]: !current[key] }));
  }
  function save() {
    const problem = accountError(accounts, draft);
    if (problem) {
      setError(problem);
      return;
    }
    safely(async () => {
      await saveAccount({ ...draft, name: draft.name.trim() });
      setSheet(null);
    });
  }
  function exportCsv() {
    if (Platform.OS !== "web") {
      setSheet("export");
      return;
    }
    const rows = [
      [
        "Recipient",
        "Amount INR",
        "Account",
        "Classification",
        "Status",
        "Payment time",
        "Source",
        "First read",
        "Added",
        "Updated",
      ],
      ...entries.map((entry) => [
        entry.recipient,
        (entry.amountPaise / 100).toFixed(2),
        entry.accountId,
        entry.kind,
        entry.status,
        entry.occurredAt || "",
        entry.source.origin,
        entry.source.readAt || "",
        entry.createdAt,
        entry.updatedAt,
      ]),
    ];
    const csv = rows
      .map((row) =>
        row
          .map(
            (value) =>
              `"${(/^[=+\-@\t\r]/.test(String(value)) ? "'" + String(value) : String(value)).replaceAll('"', '""')}"`,
          )
          .join(","),
      )
      .join("\n");
    const url = globalThis.URL.createObjectURL(
      new globalThis.Blob([csv], { type: "text/csv;charset=utf-8;" }),
    );
    const link = globalThis.document.createElement("a");
    link.href = url;
    link.download = "wdm-demo-entries.csv";
    link.click();
    globalThis.URL.revokeObjectURL(url);
    setExported(true);
  }
  return (
    <Page style={{ gap: 16 }}>
      <View style={common.between}>
        <View style={[common.row, { flex: 1 }]}>
          <Image
            source={require("../../assets/stitch/profile.png")}
            style={s.avatar}
          />
          <View style={{ flex: 1 }}>
            <Type variant="title" numberOfLines={1}>
              {profile.name}
            </Type>
            <Type
              variant="small"
              numberOfLines={1}
              style={{ color: color.muted }}
            >
              {auth.user.email}
            </Type>
          </View>
        </View>
        <View style={[common.row, { gap: 8 }]}>
          <IconButton
            name="pencil-outline"
            label="Edit profile"
            onPress={() => {
              setProfileDraft(profile);
              setSheet("profile");
            }}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Log out"
            accessibilityState={{ disabled: auth.busy, busy: auth.busy }}
            disabled={auth.busy}
            hitSlop={4}
            onPress={async () => {
              if (await auth.signOut()) router.replace("/");
            }}
            style={({ pressed }) => [
              s.logout,
              pressed && { backgroundColor: "#FFC4C0" },
              auth.busy && { opacity: 0.45 },
            ]}
          >
            <Icon name="log-out-outline" size={19} color="#B3261E" />
          </Pressable>
        </View>
      </View>
      {auth.error !== "" && (
        <Type accessibilityRole="alert" style={{ color: color.error }}>
          {auth.error}
        </Type>
      )}
      <View style={[common.card, common.between, { padding: 14 }]}>
        <View style={[common.row, { flex: 1 }]}>
          <View style={s.filter}>
            <Icon name="filter-outline" size={18} color="#FFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Type variant="tiny" style={{ color: color.muted }}>
              Showing spends for
            </Type>
            <Type variant="label">
              {accountId === "all"
                ? "All accounts + cash"
                : `${activeAccount?.name}${activeAccount?.suffix ? ` · •••• ${activeAccount.suffix}` : ""}`}
            </Type>
          </View>
        </View>
        <View style={s.active}>
          <Type variant="tiny">Active</Type>
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <View style={common.between}>
          <Type variant="subheading">Accounts</Type>
          <Button
            icon="add"
            disabled={!ready || busy}
            onPress={() => editAccount()}
            style={s.smallButton}
          >
            Add account
          </Button>
        </View>
        <Type variant="small">
          Tap an account to choose what Home shows at startup. Add any bank
          using its name and last four digits. No bank login is needed.
        </Type>
        {accounts.map((account) => (
          <View
            key={account.id}
            style={[
              s.account,
              {
                backgroundColor:
                  accountId === account.id ? color.mint : color.soft,
              },
            ]}
          >
            <Pressable
              accessibilityRole="radio"
              accessibilityLabel={`Select ${account.name}`}
              accessibilityState={{ checked: accountId === account.id }}
              onPress={() => safely(() => setAccountId(account.id))}
              style={[common.row, { flex: 1 }]}
            >
              <View style={s.bankIcon}>
                <Icon name={account.icon} size={20} />
              </View>
              <View style={{ flex: 1 }}>
                <View
                  style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}
                >
                  <Type variant="label">{account.name}</Type>
                  {account.suffix !== "" && (
                    <Type variant="mono">•••• {account.suffix}</Type>
                  )}
                </View>
                <Type variant="small" style={{ color: color.muted }}>
                  {account.bankName ||
                    (account.type === "Cash"
                      ? ""
                      : account.id === "sample-bank"
                        ? "Sample"
                        : "Review details")}{" "}
                  {account.type} · Net spending{" "}
                  {money(
                    selectTotals(state, clock, account.id).daily.netPaise / 100,
                  )}{" "}
                  today
                </Type>
              </View>
            </Pressable>
            <IconButton
              name="options-outline"
              label={`Manage ${account.name}`}
              onPress={() => editAccount(account)}
              style={s.manage}
              size={18}
            />
            <Pressable
              accessibilityRole="radio"
              accessibilityLabel={`Use ${account.name}`}
              accessibilityState={{ checked: accountId === account.id }}
              onPress={() => safely(() => setAccountId(account.id))}
              style={[
                s.check,
                accountId === account.id && {
                  backgroundColor: "#000",
                  borderColor: "#000",
                },
              ]}
            >
              {accountId === account.id && (
                <Icon name="checkmark" size={16} color="#FFF" />
              )}
            </Pressable>
          </View>
        ))}
        <Pressable
          accessibilityRole="radio"
          accessibilityState={{ checked: accountId === "all" }}
          onPress={() => safely(() => setAccountId("all"))}
          style={[
            s.account,
            { backgroundColor: accountId === "all" ? color.mint : color.soft },
          ]}
        >
          <Type variant="label">All accounts + cash</Type>
          <Icon
            name={accountId === "all" ? "checkmark-circle" : "ellipse-outline"}
            size={22}
          />
        </Pressable>
      </View>
      <View style={{ gap: 8 }}>
        <Type variant="subheading">Preferences</Type>
        <View style={[common.card, common.between, { paddingVertical: 10 }]}>
          <View style={common.row}>
            <Icon name="chatbox-outline" size={20} />
            <Type>SMS spend detection</Type>
          </View>
          <Switch
            accessibilityLabel="Preview SMS spend detection preference"
            value={preferences.sms}
            onValueChange={() => {
              toggle("sms");
              setSheet("sms");
            }}
            trackColor={{ false: "#D4D4D8", true: "#000" }}
            thumbColor="#FFF"
          />
        </View>
        <View style={{ flexDirection: "row", gap: 8 }}>
          {[
            ["Currency", "INR (₹)"],
            ["Week start", "Monday"],
          ].map(([label, value]) => (
            <View
              key={label}
              style={[common.card, { flex: 1, padding: 12, borderRadius: 18 }]}
            >
              <Type variant="small" style={{ color: color.muted }}>
                {label}
              </Type>
              <Type variant="label">{value}</Type>
            </View>
          ))}
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <Type variant="subheading">Habit notifications</Type>
        <View style={s.rules}>
          {rules.map(([key, title, subtitle]) => (
            <View
              key={key}
              style={[
                common.card,
                common.between,
                { width: "48%", padding: 12 },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Type variant="small">{title}</Type>
                <Type variant="tiny" style={{ color: color.muted }}>
                  {subtitle}
                </Type>
              </View>
              <Switch
                accessibilityLabel={title}
                value={preferences[key]}
                onValueChange={() => toggle(key)}
                trackColor={{ false: "#D4D4D8", true: "#000" }}
                thumbColor="#FFF"
                style={{ transform: [{ scale: 0.75 }], marginRight: -5 }}
              />
            </View>
          ))}
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <Type variant="subheading">Data</Type>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Button
            secondary
            icon="download-outline"
            onPress={exportCsv}
            style={{ flex: 1 }}
          >
            Export CSV
          </Button>
          <Button
            secondary
            icon="trash-outline"
            onPress={() => setSheet("reset")}
            style={{ flex: 1 }}
          >
            Reset data
          </Button>
        </View>
        {exported && (
          <Type variant="small">
            Downloaded records for the selected account scope.
          </Type>
        )}
      </View>
      <Type variant="tiny" style={{ color: color.muted }}>
        Accounts and transaction history are saved on this device. Other
        preferences are still samples. Switches do not request permissions.
      </Type>
      <NativeBaselineCheck />
      <Sheet
        visible={sheet !== null}
        onClose={() => setSheet(null)}
        title={
          {
            account: draft.id ? "Manage account" : "Add account",
            profile: "Edit profile",
            sms: "SMS preference preview",
            reset: "Reset preview data",
            export: "Export demo entries",
            remove: "Archive account",
          }[sheet] || ""
        }
      >
        {sheet === "account" && (
          <>
            <Field
              label="Account nickname"
              value={draft.name}
              onChangeText={(name) =>
                setDraft((current) => ({ ...current, name }))
              }
              maxLength={28}
            />
            {draft.type !== "Cash" && (
              <Field
                label="Bank name"
                value={draft.bankName || ""}
                onChangeText={(bankName) =>
                  setDraft((current) => ({ ...current, bankName }))
                }
                maxLength={80}
              />
            )}
            <Type variant="small">Account type</Type>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {(draft.id === "cash"
                ? ["Cash"]
                : draft.id
                  ? ["Bank", "Card", ...(draft.type === "Cash" ? ["Cash"] : [])]
                  : ["Bank", "Card"]
              ).map((type) => (
                <Button
                  key={type}
                  secondary={type !== draft.type}
                  onPress={() =>
                    setDraft((current) => ({
                      ...current,
                      type,
                      suffix: type === "Cash" ? "" : current.suffix,
                    }))
                  }
                  style={{ flex: 1, paddingHorizontal: 8 }}
                >
                  {type}
                </Button>
              ))}
            </View>
            {draft.type !== "Cash" && (
              <Field
                label="Last four account digits"
                value={draft.suffix}
                onChangeText={(suffix) =>
                  setDraft((current) => ({
                    ...current,
                    suffix: /^\d{0,4}$/.test(suffix) ? suffix : "",
                  }))
                }
                keyboardType="number-pad"
              />
            )}
            {error !== "" && (
              <Type variant="small" style={{ color: color.error }}>
                {error}
              </Type>
            )}
            {draft.suffix &&
            state.accounts.some(
              (a) => a.id !== draft.id && a.suffix === draft.suffix,
            ) ? (
              <Type variant="small">
                Another account ends in these digits. Ambiguous transactions
                will need your review.
              </Type>
            ) : null}
            <Button
              disabled={!ready || busy || draft.id === "sample-bank"}
              onPress={save}
            >
              Save account
            </Button>
            {draft.id && draft.id !== "cash" && (
              <Button secondary onPress={() => setSheet("remove")}>
                Archive account
              </Button>
            )}
            <Type variant="tiny" style={{ color: color.muted }}>
              Demo only. No bank is connected or ownership verified.
            </Type>
          </>
        )}
        {sheet === "remove" && (
          <>
            <Type>
              Archive {draft.name}? Its transaction history and edits will be
              kept.
            </Type>
            <Button
              onPress={() => {
                safely(async () => {
                  await removeAccount(draft.id);
                  setSheet(null);
                });
              }}
            >
              Archive account
            </Button>
          </>
        )}
        {sheet === "profile" && (
          <>
            <Field
              label="Name"
              value={profileDraft.name}
              onChangeText={(name) =>
                setProfileDraft((current) => ({ ...current, name }))
              }
              maxLength={40}
            />
            <Field
              label="Email"
              value={auth.user.email}
              editable={false}
              keyboardType="email-address"
            />
            <Button
              disabled={!profileDraft.name.trim()}
              onPress={() => {
                setProfile({ ...profileDraft, email: auth.user.email });
                setSheet(null);
              }}
            >
              Save preview profile
            </Button>
          </>
        )}
        {sheet === "sms" && (
          <>
            <Type>
              This switch previews the setting only. It does not read messages
              or enable tracking.
            </Type>
            <Type variant="small" style={{ color: color.muted }}>
              Android permission handling and SMS detection will be connected
              after UI review.
            </Type>
          </>
        )}
        {sheet === "reset" && (
          <>
            <Type>
              Clear local accounts, transactions and edits, and restore Cash and
              default preferences? This cannot be undone.
            </Type>
            <Button
              onPress={() => {
                safely(async () => {
                  await resetLedger();
                  resetPreview();
                  setExported(false);
                  setSheet(null);
                });
              }}
            >
              Reset preview
            </Button>
          </>
        )}
        {sheet === "export" && (
          <>
            <Type>
              Native export and sharing will be connected in the data phase. The
              web preview can download a CSV of local records for the current
              account scope.
            </Type>
            <Button onPress={() => setSheet(null)}>Got it</Button>
          </>
        )}
      </Sheet>
    </Page>
  );
}
const s = StyleSheet.create({
  avatar: { width: 40, height: 40, borderRadius: 22 },
  logout: {
    width: 40,
    height: 40,
    borderRadius: 22,
    backgroundColor: "#FFD6D3",
    alignItems: "center",
    justifyContent: "center",
  },
  filter: {
    width: 32,
    height: 32,
    borderRadius: 18,
    backgroundColor: "#000",
    alignItems: "center",
    justifyContent: "center",
  },
  active: {
    backgroundColor: color.mint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
  },
  smallButton: {
    minHeight: 36,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
  },
  account: {
    padding: 13,
    borderRadius: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  bankIcon: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: "#FFFFFFDD",
    alignItems: "center",
    justifyContent: "center",
  },
  manage: { width: 30, height: 30, backgroundColor: "#FFFFFFBB" },
  check: {
    width: 27,
    height: 27,
    borderWidth: 1,
    borderColor: "#D4D4D8",
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  rules: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
});
