import { StyleSheet, View } from "react-native";
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
  Path,
} from "react-native-svg";

const shape =
  "M 0 26 Q 0 0 26 0 L 58 0 Q 74 0 78 14 Q 82 0 98 0 L 252 0 Q 268 0 272 14 Q 276 0 292 0 L 324 0 Q 350 0 350 26 L 350 150 Q 350 176 324 176 L 292 176 Q 276 176 272 162 Q 268 176 252 176 L 98 176 Q 82 176 78 162 Q 74 176 58 176 L 26 176 Q 0 176 0 150 Z";
export default function MintCard({ children }) {
  return (
    <View style={{ minHeight: 176, justifyContent: "center", padding: 20 }}>
      <Svg
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
        width="100%"
        height="100%"
        viewBox="0 0 350 176"
        preserveAspectRatio="none"
      >
        <Defs>
          <LinearGradient id="mint" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#B4F8D5" />
            <Stop offset="0.5" stopColor="#69EEB4" />
            <Stop offset="1" stopColor="#3BD896" />
          </LinearGradient>
          <RadialGradient id="glow" cx="35%" cy="75%" r="55%">
            <Stop offset="0" stopColor="#8DF4DF" stopOpacity="0.7" />
            <Stop offset="1" stopColor="#3BD896" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Path d={shape} fill="url(#mint)" />
        <Path d={shape} fill="url(#glow)" />
      </Svg>
      {children}
    </View>
  );
}
