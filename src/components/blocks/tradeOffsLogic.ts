import type { Page } from '@/payload-types';

/**
 * Reine Logik der Abwägungen (kein `'use client'`): Ebenen, Tastatur,
 * Datenaufbereitung. Liegt bewusst NICHT in der Client-Insel — der
 * Server-Renderer (`TradeOffsBlock`) ruft `toTradeOffPairViews` auf, und
 * Funktionen aus einem `'use client'`-Modul wären dort nur Client-Referenzen.
 */

export type TradeOffsBlockData = Extract<
  NonNullable<Page['layout']>[number],
  { blockType: 'tradeOffs' }
>;

/** Die zwei Ebenen des Schalters, in Anzeigereihenfolge. `code` ist der SSR-Zustand. */
export const TRADE_OFF_LEVELS = ['code', 'team'] as const;
export type TradeOffLevel = (typeof TRADE_OFF_LEVELS)[number];

/** Haltung einer Ebene; `changeMind` ist optional (leer → `null`). */
export type TradeOffStanceView = { stance: string; changeMind: string | null };

/** Ein Paar, so wie die Client-Insel es braucht (serialisierbar). */
export type TradeOffPairView = {
  id: string;
  poleA: string;
  poleB: string;
  levels: Record<TradeOffLevel, TradeOffStanceView>;
};

type PairRow = NonNullable<TradeOffsBlockData['pairs']>[number];

function stanceView(group: PairRow['code'] | undefined): TradeOffStanceView {
  const changeMind = group?.changeMind?.trim();
  return { stance: group?.stance?.trim() ?? '', changeMind: changeMind ? changeMind : null };
}

/**
 * Datenzeilen → Paar-Ansichten. Ein Paar ohne beide Pole fällt weg (es gäbe
 * kein Wortpaar, das trägt). Leere Haltungen bleiben leer, sie werden im
 * Renderer ausgelassen — nie mit Fülltext ersetzt.
 */
export function toTradeOffPairViews(pairs: TradeOffsBlockData['pairs']): TradeOffPairView[] {
  return (pairs ?? [])
    .map((row, index) => ({
      id: row.id ?? `pair-${index}`,
      poleA: row.poleA?.trim() ?? '',
      poleB: row.poleB?.trim() ?? '',
      levels: { code: stanceView(row.code), team: stanceView(row.team) },
    }))
    .filter((pair) => pair.poleA.length > 0 && pair.poleB.length > 0);
}

/**
 * Tastatur der Radiogruppe (WAI-ARIA „Radio Group“): Pfeile rechts/unten vor,
 * links/oben zurück, jeweils mit Umlauf; `Home`/`End` an Anfang/Ende. Fokus
 * und Auswahl wandern gemeinsam. Jede andere Taste → `null` (nicht behandelt;
 * Leertaste/Enter löst der native `<button>` als Klick aus).
 */
export function nextLevelIndex(
  current: number,
  key: string,
  count: number = TRADE_OFF_LEVELS.length,
): number | null {
  if (count <= 0) return null;
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return (current + 1) % count;
    case 'ArrowLeft':
    case 'ArrowUp':
      return (current - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}
