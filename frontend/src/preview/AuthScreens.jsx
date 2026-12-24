import { useEffect, useRef, useState } from "react";
import {
  Image,
  View,
  Pressable,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
} from "react-native";
import { Redirect, useRouter } from "expo-router";
import { useAuth } from "../auth/AuthProvider";
import { Type, Button, IconButton, common } from "../ui/components";
import { color, font } from "../ui/theme";

function AuthLayout({ verification = false, children }) {
  const router = useRouter();
  const { status, configured, error, retry } = useAuth();
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener("keyboardDidShow", () =>
      setKeyboardOpen(true),
    );
    const hide = Keyboard.addListener("keyboardDidHide", () =>
      setKeyboardOpen(false),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  if (status === "signedIn") return <Redirect href="/home" />;
  return (
    <KeyboardAvoidingView
      style={s.viewport}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={[s.page, keyboardOpen && s.keyboardPage]}>
        <View style={common.between}>
          <IconButton
            name="chevron-back"
            label="Back to welcome"
            onPress={() => router.replace("/welcome-3")}
          />
          <Image
            source={require("../../assets/stitch/logo.png")}
            accessibilityLabel="WDM logo"
            style={s.logo}
          />
          <View style={{ width: 40 }} />
        </View>
        <View style={[s.main, keyboardOpen && s.keyboardMain]}>
          <Image
            source={require("../../assets/stitch/auth-keys.png")}
            accessibilityLabel="Hand holding keys for secure WDM access"
            style={[s.art, keyboardOpen && s.hidden]}
            resizeMode="contain"
          />
          <View style={s.heading}>
            <Type variant="amount" style={{ textAlign: "center" }}>
              {verification ? "Check your inbox" : "Sign in with email"}
            </Type>
            <Type
              variant="title"
              style={[s.subtitle, keyboardOpen && s.hidden]}
            >
              {verification
                ? "Enter your six-digit email code to continue."
                : "Your email, one code, and you’re in. No password to remember."}
            </Type>
          </View>
          {children}
          {error !== "" && (
            <Type
              variant="small"
              accessibilityRole="alert"
              style={{ color: color.error }}
            >
              {error}
            </Type>
          )}
          {status === "loading" && (
            <Type variant="small">Checking sign-in…</Type>
          )}
          {status === "error" && configured && (
            <Button secondary onPress={retry}>
              Retry sign-in check
            </Button>
          )}
        </View>
        <Type
          variant="tiny"
          style={[
            { textAlign: "center", color: color.muted },
            keyboardOpen && s.hidden,
          ]}
        >
          Email sign-in · Your spending records stay on this device.
        </Type>
      </View>
    </KeyboardAvoidingView>
  );
}
export function EmailScreen() {
  const router = useRouter();
  const auth = useAuth();
  const [email, setEmail] = useState(auth.email);
  async function next() {
    if (await auth.send?.(email)) router.push("/verify");
  }
  return (
    <AuthLayout>
      <View style={{ gap: 14 }}>
        <Type variant="tiny" style={{ color: color.muted }}>
          Email address
        </Type>
        <View style={s.number}>
          <TextInput
            accessibilityLabel="Email address"
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              auth.clearError?.();
            }}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            maxLength={254}
            onSubmitEditing={next}
            editable={!auth.busy}
            style={s.emailInput}
            placeholderTextColor="#747878"
          />
        </View>
        <Button
          icon="mail-outline"
          onPress={next}
          disabled={!auth.configured || auth.busy || auth.status === "loading"}
          style={s.pill}
        >
          {auth.busy ? "Sending code…" : "Continue with email"}
        </Button>
      </View>
    </AuthLayout>
  );
}
export function VerifyScreen() {
  const router = useRouter();
  const auth = useAuth();
  const [digits, setDigits] = useState(Array(6).fill(""));
  const [clock, setClock] = useState(Date.now);
  const inputs = useRef([]);
  const seconds = Math.max(0, Math.ceil((auth.resendAt - clock) / 1000));
  useEffect(() => {
    const timer = globalThis.setInterval(() => setClock(Date.now()), 1000);
    return () => globalThis.clearInterval(timer);
  }, []);
  function update(value, index) {
    const clean = value.replace(/\D/g, "").slice(0, 6);
    auth.clearError?.();
    setDigits((current) => {
      const next = [...current];
      if (clean.length > 1)
        clean.split("").forEach((digit, offset) => {
          if (index + offset < 6) next[index + offset] = digit;
        });
      else next[index] = clean;
      return next;
    });
    if (clean.length > 0)
      inputs.current[Math.min(index + clean.length, 5)]?.focus();
  }
  async function verify() {
    await auth.verify?.(digits.join(""));
    // AuthLayout redirects only after a provider-verified session exists.
  }
  return (
    <AuthLayout verification>
      <View style={{ gap: 16 }}>
        <Type
          variant="small"
          style={{ textAlign: "center", color: color.muted }}
        >
          {auth.email || "Enter your email on the previous screen."}
        </Type>
        <View style={s.otp}>
          {digits.map((digit, index) => (
            <TextInput
              key={index}
              ref={(input) => {
                inputs.current[index] = input;
              }}
              accessibilityLabel={`OTP digit ${index + 1}`}
              value={digit}
              onChangeText={(value) => update(value, index)}
              onKeyPress={({ nativeEvent }) => {
                if (
                  nativeEvent.key === "Backspace" &&
                  !digits[index] &&
                  index > 0
                )
                  inputs.current[index - 1]?.focus();
              }}
              keyboardType="number-pad"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              maxLength={6}
              selectTextOnFocus
              editable={!auth.busy}
              onSubmitEditing={verify}
              style={s.otpBox}
            />
          ))}
        </View>
        <View style={common.between}>
          <Pressable
            accessibilityRole="button"
            disabled={auth.busy}
            onPress={() => {
              auth.clearError?.();
              router.replace("/login");
            }}
            style={s.textButton}
          >
            <Type variant="tiny" style={{ color: color.muted }}>
              Change email
            </Type>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{
              disabled: seconds > 0 || auth.busy || !auth.email,
            }}
            disabled={seconds > 0 || auth.busy || !auth.email}
            onPress={async () => {
              if (await auth.send?.(auth.email)) {
                setClock(Date.now());
                setDigits(Array(6).fill(""));
                inputs.current[0]?.focus();
              }
            }}
            style={s.textButton}
          >
            <Type variant="tiny" style={{ color: color.green }}>
              {seconds > 0 ? `Resend OTP in ${seconds}s` : "Resend OTP"}
            </Type>
          </Pressable>
        </View>
        <Button
          icon="checkmark-circle-outline"
          disabled={
            digits.join("").length !== 6 ||
            !auth.email ||
            auth.busy ||
            auth.status === "loading" ||
            !auth.configured
          }
          onPress={verify}
          style={s.pill}
        >
          {auth.busy ? "Verifying…" : "Verify & Continue"}
        </Button>
      </View>
    </AuthLayout>
  );
}
const s = StyleSheet.create({
  viewport: { flex: 1, backgroundColor: color.white },
  page: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    justifyContent: "space-between",
    gap: 16,
  },
  keyboardPage: { gap: 8, paddingTop: 8, paddingBottom: 8 },
  keyboardMain: { gap: 10, paddingVertical: 0 },
  hidden: { display: "none" },
  logo: { width: 68, height: 40, resizeMode: "contain" },
  main: {
    flex: 1,
    minHeight: 0,
    justifyContent: "center",
    gap: 16,
    paddingVertical: 8,
  },
  art: { flex: 1, flexBasis: 0, minHeight: 0, width: "100%", maxHeight: 320 },
  heading: { gap: 10 },
  subtitle: { textAlign: "center", color: color.muted, fontFamily: font.body },
  number: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    minHeight: 56,
    gap: 10,
    borderRadius: 22,
    backgroundColor: color.soft,
    borderWidth: 1,
    borderColor: "#D4D4D880",
  },
  emailInput: {
    flex: 1,
    minWidth: 0,
    fontFamily: font.display,
    fontSize: 18,
    color: color.ink,
    minHeight: 48,
  },
  pill: { borderRadius: 50 },
  otp: { flexDirection: "row", gap: 8 },
  otpBox: {
    flex: 1,
    minWidth: 0,
    height: 56,
    borderWidth: 1,
    borderColor: "#D4D4D8",
    borderRadius: 14,
    backgroundColor: color.soft,
    fontFamily: font.heading,
    fontSize: 24,
    color: color.ink,
    textAlign: "center",
  },
  textButton: { minHeight: 36, justifyContent: "center" },
});
