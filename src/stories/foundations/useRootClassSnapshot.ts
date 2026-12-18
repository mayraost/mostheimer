import { useCallback, useRef, useSyncExternalStore } from 'react';
import type { RefObject } from 'react';

/**
 * Liest einen Messwert aus dem DOM einer Foundations-Story und hält ihn aktuell,
 * wenn die Toolbar `<html class>` umschaltet (Theme, `large-font`, Motion).
 *
 * `useSyncExternalStore` statt `useEffect` + `setState`: beim ersten Render ist
 * der Ref leer (Snapshot `''`), React prüft den Snapshot nach dem Commit erneut
 * und rendert mit dem gemessenen Wert nach. `read` muss einen primitiven Wert
 * liefern (String), sonst rendert der Store endlos.
 */
export function useRootClassSnapshot<T extends HTMLElement>(
  read: (element: T) => string,
): [RefObject<T | null>, string] {
  const ref = useRef<T>(null);
  const getSnapshot = useCallback(() => (ref.current ? read(ref.current) : ''), [read]);
  const value = useSyncExternalStore(subscribeToRootClass, getSnapshot, () => '');
  return [ref, value];
}

function subscribeToRootClass(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
}
