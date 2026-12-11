"use client";

import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import { tokens } from "@/lib/theme";

interface FormFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Error under the field; also marks the input as invalid. */
  error?: string;
  /** Help text under the field, replaced by the error when there is one. */
  hint?: string;
  /** Fixed text inside the input, before the value (e.g. "R$"). */
  prefix?: string;
  inputMode?: "text" | "numeric" | "decimal";
  placeholder?: string;
  maxLength?: number;
  autoFocus?: boolean;
  /** Shown to the right of the input, outside it (e.g. a live preview). */
  aside?: ReactNode;
}

/** Labelled text input in the same flat style as the search field. */
export function FormField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  prefix,
  inputMode = "text",
  placeholder,
  maxLength,
  autoFocus,
  aside,
}: FormFieldProps) {
  const messageId = `${id}-message`;
  const message = error ?? hint;

  return (
    <Box>
      <Box
        component="label"
        htmlFor={id}
        sx={{ display: "block", mb: 0.75, fontSize: 13, fontWeight: 600 }}
      >
        {label}
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <Box sx={{ position: "relative", flex: 1, minWidth: 0 }}>
          {prefix && (
            <Box
              component="span"
              aria-hidden="true"
              sx={{
                position: "absolute",
                left: 12,
                top: "50%",
                transform: "translateY(-50%)",
                fontSize: 15,
                color: tokens.color.muted,
                pointerEvents: "none",
              }}
            >
              {prefix}
            </Box>
          )}
          <Box
            component="input"
            id={id}
            type="text"
            value={value}
            onChange={(event: React.ChangeEvent<HTMLInputElement>) => onChange(event.target.value)}
            inputMode={inputMode}
            placeholder={placeholder}
            maxLength={maxLength}
            autoFocus={autoFocus}
            autoComplete="off"
            aria-invalid={error ? true : undefined}
            aria-describedby={message ? messageId : undefined}
            sx={{
              width: "100%",
              height: 40,
              boxSizing: "border-box",
              pl: prefix ? "38px" : "12px",
              pr: "12px",
              font: "inherit",
              fontSize: 15,
              fontVariantNumeric: "tabular-nums",
              color: tokens.color.ink,
              bgcolor: tokens.color.paper,
              border: `1px solid ${error ? tokens.color.danger : tokens.color.line}`,
              borderRadius: tokens.radius.control,
              transition: tokens.transition,
              "&::placeholder": { color: tokens.color.muted, opacity: 1 },
              "&:hover": { borderColor: error ? tokens.color.danger : tokens.color.shelfEdge },
              "&:focus": { borderColor: error ? tokens.color.danger : tokens.color.ink },
            }}
          />
        </Box>
        {aside}
      </Box>
      {message && (
        <Box
          component="p"
          id={messageId}
          sx={{
            m: 0,
            mt: 0.75,
            fontSize: 13,
            lineHeight: 1.35,
            color: error ? tokens.color.errorText : tokens.color.muted,
          }}
        >
          {message}
        </Box>
      )}
    </Box>
  );
}
