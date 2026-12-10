import { Archivo } from "next/font/google";

/**
 * Single type family. Variable on weight and width: body text uses the normal
 * width; the display role (wordmark, titles, prices) uses `font-stretch: 70%`.
 */
export const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
  variable: "--font-archivo",
});
