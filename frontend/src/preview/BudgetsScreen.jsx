import { useState } from "react";
import { View, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useDemo } from "./DemoProvider";
import {
  Type,
  Page,
  IconButton,
  Button,
  Field,
  Sheet,
  common,
} from "../ui/components";
import { color, money } from "../ui/theme";

const categories = ["Food & drinks", "Shopping", "Essentials", "Transport"];
function BudgetCard({
  name,
  category,
  spent,
  limit,
  tint,
  onPress,
  hero = false,
}) {
  const percent = Math.round((spent / limit) * 100);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Edit ${name}, ${percent}% spent`}
      onPress={onPress}
      style={[
        s.card,
        hero && { backgroundColor: color.peach, borderColor: "transparent" },
      ]}
    >
      <View style={[common.between, { alignItems: "baseline" }]}>
        <Type variant="heading" style={{ flexShrink: 1 }}>
          {name}
        </Type>
        <Type variant="small" style={{ color: color.muted }}>
          1 Dec – 31 Dec
        </Type>
      </View>
      <View style={s.category}>
        <Type variant="label" style={{ color: "#FFF" }}>
          {category}
        </Type>
      </View>
      <View style={{ gap: 8, paddingTop: 4 }}>
        <View style={[common.between, { flexWrap: "wrap" }]}>
          <Type variant="small">{percent}% spent</Type>
          <Type variant="subheading">
            {money(spent)}
            <Type variant="subheading" style={{ color: color.muted }}>
              /{money(limit)}
            </Type>
          </Type>
        </View>
        <View style={[s.track, hero && { backgroundColor: "#FFF" }]}>
          <View
            style={[
              s.progress,
              {
                width: `${Math.min(100, percent)}%`,
                backgroundColor: hero ? "#000" : tint,
              },
            ]}
          />
        </View>
      </View>
    </Pressable>
  );
}
export default function BudgetsScreen() {
  const router = useRouter();
  const {
    budgets,
    saveBudget,
    monthlyIncome,
    setMonthlyIncome,
    monthlyLimit,
    setMonthlyLimit,
  } = useDemo();
  const [sheet, setSheet] = useState(null);
  const [draft, setDraft] = useState({
    name: "",
    category: categories[0],
    limit: "",
  });
  const [income, setIncome] = useState("");
  const [limit, setLimit] = useState("");
  const [error, setError] = useState("");
  function openIncome() {
    setIncome(String(monthlyIncome));
    setLimit(String(monthlyLimit));
    setError("");
    setSheet("income");
  }
  function openBudget(budget) {
    setDraft(
      budget
        ? { ...budget, limit: String(budget.limit) }
        : { name: "", category: categories[0], limit: "" },
    );
    setError("");
    setSheet("budget");
  }
  function save() {
    if (sheet === "income") {
      if (
        !(Number(income) > 0) ||
        !(Number(limit) > 0) ||
        !Number.isFinite(Number(income)) ||
        !Number.isFinite(Number(limit))
      ) {
        setError("Enter a positive income and spending limit.");
        return;
      }
      setMonthlyIncome(Number(income));
      setMonthlyLimit(Number(limit));
    } else {
      if (
        !draft.name.trim() ||
        !(Number(draft.limit) > 0) ||
        !Number.isFinite(Number(draft.limit))
      ) {
        setError("Enter a budget name and a positive monthly limit.");
        return;
      }
      saveBudget({
        ...draft,
        name: draft.name.trim(),
        limit: Number(draft.limit),
      });
    }
    setSheet(null);
  }
  return (
    <Page style={{ gap: 14 }}>
      <View style={common.between}>
        <IconButton
          name="chevron-back"
          label="Back to home"
          onPress={() => router.replace("/home")}
        />
        <View style={{ alignItems: "center", gap: 2 }}>
          <Type variant="title">Budgets</Type>
          <Type variant="tiny" style={{ color: color.muted }}>
            Income: {money(monthlyIncome)}/mo
          </Type>
        </View>
        <IconButton
          name="time-outline"
          label="Set monthly income"
          onPress={openIncome}
        />
      </View>
      <Button
        icon="add"
        onPress={() => openBudget()}
        style={{ borderRadius: 50 }}
      >
        New
      </Button>
      <BudgetCard
        hero
        name="Monthly budget"
        category="All categories"
        spent={17100}
        limit={monthlyLimit}
        onPress={openIncome}
      />
      {budgets.map((budget) => (
        <BudgetCard
          key={budget.id}
          {...budget}
          tint={color[budget.color]}
          onPress={() => openBudget(budget)}
        />
      ))}
      <Type variant="tiny" style={{ color: color.muted }}>
        Prototype · Sample December budgets. Changes are temporary. Budget
        limits and monthly income are separate; these sample amounts are not
        reconciled to Home.
      </Type>
      <Sheet
        title={
          sheet === "income"
            ? "Monthly income"
            : draft.id
              ? "Edit category budget"
              : "New category budget"
        }
        visible={sheet !== null}
        onClose={() => setSheet(null)}
      >
        {sheet === "income" ? (
          <>
            <Field
              label="Set monthly income (₹)"
              value={income}
              onChangeText={setIncome}
              keyboardType="decimal-pad"
              maxLength={12}
            />
            <Field
              label="Monthly spending limit (₹)"
              value={limit}
              onChangeText={setLimit}
              keyboardType="decimal-pad"
              maxLength={12}
            />
            <Type variant="small" style={{ color: color.muted }}>
              Your income and budget can differ. Updating one does not silently
              change the other.
            </Type>
          </>
        ) : (
          <>
            <Field
              label="Budget name"
              placeholder="e.g. Groceries"
              value={draft.name}
              onChangeText={(name) =>
                setDraft((current) => ({ ...current, name }))
              }
              maxLength={40}
            />
            <Type variant="small">Category</Type>
            <View style={s.choices}>
              {categories.map((category) => (
                <Pressable
                  key={category}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: draft.category === category }}
                  onPress={() =>
                    setDraft((current) => ({ ...current, category }))
                  }
                  style={[
                    s.choice,
                    draft.category === category && { backgroundColor: "#000" },
                  ]}
                >
                  <Type
                    variant="small"
                    style={{
                      color: draft.category === category ? "#FFF" : color.ink,
                    }}
                  >
                    {category}
                  </Type>
                </Pressable>
              ))}
            </View>
            <Field
              label="Monthly limit (₹)"
              placeholder="6000"
              value={draft.limit}
              onChangeText={(value) =>
                setDraft((current) => ({ ...current, limit: value }))
              }
              keyboardType="decimal-pad"
              maxLength={12}
            />
          </>
        )}
        {error !== "" && (
          <Type variant="small" style={{ color: color.error }}>
            {error}
          </Type>
        )}
        <Button onPress={save}>
          {sheet === "income"
            ? "Update monthly budget"
            : draft.id
              ? "Save budget"
              : "Create budget"}
        </Button>
      </Sheet>
    </Page>
  );
}
const s = StyleSheet.create({
  card: {
    borderRadius: 28,
    padding: 16,
    gap: 14,
    backgroundColor: "#F7F5F4",
    borderWidth: 1,
    borderColor: "#D4D4D866",
  },
  category: {
    backgroundColor: "#000",
    borderRadius: 50,
    paddingHorizontal: 14,
    paddingVertical: 7,
    alignSelf: "flex-start",
  },
  track: {
    height: 6,
    borderRadius: 4,
    backgroundColor: color.soft,
    overflow: "hidden",
  },
  progress: { height: "100%", borderRadius: 4 },
  choices: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  choice: {
    backgroundColor: color.soft,
    borderRadius: 50,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
});
