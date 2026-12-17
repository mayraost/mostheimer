import {
  Atkinson_Hyperlegible_Mono,
  Atkinson_Hyperlegible_Next,
  Schibsted_Grotesk,
} from 'next/font/google';

/**
 * Font setup shared by every rendered document: the [locale] layout and the
 * route-group 404 (src/app/(frontend)/not-found.tsx).
 *
 * Display: Schibsted Grotesk (`display: 'optional'`, see below). Body text:
 * Atkinson Hyperlegible Next.
 * Data/metadata: Atkinson Hyperlegible Mono. All three are variable fonts
 * (no weight list), self-hosted by next/font at build time.
 *
 * Both shells use the SAME font instances, so each document references the
 * same files and next/font de-duplicates them.
 */
// `optional`: the display face is used only if it is ready within the block
// period; otherwise this page load keeps the metric-adjusted fallback. A swap
// re-wraps the hero h1 (measured non-caret CLS 0.011 /de 1280, 0.044 /en 375).
const schibstedGrotesk = Schibsted_Grotesk({
  variable: '--font-schibsted',
  subsets: ['latin'],
  display: 'optional',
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
