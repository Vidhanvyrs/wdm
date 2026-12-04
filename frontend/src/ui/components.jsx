import {
  Pressable,
  Text,
  View,
  ScrollView,
  StyleSheet,
  Modal,
  Platform,
  TextInput,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { color, font } from "./theme";

export function Type({ children, variant = "body", style, ...props }) {
  return (
    <Text {...props} style={[s.text, variants[variant], style]}>
      {children}
    </Text>
  );
}
export function Icon({ name, size = 22, color: tint = color.ink }) {
  return <Ionicons name={name} size={size} color={tint} />;
}
export function IconButton({
  name,
  onPress,
  label,
  dark = false,
  style,
  size = 20,
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        s.iconButton,
        dark && s.dark,
        style,
        pressed && s.pressed,
      ]}
    >
      <Icon name={name} size={size} color={dark ? color.white : color.ink} />
    </Pressable>
  );
}
export function Button({
  children,
  onPress,
  icon,
  secondary = false,
  disabled = false,
  style,
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        secondary && s.secondary,
        disabled && { opacity: 0.4 },
        style,
        pressed && s.pressed,
      ]}
    >
      <Type
        variant="label"
        style={{ color: secondary ? color.ink : color.white }}
      >
        {children}
      </Type>
      {icon && (
        <Icon
          name={icon}
          size={18}
          color={secondary ? color.ink : color.white}
        />
      )}
    </Pressable>
  );
}
export function Page({
  children,
  style,
  footer,
  backgroundColor = color.white,
}) {
  return (
    <View style={[s.fill, { backgroundColor }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.page, style]}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
      {footer}
    </View>
  );
}
export function SectionTitle({ children, trailing }) {
  return (
    <View style={s.between}>
      <Type variant="heading">{children}</Type>
      {trailing && (
        <Type variant="small" style={{ color: color.muted }}>
          {trailing}
        </Type>
      )}
    </View>
  );
}
export function Header({ title, onBack, action }) {
  return (
    <View style={s.between}>
      {onBack ? (
        <IconButton
          name="chevron-back"
          label="Back to home"
          onPress={onBack}
          style={s.transparent}
        />
      ) : (
        <View style={{ width: 40 }} />
      )}
      <Type variant="label">{title}</Type>
      {action || <View style={{ width: 40 }} />}
    </View>
  );
}
export function Sheet({ title, children, visible, onClose }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={s.backdrop}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss dialog"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
        <View accessibilityViewIsModal style={s.sheet}>
          <View style={s.between}>
            <Type variant="heading">{title}</Type>
            <IconButton name="close" label="Close dialog" onPress={onClose} />
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ gap: 16, paddingBottom: 8 }}
          >
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
export function Field({ label, value, onChangeText, ...props }) {
  return (
    <View style={{ gap: 7 }}>
      <Type variant="small">{label}</Type>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        style={s.input}
        placeholderTextColor={color.muted}
        {...props}
      />
    </View>
  );
}
export const common = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  between: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  group: { gap: 12 },
  card: { padding: 16, borderRadius: 22, backgroundColor: color.soft, gap: 8 },
});
const variants = StyleSheet.create({
  body: { fontSize: 14, lineHeight: 20 },
  small: { fontSize: 12, lineHeight: 17 },
  tiny: { fontSize: 11, lineHeight: 15 },
  label: { fontFamily: font.bold, fontSize: 14, lineHeight: 20 },
  title: { fontFamily: font.bold, fontSize: 16, lineHeight: 23 },
  heading: {
    fontFamily: font.heading,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.3,
  },
  subheading: { fontFamily: font.heading, fontSize: 18, lineHeight: 24 },
  amount: {
    fontFamily: font.display,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.75,
    fontVariant: ["tabular-nums"],
  },
  mono: { fontFamily: font.mono, fontSize: 12, lineHeight: 17 },
});
const s = StyleSheet.create({
  text: { color: color.ink, fontFamily: font.body },
  fill: { flex: 1, backgroundColor: color.white },
  page: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24, gap: 20 },
  between: common.between,
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: color.soft,
  },
  dark: { backgroundColor: "#000" },
  transparent: { backgroundColor: "transparent" },
  button: {
    minHeight: 50,
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: "#000",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
  },
  secondary: { backgroundColor: color.soft },
  pressed: { opacity: 0.7, transform: [{ scale: 0.98 }] },
  backdrop: {
    flex: 1,
    backgroundColor: "#00000055",
    alignItems: "center",
    justifyContent: Platform.OS === "web" ? "center" : "flex-end",
    padding: 16,
  },
  sheet: {
    width: "100%",
    maxWidth: 410,
    maxHeight: "85%",
    borderRadius: 28,
    backgroundColor: color.white,
    padding: 20,
    gap: 20,
  },
  input: {
    minHeight: 50,
    borderRadius: 14,
    backgroundColor: color.soft,
    color: color.ink,
    paddingHorizontal: 14,
    fontFamily: font.body,
    fontSize: 14,
  },
});
