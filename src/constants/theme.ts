export const COLORS = {
  primary: "#141414", // Deep black/gray for premium feel
  secondary: "#fca311", // Gold/Amber accent
  background: "#ffffff",
  surface: "#f5f5f5",
  text: "#000000",
  textSecondary: "#888888",
  border: "#e0e0e0",
  error: "#ef4444",
  success: "#10b981",
  overlay: "rgba(0,0,0,0.5)",
  white: "#ffffff",
};

export const SPACING = {
  xs: 4,
  s: 8,
  m: 16,
  l: 24,
  xl: 32,
  xxl: 40,
};

export const ALIGN = {
  row: {
    flexDirection: "row" as "row",
    alignItems: "center" as "center",
  },
  rowBetween: {
    flexDirection: "row" as "row",
    alignItems: "center" as "center",
    justifyContent: "space-between" as "space-between",
  },
  center: {
    justifyContent: "center" as "center",
    alignItems: "center" as "center",
  },
};

export const SHADOWS = {
  small: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 2,
  },
  medium: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 5,
  },
};
