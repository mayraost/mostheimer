import React from 'react';

import type { Page } from '@/payload-types';
import { BentoTile, Chip, CardHeader } from '../ui/industrial';
import { RevealGrid } from '../ui/MotionWrappers';

type TechRadarBlockData = Extract<NonNullable<Page['layout']>[number], { blockType: 'techRadar' }>;
type Quadrant = NonNullable<TechRadarBlockData['quadrants']>[number];
type RadarItem = NonNullable<Quadrant['items']>[number];

/** Shell copy of the radar (`blocks.techRadar`): tier words + count labels. */
export type TechRadarCopy = {
  tierCore: string;
  tierProven: string;
  tierFocus: string;
  entriesSingular: string;
  entriesPlural: string;
  quadrantPrefix: string;
};

/**
 * Tier STYLING stays in code (it is design, not copy): core = emerald FILLED
 * pill, proven = emerald OUTLINE, focus = cyan OUTLINE. Only the words come
 * from the CMS.
 */
const TIER_STYLE: Record<
  'core' | 'proven' | 'focus',
  { className: string; tone: 'primary' | 'secondary' }
> = {
  core: {
    className: 'border border-primary bg-primary text-primary-foreground',
    tone: 'primary',
  },
  proven: {
    className: 'border border-primary/60 bg-transparent text-primary',
    tone: 'primary',
  },
  focus: {
    className: 'border border-secondary/60 bg-transparent text-secondary',
    tone: 'secondary',
  },
};

function TierChip({ tier, label }: { tier: 'core' | 'proven' | 'focus'; label: string }) {
  const style = TIER_STYLE[tier];
  return (
    <span className={`mono-label rounded-[4px] px-2 py-0.5 text-[10px] ${style.className}`}>
      {label}
    </span>
  );
}

export function TechRadarBlock({
  block,
  copy,
}: {
  block: TechRadarBlockData;
  /** Shell copy (`blocks.techRadar`), read by the dispatcher. */
  copy: TechRadarCopy;
}) {
  const quadrants = block.quadrants ?? [];
  const tierLabel = {
    core: copy.tierCore,
    proven: copy.tierProven,
    focus: copy.tierFocus,
  } as const;

  return (
    <section className="w-full border-t border-border pt-6 pb-14 lg:py-14">
      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            {block.heading && (
              <h2 className="font-heading text-2xl font-bold tracking-[-0.02em] text-foreground lg:text-3xl">
                {block.heading}
              </h2>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {copy.tierCore && <Chip variant="fill">{copy.tierCore}</Chip>}
            {copy.tierProven && <Chip variant="solid">{copy.tierProven}</Chip>}
            {copy.tierFocus && <Chip variant="accent">{copy.tierFocus}</Chip>}
          </div>
        </div>

        <RevealGrid className="grid grid-cols-1 gap-2 lg:grid-cols-2">
          {quadrants.map((quadrant: Quadrant, qIndex) => {
            const items = quadrant.items ?? [];
            return (
              <BentoTile
                key={quadrant.id ?? quadrant.title}
                data-reveal=""
                className={
                  qIndex % 2 === 0
                    ? 'border-border p-5 hover:border-primary/40'
                    : 'border-border p-5 hover:border-secondary/50'
                }
              >
                <CardHeader
                  label={[copy.quadrantPrefix, qIndex + 1].filter(Boolean).join('')}
                  meta={[
                    items.length,
                    items.length === 1 ? copy.entriesSingular : copy.entriesPlural,
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  tone={qIndex % 2 === 0 ? 'primary' : 'secondary'}
                />
                <h3 className="mb-4 font-heading text-lg font-semibold tracking-tight text-foreground">
                  {quadrant.title}
                </h3>

                <ul className="divide-y divide-border">
                  {items.map((item: RadarItem) => {
                    const style = TIER_STYLE[item.tier];

                    return (
                      <li key={item.id ?? item.name} className="py-2.5 first:pt-0 last:pb-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="flex items-center gap-2">
                            <span
                              aria-hidden="true"
                              className={`inline-block h-1.5 w-1.5 rounded-full ${
                                style.tone === 'primary' ? 'bg-primary' : 'bg-secondary'
                              }`}
                            />
                            <span className="font-mono text-sm font-medium text-foreground">
                              {item.name}
                            </span>
                          </span>
                          <TierChip tier={item.tier} label={tierLabel[item.tier]} />
                        </div>
                        {item.description && (
                          <p className="mt-1 pl-3.5 text-sm leading-relaxed text-muted-foreground">
                            {item.description}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </BentoTile>
            );
          })}
        </RevealGrid>
      </div>
    </section>
  );
}
