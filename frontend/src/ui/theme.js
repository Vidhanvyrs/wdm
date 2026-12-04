export const color = {
  ink: "#1C1B1B",
  muted: "#5C5F60",
  white: "#FFFFFF",
  soft: "#F1F1F3",
  line: "#E9E9EB",
  mint: "#A5F3D7",
  peach: "#FCD0C1",
  lavender: "#C8BAFC",
  sky: "#99DFF9",
  green: "#006C47",
  error: "#BA1A1A",
};
export const font = {
  body: "Jakarta",
  medium: "JakartaMedium",
  bold: "JakartaSemiBold",
  display: "Instrument",
  heading: "InstrumentSemiBold",
  mono: "RedHatMono",
};
export const money = (value) =>
  new globalThis.Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(value);
