import { Redirect } from "expo-router";
import { useAuth } from "./AuthProvider";
import { Page, Type, Button } from "../ui/components";

export default function AuthBoundary({ children }) {
  const { status, error, retry, signOut, busy } = useAuth();
  if (status === "signedIn") return children;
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
