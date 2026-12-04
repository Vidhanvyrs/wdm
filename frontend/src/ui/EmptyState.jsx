import { Image, View, StyleSheet } from "react-native";
import { Type } from "./components";
import { color } from "./theme";

export default function EmptyState({
  title,
  description,
  variant = "history",
  children,
}) {
  const spending = variant === "spending";
  return (
    <View style={s.container}>
      <Image
        source={
          spending
            ? require("../../assets/images/nothingtosee.jpg")
            : require("../../assets/images/nothingtosee2.jpg")
        }
        accessibilityLabel={
          spending
            ? "A character hugging a stack of banknotes"
            : "A little tiger looking for records on a laptop"
        }
        resizeMode="contain"
        style={s.image}
      />
      <Type variant="title" style={s.center}>
        {title}
      </Type>
      <Type variant="small" style={[s.center, { color: color.muted }]}>
        {description}
      </Type>
      {children && <View style={s.actions}>{children}</View>}
    </View>
  );
}
const s = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 20,
    gap: 10,
    borderRadius: 24,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: color.line,
  },
  image: { width: "100%", maxWidth: 200, height: 172, borderRadius: 18 },
  center: { textAlign: "center" },
  actions: { alignSelf: "stretch", gap: 10, marginTop: 6 },
});
