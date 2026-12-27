import Reminders from "../transactions/Reminders";
import { useState } from "react";
import { View, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import Svg, { Circle, Path, Rect, Defs, Pattern } from "react-native-svg";
import { useLedger } from "../transactions/LedgerProvider";
import { report } from "../transactions/report.mjs";
import {
  Type,
  Page,
  Header,
  IconButton,
  Sheet,
  Button,
  common,
} from "../ui/components";
import { color, money } from "../ui/theme";

const pieColors = [
  color.lavender,
  color.mint,
  color.sky,
  color.ink,
  color.peach,
  "#7CCAA6",
  "#CCC2E8",
];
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
  const { state, clock, activeAccount } = useLedger();
  const [mode, setMode] = useState("Spending");
  const [chart, setChart] = useState("bar");
  const [selected, setSelected] = useState(3);
  const [sheet, setSheet] = useState(null);
  const [range, setRange] = useState("This week");
  const stats = report(state, clock, range, mode === "Income");
  const { days } = stats,
    values = stats.values.map((x) => x / 100),
    total = stats.total / 100,
    max = Math.max(1, ...values);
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
            <Type variant="small">
              {mode === "Income" ? "Income" : "Purchases"}
            </Type>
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
        {!total ? (
          <Type>No {mode.toLowerCase()} entries</Type>
        ) : chart === "bar" ? (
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
            <Type variant="small">{range}</Type>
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
      <Type>
        {range} · {activeAccount?.name || "All accounts"}
      </Type>
      {mode === "Spending" && (
        <Type>
          Refunds {money(stats.refunds / 100)} · Net {money(stats.net / 100)}
        </Type>
      )}
      <Type>Previous full period {money(stats.previous / 100)}</Type>
      {[
        ["Categories", stats.categories],
        ["Recipients", stats.recipients],
      ].map(([title, group]) => (
        <View key={title} style={{ gap: 8 }}>
          <Type variant="heading">{title}</Type>
          {[...group]
            .sort((a, b) => b[1] - a[1])
            .map(([key, value]) => (
              <Type key={key}>
                {key} · {money(value / 100)}
              </Type>
            ))}
        </View>
      ))}
      <Type variant="small">
        Recorded, classified entries only. Unassigned and pending transactions
        are excluded.
      </Type>
      <Reminders />
      <Sheet
        title="Date range"
        visible={!!sheet}
        onClose={() => setSheet(null)}
      >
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
