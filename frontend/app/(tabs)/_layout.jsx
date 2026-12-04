import AuthBoundary from "../../src/auth/AuthBoundary";
import { Slot, usePathname, useRouter } from "expo-router";
import { View, Pressable, StyleSheet } from "react-native";
import { Icon, Type } from "../../src/ui/components";
import { color } from "../../src/ui/theme";

const tabs = [
  { href: "/home", label: "Home", icon: "home-outline", active: "home" },
  {
    href: "/analytics",
    label: "Analytics",
    icon: "bar-chart-outline",
    active: "bar-chart",
  },
  {
    href: "/budgets",
    label: "Budgets",
    icon: "wallet-outline",
    active: "wallet",
  },
  {
    href: "/aidvice",
    label: "AIdvice",
    icon: "sparkles-outline",
    active: "sparkles",
  },
  {
    href: "/settings",
    label: "Settings",
    icon: "settings-outline",
    active: "settings",
  },
];
export default function TabLayout() {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <AuthBoundary>
      <View style={s.shell}>
        <View style={s.screen}>
          <Slot />
        </View>
        <View accessibilityRole="tablist" style={s.tabs}>
          {tabs.map((tab) => {
            const selected = pathname === tab.href;
            return (
              <Pressable
                key={tab.href}
                accessibilityRole="tab"
                accessibilityLabel={tab.label}
                accessibilityState={{ selected }}
                onPress={() => router.replace(tab.href)}
                style={({ pressed }) => [s.tab, { opacity: pressed ? 0.5 : 1 }]}
              >
                <Icon
                  name={selected ? tab.active : tab.icon}
                  size={22}
                  color={selected ? color.ink : color.muted}
                />
                <Type
                  variant="tiny"
                  style={{ color: selected ? color.ink : color.muted }}
                >
                  {tab.label}
                </Type>
              </Pressable>
            );
          })}
        </View>
      </View>
    </AuthBoundary>
  );
}
const s = StyleSheet.create({
  shell: { flex: 1, backgroundColor: "#FFF" },
  screen: { flex: 1 },
  tabs: {
    flexDirection: "row",
    backgroundColor: "#FFF",
    borderTopWidth: 1,
    borderTopColor: color.line,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 12,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    gap: 4,
  },
});
