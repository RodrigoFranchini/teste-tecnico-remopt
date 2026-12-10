"use client";

import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { tokens } from "@/lib/theme";

interface QuantitySelectorProps {
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  /** Used in the buttons' accessible names, e.g. the product name. */
  label: string;
  /** Outer height in px: 36 on product cards, 30 in the cart. */
  height?: number;
  /**
   * When given, "−" at the minimum stays enabled and calls this instead
   * (in the cart, going below 1 removes the item).
   */
  onRemove?: () => void;
}

/** Compact minus/value/plus stepper bounded to [min, max]. */
export function QuantitySelector({
  value,
  min = 1,
  max,
  onChange,
  disabled = false,
  label,
  height = 36,
  onRemove,
}: QuantitySelectorProps) {
  const removesOnDecrease = onRemove !== undefined && value <= min;
  const stepButton = {
    width: 28,
    height: height - 2,
    fontSize: 18,
    fontWeight: 600,
    color: tokens.color.ink,
    borderRadius: tokens.radius.control,
    transition: tokens.transition,
    "&:hover": { bgcolor: tokens.color.photo },
    "&.Mui-disabled": { color: tokens.color.disabled },
  } as const;

  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        flexShrink: 0,
        boxSizing: "border-box",
        height,
        border: `1px solid ${tokens.color.line}`,
        borderRadius: tokens.radius.control,
        bgcolor: tokens.color.paper,
      }}
    >
      <ButtonBase
        onClick={() => (removesOnDecrease ? onRemove() : onChange(value - 1))}
        disabled={disabled || (value <= min && !removesOnDecrease)}
        aria-label={
          removesOnDecrease ? `Remover ${label} do carrinho` : `Diminuir quantidade de ${label}`
        }
        sx={stepButton}
      >
        <span aria-hidden="true">−</span>
      </ButtonBase>
      <Box
        component="output"
        aria-live="polite"
        aria-label={`Quantidade de ${label}`}
        sx={{
          minWidth: 20,
          textAlign: "center",
          fontWeight: 600,
          fontSize: 14,
          fontVariantNumeric: "tabular-nums",
          color: disabled ? tokens.color.disabled : tokens.color.ink,
        }}
      >
        {value}
      </Box>
      <ButtonBase
        onClick={() => onChange(value + 1)}
        disabled={disabled || value >= max}
        aria-label={`Aumentar quantidade de ${label}`}
        sx={stepButton}
      >
        <span aria-hidden="true">+</span>
      </ButtonBase>
    </Box>
  );
}
