/*
 * FONTS: the one place to change the site's typefaces.
 *
 * To switch fonts, import a different one from next/font/google (any Google
 * Font works, e.g. Inter, Poppins, DM_Sans, Space_Grotesk) and keep the
 * `variable` names the same. Tailwind's font-sans and font-mono read these
 * variables (see src/styles/tokens.css).
 */
import { Geist, Geist_Mono } from "next/font/google";

export const bodyFont = Geist({ variable: "--font-body", subsets: ["latin"] });
export const codeFont = Geist_Mono({ variable: "--font-code", subsets: ["latin"] });

export const fontVariables = `${bodyFont.variable} ${codeFont.variable}`;
