import { Redirect } from "expo-router";
import { View } from "react-native";
import { useAuth } from "./AuthProvider";
import { Page, Type, Button } from "../ui/components";

export default function AuthBoundary({ children }) {
  const { status, error, retry, signOut, busy } = useAuth();
  if (status === "signedIn")
    return (
      <View style={{ flex: 1 }}>
        {error !== "" && (
          <View style={{ padding: 12, gap: 8 }}>
            <Type variant="small" accessibilityRole="alert">
              {error}
            </Type>
            <Button secondary disabled={busy} onPress={retry}>
              Retry sign-in check
            </Button>
          </View>
        )}
        {children}
      </View>
    );
  if (status === "signedOut") return <Redirect href="/login" />;
  return (
    <Page>
      <Type>Checking sign-in…</Type>
      {error !== "" && (
        <>
          <Type accessibilityRole="alert">{error}</Type>
          <Button onPress={retry}>Retry sign-in check</Button>
          {signOut && (
            <Button secondary disabled={busy} onPress={signOut}>
              Sign in again
            </Button>
          )}
        </>
      )}
    </Page>
  );
}
export function requireAuth(Screen) {
  return function AuthenticatedScreen() {
    return (
      <AuthBoundary>
        <Screen />
      </AuthBoundary>
    );
  };
}
