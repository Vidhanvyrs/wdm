import { Image, View, Pressable, StyleSheet } from "react-native";
import { Redirect, useRouter } from "expo-router";
import Svg, { Path } from "react-native-svg";
import { Type, Icon, Button, common } from "../ui/components";
import { color } from "../ui/theme";
import { useDemo } from "./DemoProvider";
import { useAuth } from "../auth/AuthProvider";

function WavyLine({ tint }) {
  return (
    <Svg width={56} height={10} viewBox="0 0 64 10">
      <Path
        d="M2 5C7 1 11 9 16 5C21 1 25 9 30 5C35 1 39 9 44 5C49 1 53 9 58 5L62 5"
        stroke={tint}
        strokeWidth={2.5}
        fill="none"
        strokeLinecap="round"
      />
    </Svg>
  );
}
export default function WelcomeScreen({ step = 1 }) {
  const router = useRouter();
  const { status } = useAuth();
  const { focus, setFocus } = useDemo();
  const split = step === 2;
  const mint = step === 3;
  const title =
    step === 1
      ? "Hello! Swagat h aapka 🫶🏻"
      : step === 2
        ? "Every rupee, organized"
        : "Keep up great habits";
  const body =
    step === 1
      ? "Your personal spend manager. See daily, weekly, and monthly spending in one glance."
      : step === 2
        ? "Auto-catch bank & UPI alerts or log spends in two taps—grouped by account and budget."
        : "Get gentle habit nudges, upcoming bill reminders, and clear monthly budgets.";
  const artwork =
    step === 1
      ? require("../../assets/stitch/welcome-intro.png")
      : split
        ? require("../../assets/stitch/welcome-organized.png")
        : require("../../assets/stitch/welcome-habits.png");
  const next = () =>
    router.push(
      step === 1 ? "/welcome-2" : step === 2 ? "/welcome-3" : "/login",
    );
  const header = (
    <View style={common.between}>
      <Image
        accessibilityLabel="WDM logo"
        source={require("../../assets/stitch/logo.png")}
        style={s.logo}
      />
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push(mint ? "/welcome-2" : "/login")}
        style={[s.skip, mint && { backgroundColor: "#FFF" }]}
      >
        <Type variant="label">{mint ? "Back" : "Skip"}</Type>
      </Pressable>
    </View>
  );
  const footer = (
    <View style={common.between}>
      <View style={common.row}>
        <Type variant="mono" style={{ color: split ? "#FFF" : color.ink }}>
          {step}/3
        </Type>
        <View
          style={{
            width: 28,
            height: 1,
            backgroundColor: split ? "#FFFFFF80" : "#1C1B1B80",
          }}
        />
      </View>
      {mint ? (
        <Button
          onPress={next}
          style={{ borderRadius: 50, paddingHorizontal: 32 }}
        >
          enter
        </Button>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Next welcome screen"
          onPress={next}
          style={[s.next, { backgroundColor: split ? "#FFF" : "#000" }]}
        >
          <Icon name="arrow-forward" color={split ? color.ink : "#FFF"} />
        </Pressable>
      )}
    </View>
  );
  if (status === "signedIn") return <Redirect href="/home" />;
  return (
    <View
      style={[
        split ? s.splitPage : s.page,
        { backgroundColor: mint ? color.mint : "#FFF" },
      ]}
    >
      {split ? (
        <>
          <View style={s.top}>
            {header}
            <Image
              accessibilityLabel="Character saving coins into a piggy bank"
              source={artwork}
              style={s.splitArt}
              resizeMode="contain"
            />
          </View>
          <View style={s.blackSheet}>
            <View style={{ gap: 18 }}>
              <Type variant="amount" style={{ color: "#FFF" }}>
                {title}
              </Type>
              <Type
                variant="title"
                style={{ color: "#C4C7C7", fontFamily: "Jakarta" }}
              >
                {body}
              </Type>
              <View style={{ gap: 14 }}>
                <Type variant="tiny" style={{ color: "#C4C7C7" }}>
                  Pick what you want to track first
                </Type>
                <View style={s.chips}>
                  {["Daily Spends", "UPI Alerts", "Budgets", "Reminders"].map(
                    (label, index) => {
                      const selected = focus.includes(label);
                      return (
                        <Pressable
                          key={label}
                          accessibilityRole="checkbox"
                          accessibilityState={{ checked: selected }}
                          onPress={() =>
                            setFocus((current) =>
                              selected
                                ? current.filter((item) => item !== label)
                                : [...current, label],
                            )
                          }
                          style={[
                            s.chip,
                            {
                              backgroundColor: selected
                                ? index % 2 === 0
                                  ? color.mint
                                  : color.peach
                                : "#2B2A2A",
                            },
                          ]}
                        >
                          <Type
                            variant="label"
                            style={{ color: selected ? color.ink : "#FFF" }}
                          >
                            {label}
                          </Type>
                          <Icon
                            name={
                              selected
                                ? "checkmark-circle"
                                : "add-circle-outline"
                            }
                            size={18}
                            color={selected ? color.ink : "#FFF"}
                          />
                        </Pressable>
                      );
                    },
                  )}
                </View>
              </View>
            </View>
            {footer}
          </View>
        </>
      ) : (
        <>
          {header}
          <View style={s.center}>
            <Image
              source={artwork}
              accessibilityLabel={
                mint
                  ? "Budgeting is about Balance illustration"
                  : "Character tracking daily spending on a phone"
              }
              resizeMode="contain"
              style={s.art}
            />
            <View style={s.copy}>
              <Type variant="amount" style={{ textAlign: "center" }}>
                {title}
              </Type>
              <WavyLine tint={mint ? color.ink : "#45DF9E"} />
              <Type
                variant="title"
                style={{
                  textAlign: "center",
                  color: color.muted,
                  fontFamily: "Jakarta",
                }}
              >
                {body}
              </Type>
            </View>
          </View>
          {footer}
        </>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  page: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    justifyContent: "space-between",
    gap: 20,
  },
  splitPage: {
    flex: 1,
    padding: 0,
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: 0,
    gap: 0,
  },
  logo: { width: 68, height: 40, resizeMode: "contain" },
  skip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 30,
    backgroundColor: color.soft,
  },
  center: {
    flex: 1,
    minHeight: 0,
    justifyContent: "center",
    gap: 16,
    paddingVertical: 8,
  },
  art: { flex: 1, minHeight: 0, width: "100%", maxHeight: 384 },
  copy: { alignItems: "center", gap: 12 },
  next: {
    width: 56,
    height: 56,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  top: {
    flex: 1,
    minHeight: 0,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    gap: 12,
  },
  splitArt: {
    flex: 1,
    minHeight: 0,
    width: "100%",
    transform: [{ scale: 1.2 }],
  },
  blackSheet: {
    flexGrow: 0,
    flexShrink: 0,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: color.ink,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 16,
    gap: 16,
    justifyContent: "space-between",
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  chip: {
    width: "48%",
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
});
