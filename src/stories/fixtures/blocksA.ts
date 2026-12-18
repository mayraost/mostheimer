import type { LexicalNodes_A61051A9, LexicalRichText, Media, Page } from '@/payload-types';

/**
 * Block-Fixtures für Storybook (Satz A: Hero, CTA, ImageText, RichText).
 *
 * Alle Objekte sind mit `satisfies` gegen den GENERIERTEN Payload-Typ geprüft —
 * die Form ist also exakt das, was die Local API liefert, nicht „ungefähr so".
 * Fehlende Beziehungen sind `null` bzw. eine nackte ID (depth 0), nie erfunden.
 */

type LayoutBlock = NonNullable<Page['layout']>[number];

export type HeroBlockData = Extract<LayoutBlock, { blockType: 'hero' }>;
export type CallToActionBlockData = Extract<LayoutBlock, { blockType: 'callToAction' }>;
export type ImageTextBlockData = Extract<LayoutBlock, { blockType: 'imageText' }>;
export type RichTextBlockData = Extract<LayoutBlock, { blockType: 'richText' }>;

/**
 * Media-Platzhalter. Die URL ist absichtlich ein relativer Pfad unter
 * `/media/…` (so liefert sie auch der laufende Server); die Datei existiert im
 * Storybook-Kontext nicht — `next/image` rendert trotzdem ein `<img>`, es gibt
 * also keinen Crash, nur ein leeres Bild.
 */
export const placeholderMedia = {
  id: 1,
  alt: 'Platzhalterbild',
  url: '/media/placeholder.png',
  filename: 'placeholder.png',
  mimeType: 'image/png',
  filesize: 48_000,
  width: 1600,
  height: 900,
  focalX: 50,
  focalY: 50,
  updatedAt: '2026-11-01T00:00:00.000Z',
  createdAt: '2026-11-01T00:00:00.000Z',
} satisfies Media;

/* ── Lexical-Bausteine ─────────────────────────────────────────────────── */

/** Textknoten; `format: 1` ist Lexicals Bit für fett. */
function text(value: string, bold = false): LexicalNodes_A61051A9 {
  return {
    type: 'text',
    detail: 0,
    format: bold ? 1 : 0,
    mode: 'normal',
    style: '',
    text: value,
    version: 1,
  };
}

function paragraph(...children: LexicalNodes_A61051A9[]): LexicalNodes_A61051A9 {
  return {
    type: 'paragraph',
    children,
    direction: 'ltr',
    format: '',
    indent: 0,
    textFormat: 0,
    textStyle: '',
    version: 1,
  };
}

function heading(tag: 'h2' | 'h3', value: string): LexicalNodes_A61051A9 {
  return {
    type: 'heading',
    tag,
    children: [text(value)],
    direction: 'ltr',
    format: '',
    indent: 0,
    textFormat: 0,
    textStyle: '',
    version: 1,
  };
}

function bulletList(items: string[]): LexicalNodes_A61051A9 {
  return {
    type: 'list',
    listType: 'bullet',
    tag: 'ul',
    start: 1,
    children: items.map((item, index) => ({
      type: 'listitem',
      value: index + 1,
      checked: false,
      children: [text(item)],
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 1,
    })),
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 1,
  };
}

/** Minimales, gültiges Lexical-Root: zwei Absätze, ein fetter Span. */
export const richTextBasic = {
  root: {
    children: [
      paragraph(
        text('Erster Absatz aus dem CMS — '),
        text('fett gesetzt', true),
        text(' und normal weiter.'),
      ),
      paragraph(text('Zweiter Absatz. Der Renderer setzt Absätze als echte <p>-Elemente.')),
    ],
    direction: 'ltr',
    format: '',
    indent: 0,
    type: 'root',
    version: 1,
  },
} satisfies LexicalRichText<LexicalNodes_A61051A9>;

/** Struktur-Variante: Heading, Absatz, Liste. */
export const richTextStructured = {
  root: {
    children: [
      heading('h2', 'Vorgehen'),
      paragraph(
        text('Analyse, Schnitt, Umsetzung — in dieser Reihenfolge, mit Gate vor jedem Merge.'),
      ),
      bulletList([
        'Architektur-Review vor dem ersten Commit',
        'Migrationen als Snapshot-Diff',
        'Deploy mit Cache-Purge und Warming',
      ]),
      paragraph(text('Abschließender Absatz nach der Liste.')),
    ],
    direction: 'ltr',
    format: '',
    indent: 0,
    type: 'root',
    version: 1,
  },
} satisfies LexicalRichText<LexicalNodes_A61051A9>;

/** Leeres Root — Payload liefert das, wenn ein Editor nie gefüllt wurde. */
export const richTextEmpty = {
  root: {
    children: [],
    direction: 'ltr',
    format: '',
    indent: 0,
    type: 'root',
    version: 1,
  },
} satisfies LexicalRichText<LexicalNodes_A61051A9>;

/* ── Hero ──────────────────────────────────────────────────────────────── */

export const heroHome = {
  id: 'hero-home',
  blockType: 'hero',
  heading: 'Systeme, die tragen: Architektur für Web und Produkt',
  subheading:
    'Komplexe Anforderungen werden zu klaren Schnittstellen: Next.js, Payload und Postgres, betrieben mit Cache-Vertrag und Deploy-Gates.',
  backgroundImage: null,
  showStackBadge: true,
  ctaLabel: 'Projekte ansehen',
  ctaLink: '/de/projects',
  ctaLabel2: 'Kontakt aufnehmen',
  ctaLink2: '/de/contact',
} satisfies HeroBlockData;

