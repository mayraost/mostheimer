/**
 * Motion-Guardrail: die EINZIGE Entscheidung, ob Animationen laufen dürfen.
 *
 * Liest, was `MOTION_BOOTSTRAP` (DocumentShell) und der `SettingsProvider` auf
 * `<html>`/`<body>` geschrieben haben. Ohne `html.motion-assets` bleibt jeder
 * Startzustand inert (sichtbar) — das ist der sichere Default.
 * Client-sicher, keine Imports.
 */

function reducedMotion(): boolean {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Animationen erlaubt? */
export function motionEnabled(): boolean {
  if (typeof document === 'undefined') return false;
  const root = document.documentElement;
  // `no-animations` steht auf <html> (und gespiegelt auf <body>).
  if (root.classList.contains('no-animations')) return false;
  if (document.body.classList.contains('no-animations')) return false;
  if (!root.classList.contains('motion-assets')) return false;
  return !reducedMotion();
}
