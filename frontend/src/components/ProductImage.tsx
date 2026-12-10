"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import type { SxProps, Theme } from "@mui/material/styles";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import { resolveImageUrl } from "@/lib/api";
import { tokens } from "@/lib/theme";

interface ProductImageProps {
  /** Path from the API (`Product.imageUrl`), or null/undefined. */
  path: string | null | undefined;
  alt: string;
  /** Intrinsic size hints for the browser (the box is sized by `sx`). */
  width: number;
  height: number;
  /** Size of the placeholder icon. */
  iconSize?: number;
  sx?: SxProps<Theme>;
}

/**
 * Product photo with a flat placeholder (photo background + neutral icon)
 * when there is no image or it fails to load.
 */
export function ProductImage({
  path,
  alt,
  width,
  height,
  iconSize = 28,
  sx,
}: ProductImageProps) {
  const src = resolveImageUrl(path);
  // Remember which URL failed, so a new URL gets a fresh attempt.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = src !== null && failedSrc !== src;

  return (
    <Box
      sx={[
        {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          bgcolor: tokens.color.photo,
          borderRadius: tokens.radius.control,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {showImage ? (
        // A plain <img>: photos come from the API host, not from Next's optimizer.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading="lazy"
          onError={() => setFailedSrc(src)}
          style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        <ImageOutlinedIcon
          aria-hidden="true"
          sx={{ fontSize: iconSize, color: tokens.color.shelfEdge }}
        />
      )}
    </Box>
  );
}
