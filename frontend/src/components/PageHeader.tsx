import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import { displayText, tokens } from "@/lib/theme";

interface PageHeaderProps {
  title: string;
  /** Id of the heading, for `aria-labelledby`. */
  id?: string;
  /** Short muted line shown to the right of the title, e.g. counts. */
  meta?: string;
  /** Control shown at the end of the row, e.g. a "new item" button. */
  action?: ReactNode;
}

export function PageHeader({ title, id, meta, action }: PageHeaderProps) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "baseline",
        justifyContent: "space-between",
        flexWrap: "wrap",
        columnGap: 2,
        rowGap: 0.5,
        mb: 2.5,
      }}
    >
      <Box
        component="h1"
        id={id}
        sx={{ ...displayText, m: 0, fontSize: 32, lineHeight: 1, color: tokens.color.ink }}
      >
        {title}
      </Box>
      {meta && (
        <Box
          component="p"
          sx={{ m: 0, fontSize: 13, color: tokens.color.muted, fontVariantNumeric: "tabular-nums" }}
        >
          {meta}
        </Box>
      )}
      {action && <Box sx={{ ml: "auto", alignSelf: "center" }}>{action}</Box>}
    </Box>
  );
}
