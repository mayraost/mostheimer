import type { Media } from '@/payload-types';
import { mediaSrc } from '@/lib/mediaSrc';

/**
 * Media variants of the projects showcase (design doc § 4), all 16:9-ish
 * crops declared in `payload.config.ts` `media.variants`.
 *
 * - `tile`     → grid tile (1 column)
 * - `tileWide` → featured tile (2 columns)
 * - `hero`     → detail page hero
 */
export type ProjectImageSlot = 'tile' | 'tileWide' | 'hero';

const VARIANT_NAME: Record<ProjectImageSlot, 'tile' | 'tileWide' | 'hero'> = {
  tile: 'tile',
  tileWide: 'tileWide',
  hero: 'hero',
};

/**
 * A renderable image: same-origin PATH plus the intrinsic size `next/image`
 * needs. Always a path (never the absolute Payload URL) — see `mediaSrc`.
 */
export type ProjectImage = {
  url: string;
  width: number;
  height: number;
  alt: string;
  /**
   * CSS `object-position` from the media focal point (`focalX`/`focalY`,
   * percent). The teaser crops the image into its plate, so the focal point
   * decides which part stays visible. Default: centre.
   */
  position: string;
};

/** Focal percentage → clamped CSS percentage; non-numbers fall back to 50 %. */
function focal(value: number | null | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 50;
  return Math.min(100, Math.max(0, Math.round(value)));
}

/** Fallback box when neither the variant nor the original reports a size. */
const FALLBACK_SIZE = { width: 1280, height: 720 } as const;

/**
 * Picks the showcase image of one slot.
 *
 * Pure and dependency-free so the public route AND the live preview can share
 * it (the preview merges raw form values, the route gets populated documents).
 *
 * Fallback chain: variant URL → original `url`. Uploads that predate the
 * variants (and every media document created before § 4) only carry the
 * original, and an empty tile is worse than a slightly oversized one.
 * The URL is reduced to a same-origin path (`mediaSrc`): Payload reports
 * absolute URLs, which `next/image` treats as remote and rejects.
 * Explicit width/height are passed to `next/image` (never `fill`) so the tile
 * reserves its box and cannot shift the layout.
 */
export function pickProjectImage(
  media: Media | number | string | null | undefined,
  slot: ProjectImageSlot,
): ProjectImage | null {
  if (!media || typeof media !== 'object') return null;
  const variant = media.variants?.[VARIANT_NAME[slot]];
  const url = mediaSrc(variant?.url ?? media.url);
  if (!url) return null;
  return {
    url,
    width: variant?.width ?? media.width ?? FALLBACK_SIZE.width,
    height: variant?.height ?? media.height ?? FALLBACK_SIZE.height,
    alt: media.alt ?? '',
    position: `${focal(media.focalX)}% ${focal(media.focalY)}%`,
  };
}
