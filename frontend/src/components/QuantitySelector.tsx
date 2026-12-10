"use client";

import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";

interface QuantitySelectorProps {
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  /** Used in the buttons' accessible names, e.g. the product name. */
  label: string;
}

/** Minus/plus stepper bounded to [min, max]. */
export function QuantitySelector({
  value,
  min = 1,
  max,
  onChange,
  disabled = false,
  label,
}: QuantitySelectorProps) {
  return (
    <Stack
      direction="row"
      sx={{
        alignItems: "center",
        border: 1,
        borderColor: "divider",
        borderRadius: 2,
        width: "fit-content",
      }}
    >
      <IconButton
        size="small"
        onClick={() => onChange(value - 1)}
        disabled={disabled || value <= min}
        aria-label={`Diminuir quantidade de ${label}`}
      >
        <RemoveIcon fontSize="small" />
      </IconButton>
      <Typography
        component="output"
        aria-live="polite"
        aria-label={`Quantidade de ${label}`}
        sx={{ minWidth: 32, textAlign: "center", fontWeight: 600 }}
      >
        {value}
      </Typography>
      <IconButton
        size="small"
        onClick={() => onChange(value + 1)}
        disabled={disabled || value >= max}
        aria-label={`Aumentar quantidade de ${label}`}
      >
        <AddIcon fontSize="small" />
      </IconButton>
    </Stack>
  );
}
