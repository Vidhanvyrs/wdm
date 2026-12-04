import { useState } from "react";
import { View, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import Svg, { Circle, Path, Rect, Defs, Pattern } from "react-native-svg";
import { useDemo } from "./DemoProvider";
import {
  Type,
  Page,
  Header,
  IconButton,
  Icon,
  Sheet,
  Field,
  Button,
  common,
} from "../ui/components";
import { color, money } from "../ui/theme";

const spending = [540, 680, 310, 511, 145, 420, 490];
const incomes = [2000, 1450, 1200, 3000, 1800, 1500, 1500];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const goals = [
  ["Emergency", 98, color.lavender, "clover"],
  ["Home renovation", 78, color.peach, "hourglass"],
  ["Travel", 62, color.sky, "arches"],
];
const pieColors = [
  color.lavender,
  color.mint,
  color.sky,
  color.ink,
  color.peach,
  "#7CCAA6",
  "#CCC2E8",
];
function GoalIcon({ shape }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 28 28" fill="#FFF">
      {shape === "clover" ? (
        <>
          {[9.5, 18.5].flatMap((cx) =>
            [9.5, 18.5].map((cy) => (
              <Circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={4.5} />
            )),
          )}
        </>
      ) : shape === "hourglass" ? (
        <Path d="M6 4h16l-8 10L6 4zM6 24h16l-8-10-8 10z" />
      ) : (
        <Path d="M4 13a10 10 0 0 1 20 0H4zM4 23a10 10 0 0 1 20 0H4z" />
      )}
    </Svg>
  );
}
function StripeBar({ selected, height, id }) {
  return (
    <View style={{ height, width: "100%" }}>
      <Svg height="100%" width="100%">
        <Defs>
          <Pattern id={id} width={7} height={7} patternUnits="userSpaceOnUse">
            <Path
              d="M-2 2L2-2M0 7L7 0M5 9L9 5"
              stroke={color.ink}
              strokeWidth={1.8}
            />
          </Pattern>
        </Defs>
        <Rect
          width="100%"
          height="100%"
          rx={8}
          fill={selected ? "#000" : `url(#${id})`}
        />
      </Svg>
      <View style={s.dot} />
    </View>
  );
}
export default function AnalyticsScreen() {
  const router = useRouter();
  const { reminders, addReminder } = useDemo();
  const [mode, setMode] = useState("Spending");
  const [chart, setChart] = useState("bar");
  const [selected, setSelected] = useState(3);
  const [sheet, setSheet] = useState(null);
  const [range, setRange] = useState("This week");
  const [draft, setDraft] = useState({ name: "", amount: "", date: "" });
  const [error, setError] = useState("");
  const values = mode === "Spending" ? spending : incomes;
  const total = values.reduce((sum, value) => sum + value, 0);
  const max = Math.max(...values);
  function saveReminder() {
    const date = new Date(`${draft.date}T12:00:00Z`);
    const validDate =
      /^\d{4}-\d{2}-\d{2}$/.test(draft.date) &&
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === draft.date;
    if (
      !draft.name.trim() ||
      !Number.isFinite(Number(draft.amount)) ||
      Number(draft.amount) <= 0 ||
      !validDate
    ) {
      setError(
        "Enter a payment name, positive amount, and a real date in YYYY-MM-DD format.",
      );
      return;
    }
    addReminder({
      name: draft.name.trim(),
      amount: Number(draft.amount),
      date: draft.date,
    });
    setSheet(null);
  }
  let cumulative = 0;
  return (
    <Page style={{ gap: 20 }}>
      <Header
        title="Analytics"
        onBack={() => router.replace("/home")}
        action={
          <IconButton
            name="calendar-outline"
            label="Select date range"
            onPress={() => setSheet("dates")}
            style={{ backgroundColor: "transparent" }}
          />
        }
      />
      <View style={common.between}>
        <View style={{ flexDirection: "row", gap: 16 }}>
          {["Spending", "Income"].map((item) => (
            <Pressable
              key={item}
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === item }}
              onPress={() => setMode(item)}
            >
              <Type
                variant="heading"
                style={{ color: mode === item ? color.ink : "#969696" }}
              >
                {item}
              </Type>
            </Pressable>
          ))}
        </View>
        <View style={{ flexDirection: "row", gap: 4 }}>
          <IconButton
            name="bar-chart-outline"
            label="Bar chart view"
            onPress={() => setChart("bar")}
            style={[
              s.chartButton,
              chart === "bar" && { backgroundColor: color.soft },
            ]}
            size={18}
          />
          <IconButton
            name="pie-chart-outline"
            label="Pie chart view"
            onPress={() => setChart("pie")}
            style={[
              s.chartButton,
              chart === "pie" && { backgroundColor: color.soft },
            ]}
            size={18}
          />
        </View>
      </View>
      <View style={s.chartCard}>
        <View style={common.between}>
          <View style={{ gap: 2 }}>
            <Type variant="small">Total {mode}</Type>
            <Type variant="heading">{money(total)}</Type>
          </View>
          <IconButton
            name="options-outline"
            label="Chart alert settings"
            dark
            size={18}
            onPress={() => router.replace("/settings")}
            style={{ width: 36, height: 36 }}
          />
        </View>
        {chart === "bar" ? (
          <View style={s.bars}>
            {values.map((value, index) => (
              <Pressable
                key={days[index]}
                accessibilityRole="button"
                accessibilityLabel={`${days[index]}, ${money(value)}`}
                accessibilityState={{ selected: selected === index }}
                onPress={() => setSelected(index)}
                style={s.barColumn}
              >
                <View style={s.barTrack}>
                  {index === selected && (
                    <View
                      style={[
                        s.tooltip,
                        { bottom: (value / max) * 112 + 13 },
                        index === 0
                          ? { left: 0 }
                          : index === 6
                            ? { right: 0 }
                            : { alignSelf: "center" },
                      ]}
                    >
                      <Type variant="tiny">{money(value)}</Type>
                      <View style={s.triangle} />
                    </View>
                  )}
                  <StripeBar
                    selected={index === selected}
                    height={(value / max) * 112}
                    id={`stripe-${index}`}
                  />
                </View>
                <Type variant="tiny">{days[index]}</Type>
              </Pressable>
            ))}
          </View>
        ) : (
          <View style={s.pieArea}>
            <Svg width={170} height={170} viewBox="0 0 100 100">
              {values.map((value, index) => {
                const start = cumulative;
                cumulative += (value / total) * 226.2;
                return (
                  <Circle
                    key={index}
                    cx={50}
                    cy={50}
                    r={36}
                    fill="none"
                    stroke={pieColors[index]}
                    strokeWidth={20}
                    strokeDasharray={`${(value / total) * 226.2} 226.2`}
                    strokeDashoffset={-start}
                    rotation={-90}
                    origin="50,50"
                  />
                );
              })}
            </Svg>
            <Type variant="small">{mode} by day</Type>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 9,
                justifyContent: "center",
              }}
            >
              {days.map((day, index) => (
                <View key={day} style={[common.row, { gap: 4 }]}>
                  <View
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: pieColors[index],
                    }}
                  />
                  <Type variant="tiny">{day}</Type>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>
      <View style={{ gap: 10 }}>
        <View style={common.between}>
          <Type variant="heading">Upcoming Payments</Type>
          <Button
            icon="add"
            onPress={() => {
              setDraft({ name: "", amount: "", date: "" });
              setError("");
              setSheet("reminder");
            }}
            style={s.add}
          >
            Add
          </Button>
        </View>
        {reminders.map((reminder) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`View ${reminder.name} reminder`}
            key={reminder.id}
            onPress={() => setSheet(reminder)}
            style={s.reminder}
          >
            <View
              style={[
                s.reminderIcon,
                { backgroundColor: color[reminder.color] },
              ]}
            >
              <Icon name="notifications-outline" size={18} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Type variant="title" numberOfLines={1}>
                {reminder.name}
              </Type>
              <Type variant="small" style={{ color: color.muted }}>
                Due{" "}
                {new Date(`${reminder.date}T12:00:00Z`).toLocaleDateString(
                  "en-GB",
                  { day: "numeric", month: "short", year: "numeric" },
                )}
              </Type>
            </View>
            <Type variant="subheading">{money(reminder.amount)}</Type>
          </Pressable>
        ))}
      </View>
      <View style={{ gap: 8 }}>
        <Type variant="heading" style={{ marginBottom: 2 }}>
          Savings Goals
        </Type>
        {goals.map(([name, progress, fill, shape]) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${name}, ${progress}%`}
            key={name}
            onPress={() => setSheet({ name, progress })}
            style={s.goal}
          >
            <View
              style={[
                StyleSheet.absoluteFill,
                {
                  width: `${progress}%`,
                  backgroundColor: fill,
                  borderRadius: 22,
                },
              ]}
            />
            <View style={common.row}>
              <GoalIcon shape={shape} />
              <Type>{name}</Type>
            </View>
            <Type variant="subheading">{progress}%</Type>
          </Pressable>
        ))}
      </View>
      <Type variant="tiny" style={{ color: color.muted }}>
        {range} · Sample chart and goals. Reminder entries are temporary; no
        notification is scheduled.
      </Type>
      <Sheet
        title={
          sheet === "dates"
            ? "Date range"
            : sheet === "reminder"
              ? "Add payment reminder"
              : sheet?.name || ""
        }
        visible={sheet !== null}
        onClose={() => setSheet(null)}
      >
        {sheet === "dates" ? (
          <>
            {["This week", "Last week", "This month"].map((item) => (
              <Button
                key={item}
                secondary={range !== item}
                onPress={() => {
                  setRange(item);
                  setSheet(null);
                }}
              >
                {item}
              </Button>
            ))}
            <Type variant="small">
              Preview date-range selection. This prototype keeps the same sample
              chart.
            </Type>
          </>
        ) : sheet === "reminder" ? (
          <>
            <Field
              label="Payment name"
              placeholder="e.g. Internet bill"
              value={draft.name}
              onChangeText={(name) =>
                setDraft((current) => ({ ...current, name }))
              }
              maxLength={40}
            />
            <Field
              label="Amount (₹)"
              value={draft.amount}
              onChangeText={(amount) =>
                setDraft((current) => ({ ...current, amount }))
              }
              keyboardType="decimal-pad"
              maxLength={12}
            />
            <Field
              label="Reminder date"
              placeholder="YYYY-MM-DD"
              value={draft.date}
              onChangeText={(date) =>
                setDraft((current) => ({ ...current, date }))
              }
              maxLength={10}
            />
            {error !== "" && (
              <Type variant="small" style={{ color: color.error }}>
                {error}
              </Type>
            )}
            <Button onPress={saveReminder}>Save reminder</Button>
            <Type variant="tiny" style={{ color: color.muted }}>
              Adds a preview card only. No device notification is scheduled.
            </Type>
          </>
        ) : sheet?.progress !== undefined ? (
          <>
            <Type variant="amount">{sheet.progress}%</Type>
            <Type>
              This is a sample goal. Contributions, targets, and actual savings
              are not connected.
            </Type>
          </>
        ) : (
          <>
            <Type variant="amount">{money(sheet?.amount || 0)}</Type>
            <Type>Due {sheet?.date}</Type>
            <Type variant="small" style={{ color: color.muted }}>
              A payment reminder does not make a payment or count as spending.
            </Type>
          </>
        )}
      </Sheet>
    </Page>
  );
}
const s = StyleSheet.create({
  chartButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "transparent",
  },
  chartCard: {
    backgroundColor: color.peach,
    borderRadius: 28,
    padding: 16,
    gap: 20,
  },
  bars: { flexDirection: "row", gap: 8, paddingTop: 32 },
  barColumn: { flex: 1, gap: 7, alignItems: "center" },
  barTrack: { height: 128, width: "100%", justifyContent: "flex-end" },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 6,
    backgroundColor: color.peach,
    borderWidth: 2,
    borderColor: color.ink,
    position: "absolute",
    top: -5,
    alignSelf: "center",
  },
  tooltip: {
    position: "absolute",
    minWidth: 66,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 30,
    backgroundColor: "#FFF",
    alignItems: "center",
    zIndex: 2,
  },
  triangle: {
    position: "absolute",
    bottom: -5,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 6,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: "#FFF",
  },
  pieArea: { alignItems: "center", gap: 10 },
  add: { minHeight: 36, paddingHorizontal: 12, paddingVertical: 7 },
  reminder: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: color.soft,
  },
  reminderIcon: {
    width: 36,
    height: 36,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  goal: {
    overflow: "hidden",
    backgroundColor: color.soft,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
});
