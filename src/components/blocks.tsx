import React from 'react';
import type { Page } from '../payload-types';
import { HeroBlock } from './blocks/HeroBlock';
import { CallToActionBlock } from './blocks/CallToActionBlock';
import { FeatureGridBlock } from './blocks/FeatureGridBlock';
import { ImageTextBlock } from './blocks/ImageTextBlock';
import { RichTextBlock } from './blocks/RichTextBlock';
import { BentoGridBlock } from './blocks/BentoGridBlock';
import { StatusBlock } from './blocks/StatusBlock';
import { TechSectionBlock } from './blocks/TechSectionBlock';
import { SkillsetBlock } from './blocks/SkillsetBlock';
import { CaseStudyBlock } from './blocks/CaseStudyBlock';
import { TimelineBlock } from './blocks/TimelineBlock';
import { TestimonialBlock } from './blocks/TestimonialBlock';
import { TechRadarBlock } from './blocks/TechRadarBlock';
import { ArchitectureDiagramBlock } from './blocks/ArchitectureDiagramBlock';
import { ProjectShowcaseBlock } from './blocks/ProjectShowcaseBlock';
import { PlanHeroBlock } from './blocks/PlanHeroBlock';
import { SystemMapBlock } from './blocks/SystemMapBlock';
import { TopicMatrixBlock } from './blocks/TopicMatrixBlock';
import { TradeOffsBlock } from './blocks/TradeOffsBlock';
import { BeyondWorkBlock } from './blocks/BeyondWorkBlock';
import type { ProjectShowcaseView } from './blocks/ProjectShowcaseBlock';
import { getCachedSiteSettings } from '@/cms/cache/frontend/queries';
import {
  loadArchitectureCopy,
  loadBentoCopy,
  loadCaseStudyCopy,
  loadCtaCopy,
  loadSkillsetCopy,
  loadHeroCopy,
  loadTechRadarCopy,
  loadTimelineCopy,
  loadProjectShowcaseCopy,
  loadPlanHeroCopy,
  loadBeyondWorkCopy,
  loadSystemMapCopy,
  loadTopicMatrixCopy,
  loadTradeOffsCopy,
} from '@/lib/translationBundles.server';
import { getCachedTranslation } from '@/lib/translations.server';
import type { FrontendLocale } from '@/cms/cache/frontend/routes';
import { PROJECT_SHOWCASE_SLUG } from '@/cms/cache/frontend/routes';
import type { HeroCopy } from './blocks/HeroBlock';
import { assertNever } from '@/lib/assertNever';

export type PageBlock = NonNullable<Page['layout']>[number];

/**
 * Data a paginated block needs from the request (never read by the block
 * itself). Passed by the page from `searchParams`; `null` for blocks that do
 * not paginate.
 */
export type BlockRequestData = {
  listing?: { projectShowcase: ProjectShowcaseView };
};

/**
 * Block dispatcher (server component).
 *
 * ASYNC on purpose: every block's shell copy (mono eyebrows, chips, count
 * labels) is CMS data, read here through the translations cache and passed
 * down. Two rules follow from that:
 *
 * 1. Blocks stay SYNCHRONOUS renderers — they receive `copy` as props. That
 *    keeps them usable from the live preview (`PreviewBlocks.tsx`), which is a
 *    client tree and cannot await the cache.
 * 2. Only the groups a block actually needs are read (group readers are cached
 *    per `(locale, group)`, so this is one entry per group, not one per block).
 *
 * If a block ever needs copy, add it to the matching `getCachedTranslationGroup`
 * call below — never as a literal in the component.
 */
