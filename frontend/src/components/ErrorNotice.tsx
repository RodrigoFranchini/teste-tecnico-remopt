import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type { SxProps, Theme } from "@mui/material/styles";
import { tokens } from "@/lib/theme";

interface ErrorNoticeProps {
  children: ReactNode;
  /** Optional control shown at the end (e.g. a close button). */
  action?: ReactNode;
  sx?: SxProps<Theme>;
}

/** Flat error surface: pale red background, dark red text, 1px red border. */
export function ErrorNotice({ children, action, sx }: ErrorNoticeProps) {
  return (
    <Box
      role="alert"
      sx={[
        {
          display: "flex",
          alignItems: "flex-start",
          gap: 1,
          p: "10px 12px",
          bgcolor: tokens.color.errorBg,
          color: tokens.color.errorText,
          border: `1px solid ${tokens.color.danger}`,
          borderRadius: tokens.radius.control,
          fontSize: 14,
          lineHeight: 1.4,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>{children}</Box>
      {action}
    </Box>
  );
}

interface LoadErrorProps {
  message: string;
  onRetry: () => void;
}

/** Error state of a page that failed to load: message plus a retry button. */
export function LoadError({ message, onRetry }: LoadErrorProps) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 1.5 }}>
      <ErrorNotice sx={{ alignSelf: "stretch" }}>{message}</ErrorNotice>
      <Button onClick={onRetry} sx={{ height: 36, px: 2 }}>
        Tentar de novo
      </Button>
    </Box>
  );
}
