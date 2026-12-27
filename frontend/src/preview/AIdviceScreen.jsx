import { View } from "react-native";
import { useRouter } from "expo-router";
import { Page, Type, Button } from "../ui/components";
import { money, color } from "../ui/theme";
import { useLedger } from "../transactions/LedgerProvider";
import { insights } from "../transactions/insights.mjs";
import { indiaInput } from "../transactions/ledger.mjs";
export default function AIdviceScreen() {
  const { state, clock, activeAccount } = useLedger();
  const router = useRouter();
  const cards = insights(state, clock);
  return (
    <Page style={{ gap: 18 }}>
      <Type variant="heading">Spending insights</Type>
      <Type>
        {activeAccount?.name || "All accounts"} · Local analysis of recorded
        purchases only. Missing transactions can change these results.
      </Type>
      {!cards.length && (
        <Type>
          No patterns yet. Comparisons need at least three purchases with the
          same recipient.
        </Type>
      )}
      {cards.map(({ latest, prior, large, recurring, suggestion }) => (
        <View
          key={latest.id}
          style={{
            gap: 10,
            padding: 18,
            borderRadius: 24,
            backgroundColor: color.mint,
          }}
        >
          <Type variant="heading">{latest.recipient}</Type>
          <Type>
            {indiaInput(latest.occurredAt)} IST ·{" "}
            {money(latest.amountPaise / 100)}
          </Type>
          {recurring && (
            <Type>
              The last three dates suggest a weekly or monthly pattern.
            </Type>
          )}
          {large && (
            <Type>
              At least twice the middle prior amount (upper middle for even
              counts).
            </Type>
          )}
          {suggestion && (
            <Type>
              All {prior.length} earlier purchases used {suggestion}. Consider
              that category.
            </Type>
          )}
          <Button onPress={() => router.push("/transaction/" + latest.id)}>
            Review latest entry
          </Button>
          <Button
            secondary
            onPress={() =>
              router.push({
                pathname: "/history",
                params: { related: latest.id },
              })
            }
          >
            Review history
          </Button>
        </View>
      ))}
    </Page>
  );
}