export async function BlockRenderer({
  block,
  locale,
  heroCopy,
  request,
  referencesAnchor = false,
}: {
  block: PageBlock;
  locale: FrontendLocale;
  /** Hero shell copy, already resolved by the page (shared with the header). */
  heroCopy?: HeroCopy;
  /**
   * Request-derived data for paginated blocks (`?page=`/`?tag=`), resolved by
   * the page from `searchParams`. `undefined` renders the block without a
   * listing (first page, no filter) — the live preview uses that path.
   */
  request?: BlockRequestData;
  /**
   * Trägt dieser Block den Seitenanker `#references`? Nur für `timeline`;
   * die Seiten-Schleife entscheidet per `referencesAnchorIndex` (pro Seite
   * genau ein Block).
   */
  referencesAnchor?: boolean;
}) {
  switch (block.blockType) {
    case 'hero':
      // The page resolves the hero copy once and passes it in (it also feeds
      // the header). A standalone render falls back to its own cached read.
      return <HeroBlock block={block} copy={heroCopy ?? (await resolveHeroCopy(locale))} />;

    case 'bentoGrid':
      return <BentoGridBlock block={block} locale={locale} copy={await loadBentoCopy(locale)} />;

    case 'skillset':
      return <SkillsetBlock block={block} copy={await loadSkillsetCopy(locale)} />;

    case 'caseStudy':
      return <CaseStudyBlock block={block} copy={await loadCaseStudyCopy(locale)} />;

    case 'timeline':
      return (
        <TimelineBlock
          block={block}
          locale={locale}
          copy={await loadTimelineCopy(locale)}
          referencesAnchor={referencesAnchor}
        />
      );

    case 'techRadar':
      return <TechRadarBlock block={block} copy={await loadTechRadarCopy(locale)} />;

    case 'callToAction':
      return <CallToActionBlock block={block} copy={await loadCtaCopy(locale)} />;

    case 'architectureDiagram':
      return <ArchitectureDiagramBlock block={block} copy={await loadArchitectureCopy(locale)} />;

    case 'statusBlock':
      return (
        <StatusBlock
          block={block}
          copy={{ gaugeLabel: await getCachedTranslation(locale, 'blocks.status.gaugeLabel') }}
        />
      );

    case 'imageText':
      return (
        <ImageTextBlock
          block={block}
          copy={{
            eyebrow: await getCachedTranslation(locale, 'blocks.imageText.eyebrow'),
            imagePlaceholder: await getCachedTranslation(
              locale,
              'blocks.imageText.imagePlaceholder',
            ),
          }}
        />
      );

    // Paginated listing: the page resolves `?page=`/`?tag=` into a view and
    // passes it in. Without request data the block renders nothing rather than
    // inventing page 1 (that would be a second, uncached query).
    case 'projectShowcase':
      return request?.listing ? (
        <ProjectShowcaseBlock
          block={block}
          view={request.listing.projectShowcase}
          basePath={`/${locale}/${PROJECT_SHOWCASE_SLUG}`}
          copy={await loadProjectShowcaseCopy(locale)}
        />
      ) : null;

    // Pure content blocks: everything they render is a CMS field of the block
    // itself, so no shell copy is involved.
    case 'featureGrid':
      return <FeatureGridBlock block={block} />;
    case 'richText':
      return <RichTextBlock block={block} />;
    case 'testimonial':
      return <TestimonialBlock block={block} />;
    // Regression 09.11.2026 (#86) → 17.12.2026: this case was dropped, so the
    // privacy/contact/leadership/imprint bodies rendered nothing publicly while
    // the preview (own dispatcher) still showed them.
    case 'techSection':
      return <TechSectionBlock block={block} />;

    // Plankopf blocks (Gate 2): each loads only the copy bundle its component
    // needs. A new Plankopf block = component + case here AND in
    // `preview/PreviewBlocks.tsx` (parity test + `assertNever`).
    case 'planHero':
      return <PlanHeroBlock block={block} locale={locale} copy={await loadPlanHeroCopy(locale)} />;
    case 'systemMap':
      return (
        <SystemMapBlock block={block} locale={locale} copy={await loadSystemMapCopy(locale)} />
      );
    case 'tradeOffs':
      return (
        <TradeOffsBlock block={block} locale={locale} copy={await loadTradeOffsCopy(locale)} />
      );
    case 'beyondWork':
      return (
        <BeyondWorkBlock block={block} locale={locale} copy={await loadBeyondWorkCopy(locale)} />
      );
    case 'topicMatrix':
      return (
        <TopicMatrixBlock block={block} locale={locale} copy={await loadTopicMatrixCopy(locale)} />
      );

    default:
      return assertNever(block);
  }
}

/**
 * Hero shell copy for pages that render a hero block directly (and the live
 * preview). Shared shape with the page route — see `HeroCopy`.
 */
export async function resolveHeroCopy(locale: FrontendLocale): Promise<HeroCopy> {
  const siteSettings = await getCachedSiteSettings(locale);
  return loadHeroCopy(locale, siteSettings.siteName ?? '');
}

export {
  HeroBlock,
  CallToActionBlock,
  FeatureGridBlock,
  ImageTextBlock,
  RichTextBlock,
  BentoGridBlock,
  StatusBlock,
  TechSectionBlock,
  SkillsetBlock,
  CaseStudyBlock,
  TimelineBlock,
  TestimonialBlock,
  TechRadarBlock,
  ArchitectureDiagramBlock,
  ProjectShowcaseBlock,
};
