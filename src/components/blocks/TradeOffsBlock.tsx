import type { FrontendLocale } from '@/cms/cache/frontend/routes';
import type { TradeOffsCopy } from '@/lib/translationBundles.server';
import { TradeOffsSwitch } from '@/components/blocks/TradeOffsSwitch';
import { toTradeOffPairViews, type TradeOffsBlockData } from '@/components/blocks/tradeOffsLogic';

export type { TradeOffsCopy } from '@/lib/translationBundles.server';
export { nextLevelIndex } from '@/components/blocks/tradeOffsLogic';

/**
 * No-JS-Fallback: ohne JavaScript gibt es keinen Schalter, also wird er
 * ausgeblendet und beide Ebenen jedes Paars stehen untereinander (jede trägt
 * ihren Ebenennamen). Mit JavaScript behandelt der Browser den
 * `<noscript>`-Inhalt als Text — die Regeln greifen nie. Statischer String ohne
 * Daten (keine Injektion möglich), gescoped auf `[data-trade-offs]`.
 */
export const TRADE_OFFS_NOSCRIPT_CSS = [
  '[data-trade-offs] [data-to="switch"]{display:none}',
  '[data-trade-offs] [data-to-level]{grid-area:auto;visibility:visible}',
].join('');

/**
 * Abwägungen (`/principles`, Startseite): Wortpaar `poleA — poleB` mit einer
 * Maßlinie aus dem Planwerk dazwischen; darunter je Ebene Haltung und „was
 * mich umstimmt“. Kein Regler, kein Punkt, keine Achse, kein Disclaimer.
 *
 * Synchroner Prop-Renderer (Server-Dispatcher und `PreviewBlocks`). Die
 * Bedienung (ein Schalter für alle Paare) steckt in der Client-Insel
 * `TradeOffsSwitch`; das SSR-Markup zeigt die Ebene „Im Code“.
 */
export function TradeOffsBlock({
  block,
  locale,
  copy,
}: {
  block: TradeOffsBlockData;
  locale: FrontendLocale;
  copy: TradeOffsCopy;
}) {
  const pairs = toTradeOffPairViews(block.pairs);
  if (pairs.length === 0) return null;

  const idBase = `trade-offs-${block.id ?? 'block'}`;
  const intro = block.intro?.trim();

  return (
    <section
      lang={locale}
      aria-labelledby={`${idBase}-heading`}
      data-trade-offs=""
      className="w-full bg-paper text-ink"
    >
      <noscript dangerouslySetInnerHTML={{ __html: `<style>${TRADE_OFFS_NOSCRIPT_CSS}</style>` }} />
      <div className="mx-auto w-full max-w-[80rem] py-16 lg:py-24">
        <div className="max-w-[42rem]">
          <h2
            id={`${idBase}-heading`}
            className="font-heading text-3xl leading-tight font-extrabold tracking-[-0.02em] text-ink lg:text-4xl"
          >
            {block.heading}
          </h2>
          {intro && <p className="mt-4 text-lg text-ink">{intro}</p>}
        </div>

        <div className="mt-10">
          <TradeOffsSwitch pairs={pairs} copy={copy} idBase={idBase} />
        </div>
      </div>
    </section>
  );
}
