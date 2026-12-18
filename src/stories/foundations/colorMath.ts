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

/**
 * Die Teile eines 2D-Canvas-Contexts, die {@link parseColorWith} braucht —
 * schmal gehalten, damit Tests einen Fake injizieren können (Node hat kein Canvas).
 */
export type ColorProbeContext = {
  fillStyle: string | CanvasGradient | CanvasPattern;
  clearRect(x: number, y: number, w: number, h: number): void;
  fillRect(x: number, y: number, w: number, h: number): void;
  getImageData(x: number, y: number, w: number, h: number): { data: ArrayLike<number> };
};

/**
 * CSS-Farbstring → sRGB-Bytes, oder `null`, wenn er nicht aufgelöst werden kann.
 *
 * - **Ungültig:** Canvas ignoriert eine ungültige Zuweisung an `fillStyle`
 *   still. Deshalb Zwei-Sentinel-Probe: nach `#fff` und nach `#000` jeweils
 *   den String zuweisen — bleibt `fillStyle` in beiden Fällen beim Sentinel
 *   stehen, ist der String keine Farbe (eine echte Farbe ergibt beide Male
 *   denselben Wert).
 * - **Nicht deckend (Alpha < 255):** `null`, NICHT gegen paper komponiert.
 *   Alle neun Tokens sind deckend; ein transparenter Wert heißt fast immer
 *   „Token umbenannt / Utility fehlt“ (vollständig transparentes Schwarz). Ein komponierter Wert
 *   würde genau diesen Fehler als plausible Farbe tarnen.
 */
export function parseColorWith(ctx: ColorProbeContext, cssColor: string): Rgb | null {
  if (!cssColor) return null;
  ctx.fillStyle = '#ffffff';
  ctx.fillStyle = cssColor;
  const afterWhite = String(ctx.fillStyle);
  ctx.fillStyle = '#000000';
  ctx.fillStyle = cssColor;
  const afterBlack = String(ctx.fillStyle);
  if (afterWhite !== afterBlack) return null;

  ctx.clearRect(0, 0, 1, 1);
  ctx.fillRect(0, 0, 1, 1);
  const data = ctx.getImageData(0, 0, 1, 1).data;
  if (data[3] !== 255) return null;
  return { r: data[0], g: data[1], b: data[2] };
}

let canvasContext: CanvasRenderingContext2D | null | undefined;

function context2d(): CanvasRenderingContext2D | null {
  if (canvasContext !== undefined) return canvasContext;
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  canvasContext = canvas.getContext('2d', { willReadFrequently: true });
  return canvasContext;
}

/** Beliebiger CSS-Farbstring → sRGB-Bytes (`null`: ungültig oder nicht deckend). */
export function toRgb(cssColor: string): Rgb | null {
  const ctx = context2d();
  return ctx ? parseColorWith(ctx, cssColor) : null;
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
