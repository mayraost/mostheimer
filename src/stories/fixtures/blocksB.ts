import coverAsset from '@/public/icon-512.png';
import type { Page } from '@/payload-types';
import type { ProjectImage } from '@/components/projects/pickImage';
import type { ProjectShowcaseItem, ProjectShowcaseView } from '@/components/projects/showcaseView';

/**
 * Block-Fixtures für die Content-Block-Stories (Teil B).
 *
 * Die Typen werden aus `Page['layout']` abgeleitet — nicht neu deklariert. Damit
 * bricht die Fixture beim nächsten Schema-Change im Build, statt still an der
 * Komponente vorbei zu laufen. Pflichtfelder sind gesetzt, optionale Felder nur
 * dort, wo die Story den Zustand zeigen soll.
 */

export type TimelineBlockData = Extract<
  NonNullable<Page['layout']>[number],
  { blockType: 'timeline' }
>;
export type TechSectionBlockData = Extract<
  NonNullable<Page['layout']>[number],
  { blockType: 'techSection' }
>;
export type ProjectShowcaseBlockData = Extract<
  NonNullable<Page['layout']>[number],
  { blockType: 'projectShowcase' }
>;

/**
 * Storybook hat keine Payload-Media-Route (`/api/media/file/…` würde 404
 * liefern). Der Asset-Import läuft durch den Vite-Image-Plugin und ergibt einen
 * servierbaren URL-String — die Tiles zeigen also ein echtes Bild statt eines
 * kaputten `<img>`.
 */
export const PLACEHOLDER_COVER: ProjectImage = {
  url: coverAsset.src,
  width: coverAsset.width,
  height: coverAsset.height,
  alt: 'Platzhalter-Cover',
  position: '50% 50%',
};

/* ── Timeline ───────────────────────────────────────────────────────────── */

export const timelineDefault = {
  blockType: 'timeline',
  heading: 'Werdegang',
  entries: [
    {
      id: 'tl-1',
      period: 'Seit 09/2024 – Heute',
      company: 'valantic DXA',
      role: 'Senior Fullstack Developer',
      highlights:
        'Architektur und Betrieb von Next.js-Anwendungen mit Payload CMS.\n\nTechnische Leitung von zwei Produktteams, Review-Kultur und Release-Gates eingeführt.',
    },
    {
      id: 'tl-2',
      period: '2021 – 2024',
      company: 'hoerzu.de',
      role: 'Fullstack Developer',
      highlights:
        'Migration eines gewachsenen Redaktionssystems auf ein gemeinsames Content-Modell.\n\nEditor-Performance von 4,2 s auf 180 ms pro Save.',
    },
    {
      id: 'tl-3',
      period: '2019 – 2021',
      company: 'BORA',
      role: 'Frontend Developer',
      highlights: 'Design-System und Kampagnen-Baukasten für den DACH-Markt.',
    },
    {
      id: 'tl-4',
      period: '2017 – 2019',
      company: 'Agentur Nordlicht',
      role: 'Web Developer',
      highlights: 'Kundenprojekte von der Konzeption bis zum Betrieb.',
    },
    {
      id: 'tl-5',
      period: '2016 – 2017',
      company: 'Freelance',
      role: 'Web Developer',
      highlights: 'Erste eigene Projekte, überwiegend WordPress und Vanilla JS.',
    },
  ],
} satisfies TimelineBlockData;

export const timelineSingle = {
  blockType: 'timeline',
  heading: 'Aktuelle Station',
  entries: [
    {
      id: 'tl-single',
      period: 'Seit 09/2024 – Heute',
      company: 'valantic DXA',
      role: 'Senior Fullstack Developer',
      highlights: 'Architektur, Betrieb und Reviews.',
    },
  ],
} satisfies TimelineBlockData;

