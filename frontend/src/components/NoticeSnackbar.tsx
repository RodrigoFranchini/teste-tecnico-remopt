"use client";

import IconButton from "@mui/material/IconButton";
import Snackbar from "@mui/material/Snackbar";
import CloseIcon from "@mui/icons-material/Close";
import { tokens } from "@/lib/theme";

interface NoticeSnackbarProps {
  message: string | null;
  open: boolean;
  onClose: () => void;
}

/** Dark confirmation bar at the bottom of the screen, with a close button. */
export function NoticeSnackbar({ message, open, onClose }: NoticeSnackbarProps) {
  return (
    <Snackbar
      open={open}
      autoHideDuration={8000}
      transitionDuration={0}
      onClose={(_, reason) => {
        if (reason !== "clickaway") {
          onClose();
        }
      }}
      anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      message={message}
      action={
        <IconButton
          size="small"
          onClick={onClose}
          aria-label="Fechar"
          sx={{
            color: tokens.color.paper,
            "&:hover": { bgcolor: tokens.color.inkHover },
            // The ink focus ring would vanish on the dark snackbar.
            "&.Mui-focusVisible, &:focus-visible": { outlineColor: tokens.color.paper },
          }}
        >
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      }
    />
  );
}
