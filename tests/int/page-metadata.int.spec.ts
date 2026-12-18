import { describe, expect, it } from 'vitest';
import type { Page } from '@/payload-types';
import { derivePageDescription } from '@/cms/aeo/pageMetadata';
import { planHeroNoPortrait, systemMapBlock, tradeOffsBlock } from '@/stories/fixtures/plankopf';

type Layout = NonNullable<Page['layout']>;

describe('derivePageDescription', () => {
  it('nimmt die Subline des planHero als Beschreibung der Startseite', () => {
    const layout: Layout = [planHeroNoPortrait.de, systemMapBlock.de];
    const description = derivePageDescription({ layout });
    expect(description).not.toBeNull();
    expect(description).toContain('Ich baue Web-Plattformen mit TypeScript');
  });

  it('nimmt den Intro-Satz der Plankopf-Blöcke, wenn kein Hero vorhanden ist', () => {
    const layout: Layout = [systemMapBlock.en];
    expect(derivePageDescription({ layout })).toBe(
      'Four layers, one request. Each layer comes with one piece of evidence from this site.',
    );
  });

  it('liefert null, wenn der Intro-Satz zu kurz ist', () => {
    const layout: Layout = [{ ...tradeOffsBlock.de, intro: 'Kurz.' }];
    expect(derivePageDescription({ layout })).toBeNull();
  });
});