/** 12 Stationen = `maxRows` der Collection. */
export const timelineMany = {
  blockType: 'timeline',
  heading: 'Zwölf Stationen',
  entries: Array.from({ length: 12 }, (_, index) => ({
    id: `tl-many-${index + 1}`,
    period: `${2015 + index} – ${2016 + index}`,
    company: `Station ${String(index + 1).padStart(2, '0')}`,
    role: index % 2 === 0 ? 'Fullstack Developer' : 'Frontend Developer',
    highlights:
      index % 3 === 0
        ? 'Zwei Absätze, damit die Karte nicht wie eine Zeile wirkt.\n\nZweiter Absatz mit etwas mehr Text für den Umbruch.'
        : 'Ein Absatz Highlight-Text.',
  })),
} satisfies TimelineBlockData;

/** Ohne `heading` fehlt auch der Zähler-Chip (er hängt am Heading-Block). */
export const timelineWithoutHeading = {
  blockType: 'timeline',
  entries: [
    {
      id: 'tl-nh-1',
      period: '2024 – Heute',
      company: 'valantic DXA',
      role: 'Senior Fullstack Developer',
    },
    {
      id: 'tl-nh-2',
      period: '2021 – 2024',
      company: 'hoerzu.de',
      role: 'Fullstack Developer',
    },
  ],
} satisfies TimelineBlockData;

/** Leerer Zeitraum → Copy-Fallback (`copy.emptyPeriod`). */
export const timelineEmptyPeriod = {
  blockType: 'timeline',
  heading: 'Ohne Zeitraum',
  entries: [
    { id: 'tl-ep-1', period: '', company: 'Station ohne Datum', role: 'Rolle' },
    { id: 'tl-ep-2', period: '', company: 'Noch eine', highlights: 'Mit Highlight.' },
  ],
} satisfies TimelineBlockData;

/* ── Tech Section ───────────────────────────────────────────────────────── */

export const techSectionDefault = {
  blockType: 'techSection',
  sectionLabel: 'Deep Dive',
  heading: 'Caching ohne Redeploy',
  body: 'Die öffentlichen Routen werden statisch gerendert und über Cache-Tags invalidiert. Ein Publish im CMS stößt die Invalidierung im selben Request an, der den Datensatz schreibt — es gibt keinen zweiten Pfad, der „irgendwann" aufräumt.\n\nLange TTLs sind dadurch reine Ausfall-Resistenz: Wenn der Origin-Container fehlt, liefert der Edge weiter aus. Korrektheit kommt aus dem Flush, nicht aus der Frist.',
  keyFacts: [
    { id: 'kf-1', label: 'E-Mail', value: 'mail@example.com' },
    { id: 'kf-2', label: 'Telefon', value: '+49 000 0000000' },
    { id: 'kf-3', label: 'Profile', value: 'github.com/mayraost · linkedin.com/in/mayraost' },
    { id: 'kf-4', label: 'Caching', value: 'Cloudflare Edge' },
  ],
} satisfies TechSectionBlockData;

/** Ohne `sectionLabel` keine Eyebrow — kein Platzhaltertext. */
export const techSectionMinimal = {
  blockType: 'techSection',
  heading: 'Nur Überschrift und Text',
  body: 'Ein einzelner Absatz, ohne Kennzahlen-Zeile.',
} satisfies TechSectionBlockData;

export const techSectionLong = {
  blockType: 'techSection',
  sectionLabel: '§ 5 DDG / Legal Notice',
  heading: 'Anbieterkennzeichnung',
  body: 'Die folgenden Angaben gelten für alle Inhalte unter dieser Domain. Sie sind bewusst als Fließtext gepflegt und nicht als Tabelle, weil sich die rechtlichen Vorgaben zwischen den Fassungen ändern und die Redaktion sie ohne Schema-Änderung nachziehen können muss.\n\nVerantwortlich für den Inhalt ist die im Impressum genannte Person. Anfragen zu Inhalten richten Sie bitte an die dort hinterlegte Adresse; Anfragen zu technischen Themen an die E-Mail-Adresse im Kontaktbereich.\n\nAlle Kennzahlen in diesem Bereich stammen aus Messungen am Produktionssystem und werden bei Änderungen der Infrastruktur aktualisiert. Sie sind keine Zusicherung eines Service-Levels.\n\nFür externe Links übernehmen wir keine Haftung; zum Zeitpunkt der Verlinkung waren keine rechtswidrigen Inhalte erkennbar.',
  keyFacts: [
    { id: 'kf-long-1', label: 'Anschrift', value: 'Vor den Toren Hamburgs' },
    { id: 'kf-long-2', label: 'Registereintrag', value: 'nicht vorhanden' },
    { id: 'kf-long-3', label: 'Umsatzsteuer-ID', value: 'gemäß § 27 a UStG' },
  ],
} satisfies TechSectionBlockData;

