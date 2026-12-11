"use client";

import { useRef } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { tokens } from "@/lib/theme";
import { ProductImage } from "./ProductImage";

export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

/** Checks a chosen photo before upload; returns the problem, or null if it is fine. */
export function checkImageFile(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return "Escolha uma foto JPG, PNG ou WebP.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "A foto deve ter no máximo 2 MB.";
  }
  return null;
}

interface ImagePickerProps {
  id: string;
  /** What is shown: the chosen file's preview (blob:) or the current photo path. */
  previewPath: string | null;
  productName: string;
  onPick: (file: File) => void;
  error?: string;
}

/** Photo preview in the card's 4:3 frame, with a button to choose a file. */
export function ImagePicker({ id, previewPath, productName, onPick, error }: ImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const messageId = `${id}-message`;

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
      <ProductImage
        path={previewPath}
        alt={previewPath ? `Foto de ${productName || "produto novo"}` : ""}
        width={160}
        height={120}
        iconSize={32}
        sx={{
          flexShrink: 0,
          width: 128,
          height: 96,
          border: `1px solid ${error ? tokens.color.danger : tokens.color.line}`,
        }}
      />
      <Box sx={{ minWidth: 0 }}>
        <Box component="span" sx={{ display: "block", mb: 0.75, fontSize: 13, fontWeight: 600 }}>
          Foto
        </Box>
        <Button
          variant="outlined"
          onClick={() => inputRef.current?.click()}
          aria-describedby={messageId}
          sx={{ height: 32, px: 1.5, fontSize: 14 }}
        >
          {previewPath ? "Trocar foto" : "Escolher foto"}
        </Button>
        <Box
          component="input"
          ref={inputRef}
          id={id}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(",")}
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
            const file = event.target.files?.[0];
            // Clear it so choosing the same file again still fires onChange.
            event.target.value = "";
            if (file) {
              onPick(file);
            }
          }}
          sx={{ display: "none" }}
        />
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
          {error ?? "JPG, PNG ou WebP, até 2 MB."}
        </Box>
      </Box>
    </Box>
  );
}
