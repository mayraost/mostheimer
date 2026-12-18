/**
 * Lese-Fortschrittsbalken — seit Plankopf (Gate 1) stillgelegt.
 *
 * Der Balken war dekorative Scroll-Telemetrie. Das Design kennt nur noch eine
 * Animation (die einmalige Anfrage-Linie), deshalb rendert die Komponente
 * nichts und hängt keinen Scroll-Listener mehr an. Der Export bleibt, damit
 * Header und Story unverändert kompilieren; Gate 4 räumt sie mit den alten
 * Blöcken weg.
 */
export function ScrollProgressBar() {
  return null;
}