/** Nur Fakten ohne Aktion (keine Mail-/Telefon-/Profilwerte). */
export const techSectionPlainFacts = {
  blockType: 'techSection',
  sectionLabel: 'Messwerte',
  heading: 'Kennzahlen',
  body: 'Die Werte stammen aus dem letzten Lighthouse-Lauf auf einem Mittelklasse-Notebook.',
  keyFacts: [
    { id: 'kf-p-1', label: 'Performance', value: '98 / 100' },
    { id: 'kf-p-2', label: 'Accessibility', value: '100 / 100' },
    { id: 'kf-p-3', label: 'CLS', value: '0.000' },
    { id: 'kf-p-4', label: 'LCP', value: '1.1 s' },
    { id: 'kf-p-5', label: 'TTFB', value: '< 120 ms' },
    { id: 'kf-p-6', label: 'Image', value: '299 MB' },
  ],
} satisfies TechSectionBlockData;

/* ── Project Showcase ───────────────────────────────────────────────────── */

export const projectShowcaseBlock = {
  blockType: 'projectShowcase',
  eyebrow: 'Projekte',
  heading: 'Gebaute Systeme',
  intro:
    'Projekte entstehen mit KI-Unterstützung und werden an professionellen Standards gemessen: Regelwerk im Repo, Gates vor jedem Merge, automatisierter Audit.',
  pageSize: 6,
  showFilter: true,
  featureFirst: true,
} satisfies ProjectShowcaseBlockData;

const SHOWCASE_ITEMS: ProjectShowcaseItem[] = [
  {
    id: 1,
    slug: 'audit-scanner',
    title: 'audit-scanner',
    teaser:
      'Prüft alle Repos auf floating Pins und offene CVEs, erzeugt Fix-PRs und meldet den Stand täglich.',
    kind: 'product',
    href: '/de/projects/audit-scanner',
    featured: true,
    cover: PLACEHOLDER_COVER,
    stack: ['TypeScript', 'Docker', 'Trivy'],
    liveUrl: null,
    githubUrl: 'https://github.com/mayraost/audit-scanner',
  },
  {
    id: 2,
    slug: 'coolify-postgres',
    title: 'coolify-postgres',
    teaser:
      'Eine geteilte Postgres-Instanz für alle Projekte, mit eigenem User und eigener DB pro App.',
    kind: 'tool',
    href: '/de/projects/coolify-postgres',
    featured: false,
    cover: null,
    stack: ['Postgres', 'Docker Compose'],
    liveUrl: null,
    githubUrl: 'https://github.com/mayraost/coolify-postgres',
  },
  {
    id: 3,
    slug: 'placeholder-404',
    title: 'placeholder-404',
    teaser:
      'Catch-All für unbekannte Hostnames: 404 mit Impressum statt nackter Proxy-Fehlerseite.',
    kind: 'tool',
    href: '/de/projects/placeholder-404',
    featured: false,
    cover: PLACEHOLDER_COVER,
    stack: ['nginx', 'Traefik'],
    liveUrl: 'https://mostheimer.de',
    githubUrl: 'https://github.com/mayraost/placeholder-404',
  },
  {
    id: 4,
    slug: 'halloween-counter',
    title: 'halloween-counter',
    teaser: 'Mobile-only Zähler als statische Seite, Image von 385 MB auf 299 MB reduziert.',
    kind: 'experiment',
    href: '/de/projects/halloween-counter',
    featured: false,
    cover: null,
    stack: ['Next.js', 'Tailwind CSS'],
    liveUrl: 'https://halloween.mosthi.de',
    githubUrl: 'https://github.com/mayraost/halloween-counter',
  },
  {
    id: 5,
    slug: 'internal-dashboard',
    title: 'internal-dashboard',
    teaser: 'Betriebs-Dashboard mit serverseitig gerenderten Icons und JSON-Daten im Repo.',
    kind: 'product',
    href: '/de/projects/internal-dashboard',
    featured: false,
    cover: PLACEHOLDER_COVER,
    stack: ['Next.js', 'Payload CMS', 'Postgres'],
    liveUrl: null,
    githubUrl: 'https://github.com/mayraost/internal-dashboard',
  },
  {
    id: 6,
    slug: 'private-ai-interface',
    title: 'private-ai-interface',
    teaser: 'Lokaler Chat-Client gegen selbst gehostete Modelle, ohne externe Provider.',
    kind: 'experiment',
    href: '/de/projects/private-ai-interface',
    featured: false,
    cover: null,
    stack: ['Next.js', 'Ollama'],
    liveUrl: null,
    githubUrl: 'https://github.com/mayraost/private-ai-interface',
  },
];

