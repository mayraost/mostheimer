/**
 * Farb-Hilfen für `Foundations/Colors` (nur Storybook).
 *
 * Werte kommen IMMER zur Laufzeit aus den CSS-Variablen (`getComputedStyle`),
 * nie aus einer zweiten Hex-Liste — `src/app/globals.css` bleibt die einzige
 * Quelle. Moderne Browser liefern berechnete Farben je nach Herkunft als
 * `rgb()`, `color(srgb …)` oder `oklch(…)`; {@link toRgb} normalisiert über ein
 * 1×1-Canvas, das jede gültige CSS-Farbe in sRGB-Bytes übersetzt.
 */

export type Rgb = { r: number; g: number; b: number };

let canvasContext: CanvasRenderingContext2D | null | undefined;

function context2d(): CanvasRenderingContext2D | null {
  if (canvasContext !== undefined) return canvasContext;
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  canvasContext = canvas.getContext('2d', { willReadFrequently: true });
  return canvasContext;
}

/** Beliebiger CSS-Farbstring → sRGB-Bytes (null, wenn nicht auflösbar). */
export function toRgb(cssColor: string): Rgb | null {
  const ctx = context2d();
  if (!ctx || !cssColor) return null;
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = '#000';
  ctx.fillStyle = cssColor;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return { r, g, b };
}

export function toHex({ r, g, b }: Rgb): string {
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/** Relative Luminanz nach WCAG 2.x. */
export function luminance({ r, g, b }: Rgb): number {
  const channel = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export type ContrastLevel = 'AAA' | 'AA' | 'AA groß' | 'Fail';

/** Normaler Text: AAA ≥ 7, AA ≥ 4.5; „AA groß“ (≥ 3) gilt für großen Text und Nicht-Text. */
export function contrastLevel(ratio: number): ContrastLevel {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA groß';
  return 'Fail';
}
