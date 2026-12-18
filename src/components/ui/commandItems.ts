import type { CommandItem } from '@/components/ui/CommandPalette';
import { commandItemCopy } from '@/lib/translations';
import type { TranslationSource } from '@/lib/translations';

/**
 * Command palette entries.
 *
 * Split by concern (rule since 08.11.2026 — no hardcoded copy):
 *
 * - **Structure** (this constant): entry id, target path, group, and the
 *   locale-aware anchor. Which pages exist and where they point is
 *   information architecture, not editorial copy — it must not be editable in
 *   the CMS, or a typo in a path breaks navigation.
 * - **Copy** (translations global, `commandItems.labels`): the visible label
 *   and the search keywords, per entry id. Until 08.11.2026 these were two
 *   parallel tables in this file (German base + English override), i.e.
 *   exactly the hardcoded prose the rule forbids.
 *
 * `keywords` are search synonyms, not display text: they legitimately mix
 * languages (a German visitor may type "about"), which is why the CMS field is
 * a free-text list.
 *
 * Anchors (`#architektur` / `#architecture`) only exist on the home page and
 * follow the locale (see BentoGridBlock); hence the anchor lives here.
 */

type CommandItemDefinition = Omit<CommandItem, 'label' | 'keywords'> & {
  /** Anchors are locale-dependent; absent = same path in both locales. */
  anchor?: { de: string; en: string };
};

/**
 * Ordered exactly as the palette lists the pages group — the same order as the
 * main navigation (Plankopf route model): Start, System map, Principles,
 * Career, Projects, „Austausch“ (contact), then legal and settings.
 *
 * The retired slugs (`case-studies`, `tech-radar`, `leadership`) are 301s in
 * `LEGACY_REDIRECTS` and must never be linked from here: a client-side
 * navigation to a redirecting path can drop the target fragment.
 * Exported for the structure test (`tests/int/command-items.int.spec.ts`).
 */
export const COMMAND_ITEM_DEFINITIONS: readonly CommandItemDefinition[] = [
  { id: 'home', href: '', group: 'pages' },
  { id: 'architecture', href: '/architecture', group: 'pages' },
  { id: 'principles', href: '/principles', group: 'pages' },
  { id: 'career', href: '/career', group: 'pages' },
  { id: 'projects', href: '/projects', group: 'pages' },
  { id: 'contact', href: '/contact', group: 'pages' },
  { id: 'impressum', href: '/impressum', group: 'pages' },
  { id: 'settings', href: '/settings', group: 'pages' },
  {
    id: 'architektur',
    href: '',
    anchor: { de: '#architektur', en: '#architecture' },
    group: 'sections',
  },
  {
    id: 'schaubild',
    href: '',
    anchor: { de: '#architektur-schaubild', en: '#architektur-schaubild' },
    group: 'sections',
  },
];

/**
 * Builds the palette entries for one locale from the translations global.
 *
 * An entry without a label is DROPPED instead of rendering a blank row: a
 * palette entry without a name is unusable. `commandItemCopy` resolves CMS row
 * → `COPY_KEYS` registry seed, so entries declared in the registry
 * (`commandItems.architecture.*`, `commandItems.principles.*`) survive a
 * database that has not been seeded yet (Gate 3 writes the DE rows via MCP).
 */
export function getCommandItems(translations: TranslationSource, locale: string): CommandItem[] {
  const items: CommandItem[] = [];

  for (const definition of COMMAND_ITEM_DEFINITIONS) {
    const copy = commandItemCopy(translations, definition.id);
    if (!copy.label) continue;

    const href = definition.anchor
      ? definition.anchor[locale === 'de' ? 'de' : 'en']
      : definition.href;

    items.push({
      id: definition.id,
      label: copy.label,
      href,
      group: definition.group,
      keywords: copy.keywords ?? undefined,
    });
  }

  return items;
}
