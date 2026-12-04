import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import Head from "expo-router/head";
import { ActivityIndicator, Platform, View, StyleSheet } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { LedgerProvider } from "../src/transactions/LedgerProvider";
import { DemoProvider } from "../src/preview/DemoProvider";
import { AuthProvider, useAuth } from "../src/auth/AuthProvider";
import Ionicons from "@expo/vector-icons/Ionicons";

export default function RootLayout() {
  const [loaded, error] = useFonts({
    ...Ionicons.font,
    Instrument: require("@expo-google-fonts/instrument-sans/500Medium/InstrumentSans_500Medium.ttf"),
    InstrumentSemiBold: require("@expo-google-fonts/instrument-sans/600SemiBold/InstrumentSans_600SemiBold.ttf"),
    Jakarta: require("@expo-google-fonts/plus-jakarta-sans/400Regular/PlusJakartaSans_400Regular.ttf"),
    JakartaMedium: require("@expo-google-fonts/plus-jakarta-sans/500Medium/PlusJakartaSans_500Medium.ttf"),
    JakartaSemiBold: require("@expo-google-fonts/plus-jakarta-sans/600SemiBold/PlusJakartaSans_600SemiBold.ttf"),
    RedHatMono: require("@expo-google-fonts/red-hat-mono/500Medium/RedHatMono_500Medium.ttf"),
  });
  if (error) throw error;
  return (
    <SafeAreaProvider>
      <Head>
        <title>WDM Spend Manager</title>
        <meta
          name="description"
          content="Your spend manager for daily, weekly, and monthly spending."
        />
      </Head>
      <AuthProvider>
        <Workspace>
          <StatusBar style="dark" />
          <View style={s.viewport}>
            <View style={s.phone}>
              <SafeAreaView edges={["top", "bottom"]} style={s.content}>
                {loaded ? (
                  <Stack
                    screenOptions={{
                      headerShown: false,
                      contentStyle: { backgroundColor: "#FFF" },
                      animation: "slide_from_right",
                    }}
                  />
                ) : (
                  <ActivityIndicator
                    accessibilityLabel="Loading WDM"
                    color="#000"
                    style={s.loading}
                  />
                )}
              </SafeAreaView>
            </View>
          </View>
        </Workspace>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
function Workspace({ children }) {
  const { user } = useAuth();
  return (
    <DemoProvider
      userId={user?.id}
      initialProfile={{
        name: user?.user_metadata?.full_name || "WDM user",
        email: user?.email || "",
      }}
    >
      <LedgerProvider userId={user?.id}>{children}</LedgerProvider>
    </DemoProvider>
  );
}
const s = StyleSheet.create({
  viewport: {
    flex: 1,
    backgroundColor: "#FFF",
    ...Platform.select({
      web: {
        backgroundColor: "#EDE8F5",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 16,
      },
    }),
  },
  phone: {
    flex: 1,
    width: "100%",
    backgroundColor: "#FFF",
    overflow: "hidden",
    ...Platform.select({
      web: {
        maxWidth: 430,
        maxHeight: 900,
        borderRadius: 28,
        borderWidth: 1,
        borderColor: "#DCD6E5",
        boxShadow: "0 16px 70px #27194412",
      },
    }),
  },
  content: { flex: 1 },
  loading: { flex: 1 },
});
