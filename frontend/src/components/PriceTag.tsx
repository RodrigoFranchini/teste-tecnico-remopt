import Box from "@mui/material/Box";
import { formatCents, splitCents } from "@/lib/money";
import { displayText, tokens, visuallyHidden } from "@/lib/theme";

export type PriceTagSize = "md" | "lg";

/** Outer height of each tag size; the "EM FALTA" tag reuses it. */
export const PRICE_TAG_HEIGHT: Record<PriceTagSize, number> = { md: 33, lg: 39 };

const SIZES: Record<PriceTagSize, { reais: number; cents: number; currency: number }> = {
  md: { reais: 26, cents: 13, currency: 10 },
  lg: { reais: 32, cents: 16, currency: 11 },
};

interface PriceTagProps {
  cents: number;
  size?: PriceTagSize;
}

/**
 * Supermarket shelf price tag: yellow block, small "R$", large reais and
 * raised, underlined cents. The visual is split, so screen readers get the
 * full value as plain text instead.
 */
export function PriceTag({ cents, size = "md" }: PriceTagProps) {
  const parts = splitCents(cents);
  const s = SIZES[size];

  return (
    <Box
      component="span"
      sx={{
        ...displayText,
        position: "relative",
        display: "inline-flex",
        alignItems: "flex-start",
        boxSizing: "border-box",
        height: PRICE_TAG_HEIGHT[size],
        pt: "3px",
        px: "8px",
        pb: "4px",
        bgcolor: tokens.color.tag,
        color: tokens.color.ink,
        borderRadius: tokens.radius.tag,
        lineHeight: 1,
        whiteSpace: "nowrap",
      }}
    >
      <Box component="span" sx={visuallyHidden}>
        {formatCents(cents)}
      </Box>
      <Box component="span" aria-hidden="true" sx={{ display: "contents" }}>
        <Box
          component="span"
          sx={{ fontSize: s.currency, fontWeight: 700, mt: "2px", mr: "3px" }}
        >
          R$
        </Box>
        <Box component="span" sx={{ fontSize: s.reais, letterSpacing: "-0.01em" }}>
          {parts.sign}
          {parts.reais}
        </Box>
        <Box
          component="span"
          sx={{
            fontSize: s.cents,
            ml: "2px",
            pb: "1px",
            borderBottom: `2px solid ${tokens.color.ink}`,
          }}
        >
          {parts.cents}
        </Box>
      </Box>
    </Box>
  );
}
