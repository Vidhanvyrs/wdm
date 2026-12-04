import { createContext, useContext, useState } from "react";

// Non-financial UI samples only. Financial accounts and records belong to LedgerProvider.
const DemoContext = createContext(null);
// Change the workspace values without remounting the app's root navigator.
function useWorkspaceState(owner, initialValue) {
  const [entry, setEntry] = useState(() => ({ owner, value: initialValue }));
  return [
    entry.owner === owner ? entry.value : initialValue,
    (action) =>
      setEntry((current) => ({
        owner,
        value:
          typeof action === "function"
            ? action(current.owner === owner ? current.value : initialValue)
            : action,
      })),
  ];
}
export function DemoProvider({
  children,
  userId = null,
  initialProfile = { name: "Arjun Mehta", email: "arjun.mehta@wdm.in" },
}) {
  const [focus, setFocus] = useWorkspaceState(userId, [
    "Daily Spends",
    "UPI Alerts",
  ]);
  const [monthlyIncome, setMonthlyIncome] = useWorkspaceState(userId, 45000);
  const [monthlyLimit, setMonthlyLimit] = useWorkspaceState(userId, 45000);
  const [budgets, setBudgets] = useWorkspaceState(userId, [
    {
      id: "dining",
      name: "Dining out",
      category: "Food & drinks",
      limit: 6000,
      spent: 2520,
      color: "peach",
    },
    {
      id: "gifts",
      name: "Gifts",
      category: "Shopping",
      limit: 5000,
      spent: 1400,
      color: "mint",
    },
  ]);
  const [reminders, setReminders] = useWorkspaceState(userId, [
    {
      id: "wifi",
      name: "Home Wi-Fi",
      amount: 999,
      date: "2026-12-05",
      color: "lavender",
    },
    {
      id: "fitness",
      name: "Cult.fit",
      amount: 1499,
      date: "2026-12-10",
      color: "sky",
    },
  ]);
  const [profile, setProfile] = useWorkspaceState(userId, initialProfile);
  const [preferences, setPreferences] = useWorkspaceState(userId, {
    sms: false,
    late: true,
    limit: true,
    friday: false,
    digest: true,
  });
  function reset() {
    setFocus(["Daily Spends", "UPI Alerts"]);
    setMonthlyIncome(45000);
    setMonthlyLimit(45000);
    setBudgets([
      {
        id: "dining",
        name: "Dining out",
        category: "Food & drinks",
        limit: 6000,
        spent: 2520,
        color: "peach",
      },
      {
        id: "gifts",
        name: "Gifts",
        category: "Shopping",
        limit: 5000,
        spent: 1400,
        color: "mint",
      },
    ]);
    setReminders([
      {
        id: "wifi",
        name: "Home Wi-Fi",
        amount: 999,
        date: "2026-12-05",
        color: "lavender",
      },
      {
        id: "fitness",
        name: "Cult.fit",
        amount: 1499,
        date: "2026-12-10",
        color: "sky",
      },
    ]);
    setProfile(initialProfile);
    setPreferences({
      sms: false,
      late: true,
      limit: true,
      friday: false,
      digest: true,
    });
  }
  return (
    <DemoContext.Provider
      value={{
        focus,
        setFocus,
        monthlyIncome,
        setMonthlyIncome,
        monthlyLimit,
        setMonthlyLimit,
        budgets,
        saveBudget: (budget) =>
          setBudgets((current) =>
            budget.id
              ? current.map((item) =>
                  item.id === budget.id ? { ...item, ...budget } : item,
                )
              : [
                  ...current,
                  {
                    ...budget,
                    id: `budget-${Date.now()}`,
                    spent: 0,
                    color: "mint",
                  },
                ],
          ),
        reminders,
        addReminder: (reminder) =>
          setReminders((current) =>
            [
              ...current,
              { ...reminder, id: `reminder-${Date.now()}`, color: "lavender" },
            ].sort((a, b) => a.date.localeCompare(b.date)),
          ),
        profile,
        setProfile,
        preferences,
        setPreferences,
        reset,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}
export const useDemo = () => useContext(DemoContext);
