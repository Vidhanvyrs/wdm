import { StyleSheet, View } from "react-native";
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
  G,
  Rect,
  ClipPath,
  Path,
} from "react-native-svg";

// EDIT THIS NUMBER, then save to preview with Fast Refresh.
// 0 = square, 30 = gently rounded, 45 = rounded, 60 = deeply rounded.
// Supported range: 0–64 SVG units. All corners update together.
const cornerRadius = 45;

// Set to false to remove the ticket border.
const showTicketBorder = true;

function mintOutline(radius) {
  const r = Math.max(0, Math.min(64, radius));
  // With an 8-unit overlap, tiny corners merge into a straight edge.
  if (r <= 4) return "M0 0 H350 V220 H0 Z";
  const joinY = r - Math.sqrt(r * r - (r - 4) ** 2);
  const arc = (x, y) => `A${r} ${r} 0 0 1 ${x} ${y}`;
  // Trace the union once; overlapping clip shapes produce holes on Android.
  return [
    `M${-60 + r} 0 H${68 - r}`,
    arc(64, joinY),
    arc(60 + r, 0),
    `H${300 - r}`,
    arc(296, joinY),
    arc(292 + r, 0),
    `H${420 - r}`,
    arc(420, r),
    `V${220 - r}`,
    arc(420 - r, 220),
    `H${292 + r}`,
    arc(296, 220 - joinY),
    arc(300 - r, 220),
    `H${60 + r}`,
    arc(64, 220 - joinY),
    arc(68 - r, 220),
    `H${-60 + r}`,
    arc(-60, 220 - r),
    `V${r}`,
    arc(-60 + r, 0),
    "Z",
  ].join(" ");
}

const outline = mintOutline(cornerRadius);

export default function MintCard({ children }) {
  return (
    <View style={s.card}>
      <Svg
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
        width="100%"
        height="100%"
        viewBox="0 0 350 220"
        preserveAspectRatio="none"
      >
        <Defs>
          <ClipPath id="mint-panels">
            {/* One continuous outline avoids overlap holes in native clipping. */}
            <Path d={outline} />
          </ClipPath>
          <LinearGradient
            id="mint"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2="350"
            y2="220"
          >
            <Stop offset="0" stopColor="#82EFA9" />
            <Stop offset="0.48" stopColor="#4BE18E" />
            <Stop offset="1" stopColor="#23BF8A" />
          </LinearGradient>
          <RadialGradient
            id="glow"
            gradientUnits="userSpaceOnUse"
            cx="110"
            cy="178"
            r="165"
          >
            <Stop offset="0" stopColor="#9CF5DF" stopOpacity="0.85" />
            <Stop offset="1" stopColor="#9CF5DF" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <G clipPath="url(#mint-panels)">
          <Rect width="350" height="220" fill="url(#mint)" />
          <Rect width="350" height="220" fill="url(#glow)" />
        </G>
        {showTicketBorder && (
          <G
            fill="none"
            stroke="#1C1B1B"
            strokeWidth={1.2}
            strokeDasharray="4 3"
          >
            <Path d={outline} />
          </G>
        )}
      </Svg>
      <View style={s.content}>{children}</View>
    </View>
  );
}
const s = StyleSheet.create({
  content: { flex: 1, minWidth: 0, paddingHorizontal: 20 },
  card: {
    marginHorizontal: -23,
    aspectRatio: 350 / 180,
    minHeight: 200,
    overflow: "hidden",
  },
});
