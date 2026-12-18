import type { LayerKey } from '@/lib/layers';
import { layerPanelId } from '@/components/blocks/systemMapLogic';

/**
 * URL-Hash als externer Store für die Systemkarte (`useSyncExternalStore`).
 *
 * Der Hash ist die EINE Quelle der aktiven Schicht. Er ändert sich auf vier
 * Wegen, und jeder muss den Store benachrichtigen:
 *
 * 1. `hashchange` — Fragment-Navigation des Browsers (normaler `<a href="#…">`).
 * 2. `popstate` — Zurück/Vor, auch zwischen `pushState`-Einträgen, bei denen
 *    kein `hashchange` feuert.
 * 3. Navigation API `currententrychange` — feuert auch für `pushState`/
 *    `replaceState`. Nötig für Next-Soft-Navigation: `next/link` auf einen
 *    anderen Hash derselben Seite ruft `history.pushState`, das feuert WEDER
 *    `hashchange` noch `popstate` (gemessen: ohne diesen Listener blieb die
 *    alte Schicht stehen).
 * 4. Eigene Auswahl (Klick/Tastatur) über {@link writeLayerHash} — benachrichtigt
 *    direkt, auch ohne Navigation API.
 *
 * Server-Snapshot ist `''` (der Server kennt den Hash nicht) → SSR zeigt die
 * erste Schicht; nach der Hydration rendert React einmal mit dem echten Hash
 * nach, ohne Mismatch.
 */

type Listener = () => void;
const listeners = new Set<Listener>();

type NavigationLike = EventTarget;
function navigationApi(): NavigationLike | null {
  const candidate = (window as Window & { navigation?: NavigationLike }).navigation;
  return candidate && typeof candidate.addEventListener === 'function' ? candidate : null;
}

export function subscribeLayerHash(onChange: Listener): () => void {
  const navigation = navigationApi();
  listeners.add(onChange);
  window.addEventListener('hashchange', onChange);
  window.addEventListener('popstate', onChange);
  navigation?.addEventListener('currententrychange', onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('hashchange', onChange);
    window.removeEventListener('popstate', onChange);
    navigation?.removeEventListener('currententrychange', onChange);
  };
}

export const getLayerHash = (): string => window.location.hash;
export const getServerLayerHash = (): string => '';

/**
 * Auswahl in die URL schreiben: `replaceState` (kein History-Eintrag, kein
 * Scroll, kein `hashchange` → keine Schleife). `history.state` bleibt erhalten
 * — Next legt dort seinen Router-Zustand ab.
 */
export function writeLayerHash(key: LayerKey): void {
  const next = `#${layerPanelId(key)}`;
  if (window.location.hash !== next) {
    const { pathname, search } = window.location;
    window.history.replaceState(window.history.state, '', `${pathname}${search}${next}`);
  }
  for (const listener of listeners) listener();
}
