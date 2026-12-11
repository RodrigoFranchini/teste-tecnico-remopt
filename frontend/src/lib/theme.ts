"use client";

import { createTheme, type Shadows } from "@mui/material/styles";

/**
 * Design tokens ("Etiqueta"). Every colour, radius and type setting used by the
 * screens comes from here; components must not introduce their own values.
 */
export const tokens = {
  color: {
    paper: "#FFFFFF",
    ink: "#16181D",
    inkHover: "#2C2F36",
    muted: "#6B7079",
    line: "#D9DCD6",
    photo: "#F4F5F6",
    shelf: "#DCE0E4",
    shelfEdge: "#A7AEB6",
    /** Price tags only. */
    tag: "#FFD21F",
    /** Errors and out-of-stock only. */
    danger: "#C92A1E",
    disabled: "#9A9EA5",
    /** Border of the white "ESGOTADO" tag. */
    tagMutedBorder: "#C9CDD2",
    /** Dashed border of non-interactive action placeholders. */
    dashed: "#CDD1D6",
    errorBg: "#FCEDEC",
    errorText: "#8E1E15",
  },
  radius: {
    card: "4px",
    control: "3px",
    tag: "2px",
  },
  font: {
    family: 'var(--font-archivo), system-ui, -apple-system, "Segoe UI", Arial, sans-serif',
    /** Condensed width used by the display role (wordmark, titles, prices). */
    displayStretch: "70%",
    displayWeight: 900,
  },
  /** Hover colour transitions only; nothing else animates. */
  transition: "background-color 120ms linear, color 120ms linear, border-color 120ms linear",
} as const;

/** Display role: condensed, heavy, tabular figures. */
export const displayText = {
  fontFamily: tokens.font.family,
  fontStretch: tokens.font.displayStretch,
  fontWeight: tokens.font.displayWeight,
  fontVariantNumeric: "tabular-nums",
} as const;

/** Visually hidden but read by screen readers. */
export const visuallyHidden = {
  position: "absolute",
  // Strings on purpose: in `sx`, numbers <= 1 mean percentages.
  width: "1px",
  height: "1px",
  padding: 0,
  margin: "-1px",
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: 0,
} as const;

const focusRing = {
  outline: `2px solid ${tokens.color.ink}`,
  outlineOffset: "2px",
} as const;

const { color, radius } = tokens;

export const theme = createTheme({
  cssVariables: true,
  palette: {
    primary: { main: color.ink, dark: color.inkHover, contrastText: color.paper },
    error: { main: color.danger },
    text: { primary: color.ink, secondary: color.muted, disabled: color.disabled },
    divider: color.line,
    background: { default: color.paper, paper: color.paper },
  },
  shape: { borderRadius: 3 },
  shadows: Array(25).fill("none") as Shadows,
  transitions: {
    duration: {
      shortest: 120,
      shorter: 120,
      short: 120,
      standard: 120,
      complex: 120,
      enteringScreen: 120,
      leavingScreen: 120,
    },
  },
  typography: {
    fontFamily: tokens.font.family,
    fontWeightRegular: 400,
    fontWeightMedium: 600,
    fontWeightBold: 600,
    button: { textTransform: "none", fontWeight: 600, letterSpacing: 0 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: color.paper,
          color: color.ink,
          fontVariantNumeric: "tabular-nums",
        },
        ":focus-visible": focusRing,
        a: { color: "inherit" },
        "@media (prefers-reduced-motion: reduce)": {
          "*, *::before, *::after": {
            transition: "none !important",
            animation: "none !important",
          },
        },
      },
    },
    MuiButtonBase: {
      defaultProps: { disableRipple: true, disableTouchRipple: true },
      styleOverrides: {
        root: { "&.Mui-focusVisible, &:focus-visible": focusRing },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true, variant: "contained" },
      styleOverrides: {
        root: {
          borderRadius: radius.control,
          fontWeight: 600,
          boxShadow: "none",
          transition: tokens.transition,
          "&:hover": { boxShadow: "none" },
        },
        contained: {
          backgroundColor: color.ink,
          color: color.paper,
          "&:hover": { backgroundColor: color.inkHover },
          "&.Mui-disabled": { backgroundColor: color.photo, color: color.disabled },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: radius.control,
          color: color.ink,
          transition: tokens.transition,
          "&:hover": { backgroundColor: color.photo },
        },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { backgroundImage: "none" } },
    },
    MuiSnackbarContent: {
      styleOverrides: {
        root: {
          backgroundColor: color.ink,
          color: color.paper,
          borderRadius: radius.control,
          boxShadow: "none",
          fontWeight: 600,
        },
      },
    },
  },
});