const SHOWCASE_TAGS = [
  { slug: 'nextjs', label: 'Next.js', count: 4 },
  { slug: 'payload', label: 'Payload', count: 3 },
  { slug: 'infra', label: 'Infrastruktur', count: 2 },
];

/** Seite 1 von 3, alle Chips inaktiv. */
export const showcaseViewDefault = {
  items: SHOWCASE_ITEMS,
  totalDocs: 14,
  totalPages: 3,
  currentPage: 1,
  locale: 'de',
  tags: SHOWCASE_TAGS,
  activeTag: null,
} satisfies ProjectShowcaseView;

/** Eine Seite: die Pagination rendert `null` (`totalPages <= 1`). */
export const showcaseViewSinglePage = {
  items: SHOWCASE_ITEMS.slice(0, 3),
  totalDocs: 3,
  totalPages: 1,
  currentPage: 1,
  locale: 'de',
  tags: SHOWCASE_TAGS,
  activeTag: null,
} satisfies ProjectShowcaseView;

/** Mitte einer langen Serie: beide Ellipsen und beide Sprunglinks. */
export const showcaseViewManyPages = {
  items: SHOWCASE_ITEMS,
  totalDocs: 72,
  totalPages: 12,
  currentPage: 5,
  locale: 'de',
  tags: SHOWCASE_TAGS,
  activeTag: null,
} satisfies ProjectShowcaseView;

/** Tag-Filter aktiv, kein Treffer: Filterzeile bleibt, Ergebnis-Ansage zeigt 0. */
export const showcaseViewFilteredEmpty = {
  items: [],
  totalDocs: 14,
  totalPages: 1,
  currentPage: 1,
  locale: 'de',
  tags: SHOWCASE_TAGS,
  activeTag: 'infra',
} satisfies ProjectShowcaseView;

/** Nichts veröffentlicht: keine Chips, keine Pagination, `emptyState`-Text. */
export const showcaseViewEmpty = {
  items: [],
  totalDocs: 0,
  totalPages: 0,
  currentPage: 1,
  locale: 'de',
  tags: [],
  activeTag: null,
} satisfies ProjectShowcaseView;

/** Alle Tiles ohne Cover: jeder Teaser zeichnet die typografische Planfläche. */
export const showcaseViewNoCovers = {
  items: SHOWCASE_ITEMS.map((item) => ({ ...item, cover: null })),
  totalDocs: SHOWCASE_ITEMS.length,
  totalPages: 1,
  currentPage: 1,
  locale: 'de',
  tags: SHOWCASE_TAGS,
  activeTag: null,
} satisfies ProjectShowcaseView;