export const heroWithoutCta = {
  id: 'hero-no-cta',
  blockType: 'hero',
  heading: 'Architektur ohne Abkürzung',
  subheading: 'Ein Hero ohne Handlungsaufforderung — die Pillen-Zeile entfällt vollständig.',
  backgroundImage: null,
  showStackBadge: true,
} satisfies HeroBlockData;

export const heroLongHeading = {
  id: 'hero-long',
  blockType: 'hero',
  heading:
    'Wenn die Anforderung größer ist als die Seite: komponierbare Architektur, gemessene Performance und ein Betrieb, der auch ohne den einen Container weiterläuft',
  subheading: null,
  backgroundImage: null,
  showStackBadge: true,
  ctaLabel: 'Weiterlesen',
  ctaLink: '/de/career#references',
} satisfies HeroBlockData;

export const heroWithBackgroundImage = {
  id: 'hero-image',
  blockType: 'hero',
  heading: 'Hintergrundbild hinter dem Raster',
  subheading: 'Das Bild liegt bei 15 % Deckkraft unter Gitter und Radialverlauf.',
  backgroundImage: placeholderMedia,
  showStackBadge: true,
  ctaLabel: 'Projekte ansehen',
  ctaLink: '/de/projects',
} satisfies HeroBlockData;

/* ── Call to Action ────────────────────────────────────────────────────── */

export const callToActionPrimary = {
  id: 'cta-primary',
  blockType: 'callToAction',
  heading: 'Projekt im Kopf? Dann sortieren wir es.',
  text: 'Kurze Nachricht mit Kontext und Zielbild genügt — die Antwort kommt mit einer Einschätzung, nicht mit einer Preisliste.',
  buttonLabel: 'Projekt anfragen',
  buttonLink: '/de/contact',
  style: 'primary',
} satisfies CallToActionBlockData;

export const callToActionSecondary = {
  id: 'cta-secondary',
  blockType: 'callToAction',
  heading: 'Erst ein Gespräch, dann ein Angebot',
  text: 'Sekundärer Stil: Haarlinie statt Akzentkante, Outline-Button.',
  buttonLabel: 'Termin vorschlagen',
  buttonLink: '/de/contact',
  style: 'secondary',
} satisfies CallToActionBlockData;

export const callToActionWithoutButton = {
  id: 'cta-no-button',
  blockType: 'callToAction',
  heading: 'Ohne Handlungsaufforderung',
  text: 'Ohne buttonLabel und buttonLink entfällt die Pille vollständig — es bleibt keine leere Fläche.',
  buttonLabel: null,
  buttonLink: null,
  style: 'primary',
} satisfies CallToActionBlockData;

export const callToActionWithoutText = {
  id: 'cta-no-text',
  blockType: 'callToAction',
  heading: 'Nur Überschrift und Button',
  text: null,
  buttonLabel: 'Kontakt',
  buttonLink: '/de/contact',
  style: 'secondary',
} satisfies CallToActionBlockData;

export const callToActionLongHeading = {
  id: 'cta-long',
  blockType: 'callToAction',
  heading:
    'Eine Überschrift, die über zwei Zeilen läuft und den Button in der Zeile daneben trotzdem nicht aus dem Rahmen drückt',
  text: 'Auf schmalen Viewports stapelt sich das Layout, ab md steht der Button rechts.',
  buttonLabel: 'Projekt anfragen',
  buttonLink: '/de/contact',
  style: 'primary',
} satisfies CallToActionBlockData;

/* ── Image + Text ──────────────────────────────────────────────────────── */

export const imageTextRight = {
  id: 'image-text-right',
  blockType: 'imageText',
  heading: 'Bild rechts, Text links',
  text: richTextBasic,
  image: placeholderMedia,
  imagePosition: 'right',
} satisfies ImageTextBlockData;

export const imageTextLeft = {
  id: 'image-text-left',
  blockType: 'imageText',
  heading: 'Bild links, Text rechts',
  text: richTextStructured,
  image: placeholderMedia,
  imagePosition: 'left',
} satisfies ImageTextBlockData;

/**
 * Relation nicht aufgelöst (depth 0): Payload liefert die nackte ID statt des
 * Media-Objekts — der Block fällt auf den Platzhalter zurück.
 */
export const imageTextWithoutImage = {
  id: 'image-text-no-image',
  blockType: 'imageText',
  heading: 'Ohne aufgelöstes Bild',
  text: richTextBasic,
  image: 12,
  imagePosition: 'right',
} satisfies ImageTextBlockData;

export const imageTextWithoutText = {
  id: 'image-text-no-text',
  blockType: 'imageText',
  heading: 'Nur Bild und Überschrift',
  text: null,
  image: placeholderMedia,
  imagePosition: 'left',
} satisfies ImageTextBlockData;

/* ── Rich Text ─────────────────────────────────────────────────────────── */

export const richTextBlockBasic = {
  id: 'rich-text-basic',
  blockType: 'richText',
  content: richTextBasic,
} satisfies RichTextBlockData;

export const richTextBlockStructured = {
  id: 'rich-text-structured',
  blockType: 'richText',
  content: richTextStructured,
} satisfies RichTextBlockData;

export const richTextBlockEmpty = {
  id: 'rich-text-empty',
  blockType: 'richText',
  content: richTextEmpty,
} satisfies RichTextBlockData;
