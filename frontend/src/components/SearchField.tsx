"use client";

import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import { tokens } from "@/lib/theme";

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
}

/** Product name search: plain input with a clear button; Esc also clears. */
export function SearchField({ value, onChange }: SearchFieldProps) {
  return (
    <Box
      component="search"
      sx={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        width: "100%",
        maxWidth: 420,
        mb: 2.5,
      }}
    >
      <SearchIcon
        aria-hidden="true"
        sx={{ position: "absolute", left: 10, fontSize: 20, color: tokens.color.muted }}
      />
      <Box
        component="input"
        type="search"
        value={value}
        onChange={(event: React.ChangeEvent<HTMLInputElement>) => onChange(event.target.value)}
        onKeyDown={(event: React.KeyboardEvent<HTMLInputElement>) => {
          if (event.key === "Escape" && value) {
            event.preventDefault();
            onChange("");
          }
        }}
        aria-label="Buscar produto pelo nome"
        placeholder="Buscar produto, como arroz ou café"
        maxLength={100}
        autoComplete="off"
        spellCheck={false}
        sx={{
          width: "100%",
          height: 40,
          boxSizing: "border-box",
          pl: "38px",
          pr: value ? "40px" : "12px",
          font: "inherit",
          fontSize: 15,
          color: tokens.color.ink,
          bgcolor: tokens.color.paper,
          border: `1px solid ${tokens.color.line}`,
          borderRadius: tokens.radius.control,
          transition: tokens.transition,
          "&::placeholder": { color: tokens.color.muted, opacity: 1 },
          "&:hover": { borderColor: tokens.color.shelfEdge },
          "&:focus": { borderColor: tokens.color.ink },
          // The browser's own clear button would duplicate ours.
          "&::-webkit-search-cancel-button": { display: "none" },
        }}
      />
      {value && (
        <IconButton
          onClick={() => onChange("")}
          aria-label="Limpar busca"
          size="small"
          sx={{ position: "absolute", right: 4 }}
        >
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      )}
    </Box>
  );
}
