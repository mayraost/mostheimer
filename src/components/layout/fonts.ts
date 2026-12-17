import {
  Atkinson_Hyperlegible_Mono,
  Atkinson_Hyperlegible_Next,
  Schibsted_Grotesk,
} from 'next/font/google';

/**
 * Font setup shared by every rendered document: the [locale] layout and the
 * route-group 404 (src/app/(frontend)/not-found.tsx).
 *
 * Display: Schibsted Grotesk. Body text: Atkinson Hyperlegible Next.
 * Data/metadata: Atkinson Hyperlegible Mono. All three are variable fonts
 * (no weight list), self-hosted by next/font at build time.
 *
 * Both shells use the SAME font instances, so each document references the
 * same files and next/font de-duplicates them.
 */
const schibstedGrotesk = Schibsted_Grotesk({
  variable: '--font-schibsted',
  subsets: ['latin'],
  display: 'swap',
});

const atkinsonNext = Atkinson_Hyperlegible_Next({
  variable: '--font-atkinson',
  subsets: ['latin'],
  display: 'swap',
});

const atkinsonMono = Atkinson_Hyperlegible_Mono({
  variable: '--font-atkinson-mono',
  subsets: ['latin'],
  display: 'swap',
});

/** <body> classes: font variables, font-family token, smoothing. */
export const BODY_FONT_CLASS = `${schibstedGrotesk.variable} ${atkinsonNext.variable} ${atkinsonMono.variable} font-body antialiased`;
