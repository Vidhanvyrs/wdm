import { useState } from "react";
import { View, Pressable, StyleSheet } from "react-native";
import {
  Type,
  Page,
  Icon,
  IconButton,
  SectionTitle,
  Sheet,
  Button,
  common,
} from "../ui/components";
import { color } from "../ui/theme";

const flashcards = [
  {
    tag: "Weekly pulse · −12%",
    title: "You're pacing ₹145.99 under last week's spend.",
    body: "Mon–Wed averaged ₹108.00/day vs ₹134.50 last week.",
  },
  {
    tag: "Evening habit · 38%",
    title: "Post-8 PM orders make up 38% of daily spend.",
    body: "Try an evening limit before placing your next order.",
  },
  {
    tag: "Friday alert · ₹4,235",
    title: "Peer splits peak every Friday evening.",
    body: "Review your share to keep personal spending accurate.",
  },
];
export default function AIdviceScreen() {
  const [index, setIndex] = useState(0);
  const [applied, setApplied] = useState([]);
  const [pending, setPending] = useState(null);
  const card = flashcards[index];
  const move = (direction) =>
    setIndex(
      (value) => (value + direction + flashcards.length) % flashcards.length,
    );
  return (
    <Page style={{ gap: 20 }}>
      <View style={common.between}>
        <View style={common.row}>
          <View style={s.mark}>
            <Icon name="sparkles" size={20} color="#FFF" />
          </View>
          <View>
            <Type variant="small" style={{ color: color.muted }}>
              AI Spend Coach
            </Type>
            <Type variant="title">AIdvice</Type>
          </View>
        </View>
        <IconButton
          name="refresh-outline"
          label="Refresh sample insights"
          onPress={() => move(1)}
        />
      </View>
      <View style={{ paddingBottom: 10 }}>
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: color.lavender,
              borderRadius: 28,
              left: 16,
              right: 16,
              top: 12,
            },
          ]}
        />
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: color.sky,
              borderRadius: 28,
              left: 8,
              right: 8,
              top: 6,
              bottom: 4,
            },
          ]}
        />
        <View style={s.flash}>
          <View style={common.between}>
            <View style={s.tag}>
              <Type variant="mono" style={{ color: "#FFF", fontSize: 11 }}>
                {card.tag}
              </Type>
            </View>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
            >
              <Type variant="tiny" style={{ color: "#FFFFFFBB" }}>
                {index + 1}/3
              </Type>
              <IconButton
                name="chevron-back"
                label="Previous advice card"
                onPress={() => move(-1)}
                dark
                style={s.arrow}
                size={16}
              />
              <IconButton
                name="chevron-forward"
                label="Next advice card"
                onPress={() => move(1)}
                style={[s.arrow, { backgroundColor: "#FFF" }]}
                size={16}
              />
            </View>
          </View>
          <Type variant="heading" style={{ color: "#FFF" }}>
            {card.title}
          </Type>
          <Type variant="small" style={{ color: "#FFFFFFCC" }}>
            {card.body}
          </Type>
        </View>
      </View>
      <View style={common.group}>
        <SectionTitle trailing="Last 30 days">Spending habits</SectionTitle>
        {[
          [
            "Late-evening orders",
            "38% of daily spend happens after 8 PM",
            "38%",
            color.peach,
          ],
          [
            "Friday peer splits",
            "Vidhan & Vinit lead weekly transfers",
            "₹4,235",
            color.lavender,
          ],
          [
            "Steady weekday cap",
            "4-day streak under ₹150/day",
            "4d",
            color.mint,
          ],
        ].map(([title, body, value, backgroundColor]) => (
          <View
            key={title}
            style={[common.card, common.between, { backgroundColor }]}
          >
            <View style={{ flex: 1, gap: 3 }}>
              <Type variant="title">{title}</Type>
              <Type variant="small">{body}</Type>
            </View>
            <Type variant="subheading">{value}</Type>
          </View>
        ))}
      </View>
      <View style={common.group}>
        <Type variant="heading">Next best moves</Type>
        {[
          ["Set ₹150 daily limit", "Saves ~₹920/month"],
          ["Auto-save ₹500 Fridays", "Completes Emergency goal"],
        ].map(([title, subtitle]) => (
          <View key={title} style={[common.card, common.between]}>
            <View style={{ flex: 1, gap: 3 }}>
              <Type variant="title">{title}</Type>
              <Type variant="small" style={{ color: color.muted }}>
                {subtitle}
              </Type>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                applied.includes(title)
                  ? setApplied((current) =>
                      current.filter((item) => item !== title),
                    )
                  : setPending(title)
              }
              style={[
                s.apply,
                {
                  backgroundColor: applied.includes(title)
                    ? color.mint
                    : "#000",
                },
              ]}
            >
              <Type
                variant="tiny"
                style={{ color: applied.includes(title) ? color.ink : "#FFF" }}
              >
                {applied.includes(title) ? "Applied" : "Apply"}
              </Type>
            </Pressable>
          </View>
        ))}
      </View>
      <Type variant="tiny" style={{ color: color.muted }}>
        Sample insights · No AI service is connected. Estimates illustrate the
        design and are not personalized advice.
      </Type>
      <Sheet
        title="Preview this action"
        visible={pending !== null}
        onClose={() => setPending(null)}
      >
        <Type variant="title">{pending}</Type>
        <Type>
          This marks the sample suggestion as applied in this preview only. It
          does not move money, create a real limit, or enable automatic saving.
        </Type>
        <Button
          onPress={() => {
            setApplied((current) => [...current, pending]);
            setPending(null);
          }}
        >
          Apply in preview
        </Button>
      </Sheet>
    </Page>
  );
}
const s = StyleSheet.create({
  mark: {
    width: 40,
    height: 40,
    backgroundColor: "#000",
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  flash: {
    borderRadius: 28,
    backgroundColor: "#000",
    padding: 20,
    gap: 14,
    minHeight: 205,
  },
  tag: {
    backgroundColor: "#FFFFFF22",
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  arrow: { width: 28, height: 28, backgroundColor: "#FFFFFF22" },
  apply: {
    minHeight: 40,
    minWidth: 62,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
});
