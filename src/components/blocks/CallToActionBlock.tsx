import React from 'react';
import type { Page } from '@/payload-types';
import { Eyebrow, StatusDot } from '../ui/industrial';
import { safeHrefOrNull } from '@/lib/safeHref';

type CallToActionBlockData = Extract<
  NonNullable<Page['layout']>[number],
  { blockType: 'callToAction' }
>;

/**
 * Shell copy of the CTA card (`blocks.callToAction`): the eyebrow and the
 * response-time note. `style` selects which eyebrow applies — that mapping is
 * structural, the words come from the CMS.
 */
export type CtaCopy = {
  eyebrowPrimary: string;
  eyebrowSecondary: string;
  responseNote: string;
};

export function CallToActionBlock({
  block,
  copy,
}: {
  block: CallToActionBlockData;
  /** Shell copy (`blocks.callToAction`), read by the dispatcher. */
  copy: CtaCopy;
}) {
  const isPrimary = block.style !== 'secondary';
  const buttonHref = safeHrefOrNull(block.buttonLink);
  const eyebrow = isPrimary ? copy.eyebrowPrimary : copy.eyebrowSecondary;

  return (
    <section className="w-full pt-6 pb-14 lg:py-14">
      <div className="mx-auto w-full max-w-4xl">
        <div
          className={[
            'relative border bg-sheet p-8 lg:p-12',
            isPrimary ? 'border-line-2' : 'border-line',
          ].join(' ')}
        >
          {/* Flat top rule instead of the former glow/gradient: `sea` marks the
              primary card, `line-2` the secondary one (decorative, not state). */}
          <div
            className={['absolute inset-x-0 top-0 h-0.5', isPrimary ? 'bg-sea' : 'bg-line-2'].join(
              ' ',
            )}
            aria-hidden="true"
          />

          <div className="relative flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0">
              {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
              <h2 className="mt-3 font-heading text-2xl font-bold tracking-[-0.02em] text-ink lg:text-4xl">
                {block.heading}
              </h2>
              {block.text && (
                <p className="mt-3 max-w-xl text-base leading-relaxed text-slate">{block.text}</p>
              )}
            </div>

            {block.buttonLabel && buttonHref && (
              <a
                href={buttonHref}
                className={[
                  'mono-label inline-flex min-h-11 shrink-0 items-center gap-2 border px-5 transition-colors',
                  'focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-sea',
                  isPrimary
                    ? 'border-ink bg-ink text-paper hover:border-sea hover:bg-sea'
                    : 'border-line-2 bg-transparent text-ink hover:border-ink',
                ].join(' ')}
              >
                {block.buttonLabel}
                <span aria-hidden="true">→</span>
              </a>
            )}
          </div>

          {copy.responseNote && (
            <p className="mono-label relative mt-8 flex items-center gap-2 border-t border-line pt-4 text-slate">
              <StatusDot tone={isPrimary ? 'primary' : 'secondary'} />
              {copy.responseNote}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
