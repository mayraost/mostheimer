import type { Media, Page } from '@/payload-types';
import type { FrontendLocale } from '@/cms/cache/frontend/routes';

/**
 * EINE Fixture-Quelle für die Plankopf-Blöcke und -Seiten (Gate 2).
 *
 * Dieselben Objekte tragen die Block-Stories (`Blocks/…`), die Kompositionen
 * (`Compositions/…`) und die Tests — es gibt bewusst keine zweite Kopie. Jeder
 * Block existiert in DE und EN; die englischen Texte sind eigenständig
 * formuliert, nicht wörtlich übersetzt.
 *
 * ENTWURF, KEIN PRODUKTIONS-CONTENT: Die Texte stammen aus dem Konzept v2 bzw.
 * sind Platzhalter im selben Ton. Der echte Content entsteht in Gate 3 über den
 * Payload-MCP. Die Zeiträume der Referenzen sind bewusst `20XX – 20XX`. Leitplanken
 * (gelten für diese Fixtures, nicht für den späteren CMS-Content): kein Ortsname
 * außer „vor den Toren Hamburgs“, keine echten Kontaktdaten (nur Attrappen:
 * `mail@example.com`, `+49 000 0000000`, Musteradresse), kein Foto (das Porträt
 * ist eine neutrale Fläche), Anrede „Du“, deutsche Rolle immer „Teammanagerin“.
 *
 * Typen kommen aus `Page['layout']` (kein `any`, kein Neudeklarieren): ein
 * Schema-Change bricht hier im Build statt still an der Komponente vorbei zu
 * laufen. Pflichtfelder sind gesetzt, optionale nur, wo ein Zustand gezeigt
 * werden soll.
 *
 * Alte Blöcke (Hero, Bento, Skillset …) kommen in diesen Seiten NICHT vor;
 * `tests/int/preview-dispatch.int.spec.ts` hält das fest.
 */

type LayoutBlock = NonNullable<Page['layout']>[number];

export type PlanHeroBlockData = Extract<LayoutBlock, { blockType: 'planHero' }>;
export type SystemMapBlockData = Extract<LayoutBlock, { blockType: 'systemMap' }>;
export type TradeOffsBlockData = Extract<LayoutBlock, { blockType: 'tradeOffs' }>;
export type BeyondWorkBlockData = Extract<LayoutBlock, { blockType: 'beyondWork' }>;
export type TopicMatrixBlockData = Extract<LayoutBlock, { blockType: 'topicMatrix' }>;
export type TimelineBlockData = Extract<LayoutBlock, { blockType: 'timeline' }>;
export type TechSectionBlockData = Extract<LayoutBlock, { blockType: 'techSection' }>;

/** Block-Array einer Seite, wie Payload es in `layout` speichert. */
export type PlankopfPage = NonNullable<Page['layout']>;

/** Eine Fixture je Locale. */
export type ByLocale<T> = Record<FrontendLocale, T>;

/* ── Porträt-Platzhalter ───────────────────────────────────────────────── */

/**
 * Neutrale Fläche statt Foto: ein flaches `sea-wash`-Rechteck im Format 4:5
 * (800 × 1000) als Data-URI. Kein Gesicht, kein Ort, kein Netzwerkzugriff;
 * `mediaSrc()` reicht `data:`-URLs unverändert durch, `next/image` lädt sie
 * ohne Optimizer. Feste Größe heißt: die Höhe steht vor dem Laden fest (Zero
 * CLS), wie beim echten Bild.
 */
const PORTRAIT_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">' +
  '<rect width="800" height="1000" fill="#DCE5E1"/></svg>';

export const portraitPlaceholder = {
  id: 9001,
  alt: 'Neutrale Fläche als Platzhalter',
  url: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(PORTRAIT_SVG)}`,
  filename: 'portrait-placeholder.svg',
  mimeType: 'image/svg+xml',
  width: 800,
  height: 1000,
  focalX: 50,
  focalY: 35,
  updatedAt: '2026-12-17T09:00:00.000Z',
  createdAt: '2026-12-17T09:00:00.000Z',
} satisfies Media;

/* ── planHero ──────────────────────────────────────────────────────────── */

/** Launch-Zustand: kein Foto. Zeichnung und Text tragen allein. */
export const planHeroNoPortrait = {
  de: {
    blockType: 'planHero',
    id: 'ph-de',
    roleLine: 'Senior FullStack Engineer · Teammanagerin',
    heading: 'Gute Architektur merkt man im dritten Jahr.',
    subline:
      'Ich baue Web-Plattformen mit TypeScript, von der Edge bis zur Datenbank – so, dass Teams langfristig gern daran weiterbauen. Bei valantic DXA als Senior FullStack Engineer und als Teammanagerin.',
    primaryLabel: 'Zur Systemkarte',
    primaryLink: '/de/architecture',
    secondaryLabel: 'Worüber wir reden können',
    secondaryLink: '/de/contact',
    availability: 'Fest bei valantic DXA. Für Gespräche über Architektur trotzdem erreichbar.',
    planHeader: [
      { id: 'ph-de-1', label: 'Aktuell bei', value: 'valantic DXA' },
      { id: 'ph-de-2', label: 'Stack', value: 'TypeScript · Next.js · Payload · PostgreSQL' },
      { id: 'ph-de-3', label: 'Erfahrung', value: 'rund 10 Jahre' },
      { id: 'ph-de-4', label: 'Basis', value: 'vor den Toren Hamburgs' },
    ],
    bandText:
      'Ich mag Systeme, die man auch später noch erklären kann. Und Teams, die das nicht mir überlassen müssen.\n\nAls Senior Engineer entscheide ich, wo welche Logik wohnt. Als Teammanagerin sorge ich dafür, dass das Team dafür Zeit, Werkzeuge und klare Regeln hat. Beides ist Architektur, nur mit anderem Material.',
  },
  en: {
    blockType: 'planHero',
    id: 'ph-en',
    roleLine: 'Senior FullStack Engineer · Team Manager',
    heading: 'Good architecture shows in year three.',
    subline:
      'I build web platforms in TypeScript, edge to database—so teams still enjoy working on them long after launch. At valantic DXA as a Senior FullStack Engineer and Team Manager, I set up the conditions engineers work in: standards, tooling, time to think.',
    primaryLabel: 'To the system map',
    primaryLink: '/en/architecture',
    secondaryLabel: 'What we can talk about',
    secondaryLink: '/en/contact',
    availability: 'Permanently at valantic DXA. Still happy to talk architecture.',
    planHeader: [
      { id: 'ph-en-1', label: 'Currently at', value: 'valantic DXA' },
      { id: 'ph-en-2', label: 'Stack', value: 'TypeScript · Next.js · Payload · PostgreSQL' },
      { id: 'ph-en-3', label: 'Experience', value: 'about 10 years' },
      { id: 'ph-en-4', label: 'Based', value: 'just outside Hamburg' },
    ],
    bandText:
      'I like systems you can still explain later. And teams who do not have to leave that to me.\n\nAs a senior engineer I decide where which logic lives. As team manager I make sure the team has the time, the tools and the rules to do it. Both are architecture, just in different material.',
  },
} satisfies ByLocale<PlanHeroBlockData>;

/** Später-Zustand: Porträt öffnet das Band. Oberhalb der Falz identisch. */
export const planHeroWithPortrait = {
  de: {
    ...planHeroNoPortrait.de,
    id: 'ph-portrait-de',
    portrait: {
      image: portraitPlaceholder,
      alt: 'Platzhalter für ein Porträt im Hochformat',
      caption: 'Platzhalter, 4:5',
    },
  },
  en: {
    ...planHeroNoPortrait.en,
    id: 'ph-portrait-en',
    portrait: {
      image: portraitPlaceholder,
      alt: 'Placeholder for a portrait in portrait orientation',
      caption: 'Placeholder, 4:5',
    },
  },
} satisfies ByLocale<PlanHeroBlockData>;

/* ── systemMap ─────────────────────────────────────────────────────────── */

/**
 * Alle vier Schichten in der Reihenfolge der Anfrage (`LAYER_KEYS`), je ein
 * Beleg von dieser Website. Die Belegsätze stammen wörtlich aus dem Konzept v2
 * (Messwerte aus der Projektdoku); Titel und Zusammenfassung benennen nur, was
 * im Projekt dokumentiert ist. Storybook ist öffentlich: nichts Unbelegtes,
 * keine Hosts, IPs oder internen Namen.
 */
export const systemMapBlock = {
  de: {
    blockType: 'systemMap',
    id: 'sm-de',
    heading: 'Systemkarte',
    intro: 'Vier Schichten, eine Anfrage. Zu jeder Schicht steht ein Beleg von dieser Website.',
    layers: [
      {
        id: 'sm-de-edge',
        layer: 'edge',
        title: 'Cache · Routing · Perimeter',
        summary: 'Cache, Routing und Perimeter vor der Anwendung.',
        evidence: [
          {
            id: 'sm-de-edge-1',
            text: 'Jede CMS-Änderung purgt gezielt. Fehlerseiten landen nie im Cache.',
          },
        ],
      },
      {
        id: 'sm-de-app',
        layer: 'app',
        title: 'Next.js · Server Components',
        summary: 'Die Anwendung rendert Seiten auf dem Server.',
        evidence: [
          {
            id: 'sm-de-app-1',
            text: 'Der Status 404 steht fest, bevor gerendert wird. Slug-Prüfung p50 9,5 ms.',
          },
        ],
      },
      {
        id: 'sm-de-core',
        layer: 'core',
        title: 'Payload · Content-Modell',
        summary: 'Das Content-Modell liegt in Payload CMS.',
        evidence: [
          {
            id: 'sm-de-core-1',
            text: 'Inhalte haben genau einen Schreibweg, durch dieselben Hooks wie die Redaktion.',
          },
        ],
      },
      {
        id: 'sm-de-data',
        layer: 'data',
        title: 'PostgreSQL · Zustand',
        summary: 'Der Zustand liegt in PostgreSQL.',
        evidence: [
          { id: 'sm-de-data-1', text: 'Kein Secret im Image, geprüft nach jedem Deploy.' },
        ],
      },
    ],
  },
  en: {
    blockType: 'systemMap',
    id: 'sm-en',
    heading: 'System map',
    intro: 'Four layers, one request. Each layer comes with one piece of evidence from this site.',
    layers: [
      {
        id: 'sm-en-edge',
        layer: 'edge',
        title: 'Cache · Routing · Perimeter',
        summary: 'Cache, routing and perimeter in front of the application.',
        evidence: [
          {
            id: 'sm-en-edge-1',
            text: 'Every CMS change purges precisely. Error pages never reach the cache.',
          },
        ],
      },
      {
        id: 'sm-en-app',
        layer: 'app',
        title: 'Next.js · Server Components',
        summary: 'The application renders pages on the server.',
        evidence: [
          {
            id: 'sm-en-app-1',
            text: 'The 404 status is fixed before anything renders. Slug check p50 9.5 ms.',
          },
        ],
      },
      {
        id: 'sm-en-core',
        layer: 'core',
        title: 'Payload · Content model',
        summary: 'The content model lives in Payload CMS.',
        evidence: [
          {
            id: 'sm-en-core-1',
            text: 'Content has exactly one write path, through the same hooks the editors use.',
          },
        ],
      },
      {
        id: 'sm-en-data',
        layer: 'data',
        title: 'PostgreSQL · State',
        summary: 'The state lives in PostgreSQL.',
        evidence: [
          { id: 'sm-en-data-1', text: 'No secret in the image, checked after every deploy.' },
        ],
      },
    ],
  },
} satisfies ByLocale<SystemMapBlockData>;

/* ── tradeOffs ─────────────────────────────────────────────────────────── */

/** Drei Wortpaare; „was mich umstimmt“ je Ebene. Kein Disclaimer, keine Achse. */
export const tradeOffsBlock = {
  de: {
    blockType: 'tradeOffs',
    id: 'to-de',
    heading: 'Abwägungen',
    intro: 'Je zwei Pole, je zwei Ebenen. Wo ich stehe, und was mich umstimmt.',
    pairs: [
      {
        id: 'to-de-1',
        poleA: 'Schnell',
        poleB: 'Richtig',
        code: {
          stance: 'Ein Prototyp darf schnell sein, solange er als Prototyp beschriftet ist.',
          changeMind: 'Überlebt er zwei Releases, ist er ein Produkt und bekommt Tests.',
        },
        team: {
          stance: 'Tempo entsteht aus klaren Regeln, nicht aus Abkürzungen.',
          changeMind: 'Eine Regel, die niemanden mehr schützt, fliegt raus.',
        },
      },
      {
        id: 'to-de-2',
        poleA: 'Eigenbau',
        poleB: 'Zukauf',
        code: {
          stance: 'Was den Kern des Produkts ausmacht, baue ich selbst. Der Rest wird gekauft.',
          changeMind: 'Hält der Anbieter seine Schnittstelle nicht stabil, rechnet sich das neu.',
        },
        team: {
          stance: 'Ein Team pflegt nur, was es auch versteht.',
          changeMind: 'Hängt das Wissen an einer Person, ist es geliehen.',
        },
      },
      {
        id: 'to-de-3',
        poleA: 'Flexibel',
        poleB: 'Eindeutig',
        code: {
          stance: 'Ein Datenmodell mit einem Schreibweg schlägt zwei flexible.',
          changeMind: 'Müssen zwei Systeme gleichberechtigt schreiben, ist es anders.',
        },
        team: {
          stance: 'Zuständigkeiten stehen auf einer Seite, nicht in Köpfen.',
          changeMind: 'In einem Team, das alles sieht, braucht es die Seite nicht.',
        },
      },
    ],
  },
  en: {
    blockType: 'tradeOffs',
    id: 'to-en',
    heading: 'Trade-offs',
    intro: 'Two poles, two levels each. Where I stand, and what would move me.',
    pairs: [
      {
        id: 'to-en-1',
        poleA: 'Fast',
        poleB: 'Right',
        code: {
          stance: 'A prototype may be fast, as long as it is labelled a prototype.',
          changeMind: 'Once it survives two releases it is a product, and it gets tests.',
        },
        team: {
          stance: 'Speed comes from clear rules, not from shortcuts.',
          changeMind: 'A rule that no longer protects anyone goes.',
        },
      },
      {
        id: 'to-en-2',
        poleA: 'Build',
        poleB: 'Buy',
        code: {
          stance: 'What makes the core of the product, I build. The rest gets bought.',
          changeMind: 'If a vendor cannot keep its interface stable, the sums change.',
        },
        team: {
          stance: 'A team maintains only what it understands.',
          changeMind: 'If the knowledge hangs on one person, it is on loan.',
        },
      },
      {
        id: 'to-en-3',
        poleA: 'Flexible',
        poleB: 'Unambiguous',
        code: {
          stance: 'A data model with one write path beats two flexible ones.',
          changeMind: 'If two systems truly have to write as equals, it is different.',
        },
        team: {
          stance: 'Responsibilities live on a page, not in heads.',
          changeMind: 'In a team that sees everything, the page is optional.',
        },
      },
    ],
  },
} satisfies ByLocale<TradeOffsBlockData>;

/* ── beyondWork ────────────────────────────────────────────────────────── */

/** Bewusst generisch: keine Uhrzeiten, keine Anwesenheit, keine Geräte, kein Grundriss. */
export const beyondWorkBlock = {
  de: {
    blockType: 'beyondWork',
    id: 'bw-de',
    heading: 'Zuhause läuft auch ein System.',
    intro:
      'Home Assistant entscheidet, Google Home ist nur die Stimme davor. Die Regeln sind dieselben wie im Job: lokal vor Cloud, Ausfälle einplanen, nichts automatisieren, was man nicht erklären kann.',
    flow: {
      trigger: 'Ein Zustand ändert sich',
      condition: 'Zählt das gerade?',
      action: 'Lokal ausführen',
      fallback: 'Internet weg? Läuft weiter.',
    },
    principles: [
      {
        id: 'bw-de-1',
        title: 'Lokal vor Cloud.',
        text: 'Was im Haus passiert, wird im Haus entschieden.',
      },
      {
        id: 'bw-de-2',
        title: 'Ausfall ist ein Zustand.',
        text: 'Kein Notfall. Er steht im Schema, bevor er eintritt.',
      },
      {
        id: 'bw-de-3',
        title: 'Erklärbar oder gar nicht.',
        text: 'Eine Automatisierung, die man erklären muss, ist noch nicht fertig.',
      },
    ],
    closing:
      'Die Lösungen für zähe Probleme finden sich übrigens selten am Schreibtisch. Eher draußen vor den Toren Hamburgs, mit zwei Hunden, die das Tempo vorgeben.',
  },
  en: {
    blockType: 'beyondWork',
    id: 'bw-en',
    heading: 'There is a system running at home, too.',
    intro:
      'Home Assistant decides, Google Home is just the voice in front of it. The rules are the ones from the job: local before cloud, plan for outages, automate nothing you cannot explain.',
    flow: {
      trigger: 'A state changes',
      condition: 'Does it matter right now?',
      action: 'Run locally',
      fallback: 'Internet gone? Keeps running.',
    },
    principles: [
      {
        id: 'bw-en-1',
        title: 'Local before cloud.',
        text: 'What happens in the house is decided in the house.',
      },
      {
        id: 'bw-en-2',
        title: 'An outage is a state.',
        text: 'Not an emergency. It is in the diagram before it happens.',
      },
      {
        id: 'bw-en-3',
        title: 'Explainable, or not at all.',
        text: 'An automation you have to explain is not finished yet.',
      },
    ],
    closing:
      'The answers to stubborn problems, by the way, rarely turn up at the desk. More often outside, just beyond the city limits, with two dogs setting the pace.',
  },
} satisfies ByLocale<BeyondWorkBlockData>;

/* ── topicMatrix ───────────────────────────────────────────────────────── */

/** Mit Link zum Austausch (Startseite). Kein Pitch, nur der Weg zum Gespräch. */
export const topicMatrixBlock = {
  de: {
    blockType: 'topicMatrix',
    id: 'tm-de',
    heading: 'Worüber wir reden können',
    intro: 'Ein Gespräch fängt dort an, wo beide etwas mitbringen.',
    offered: [
      {
        id: 'tm-de-o1',
        title: 'Architektur von Web-Plattformen',
        text: 'Wo welche Logik wohnt, und warum.',
      },
      {
        id: 'tm-de-o2',
        title: 'Teams, die Software dauerhaft pflegen',
        text: 'Standards, Werkzeuge, Zeit zum Nachdenken.',
      },
      {
        id: 'tm-de-o3',
        title: 'Next.js, Payload und PostgreSQL im Betrieb',
        text: 'Caching, Migrationen, Ausfälle.',
      },
    ],
    notOffered: [
      { id: 'tm-de-n1', title: 'Pixelgenaue Designabnahmen' },
      { id: 'tm-de-n2', title: 'Rufbereitschaft für fremde Systeme' },
      { id: 'tm-de-n3', title: 'Gespräche ohne technisches Thema' },
    ],
    ctaLabel: 'Zum Austausch',
    ctaLink: '/de/contact',
  },
  en: {
    blockType: 'topicMatrix',
    id: 'tm-en',
    heading: 'What we can talk about',
    intro: 'A conversation starts where both sides bring something.',
    offered: [
      {
        id: 'tm-en-o1',
        title: 'Architecture of web platforms',
        text: 'Where which logic lives, and why.',
      },
      {
        id: 'tm-en-o2',
        title: 'Teams that maintain software for the long run',
        text: 'Standards, tooling, time to think.',
      },
      {
        id: 'tm-en-o3',
        title: 'Next.js, Payload and PostgreSQL in operation',
        text: 'Caching, migrations, outages.',
      },
    ],
    notOffered: [
      { id: 'tm-en-n1', title: 'Pixel-perfect design sign-off' },
      { id: 'tm-en-n2', title: 'On-call for systems that are not mine' },
      { id: 'tm-en-n3', title: 'Conversations without a technical topic' },
    ],
    ctaLabel: 'To the exchange',
    ctaLink: '/en/contact',
  },
} satisfies ByLocale<TopicMatrixBlockData>;

/** Gleiche Themen ohne Link: die Kontaktseite ist selbst das Ziel. */
export const topicMatrixContactBlock = {
  de: { ...topicMatrixBlock.de, id: 'tm-contact-de', ctaLabel: null, ctaLink: null },
  en: { ...topicMatrixBlock.en, id: 'tm-contact-en', ctaLabel: null, ctaLink: null },
} satisfies ByLocale<TopicMatrixBlockData>;

/** Kurzfassung für „Arbeitsweise“: je zwei Themen, ohne Link. */
export const topicMatrixShortBlock = {
  de: {
    ...topicMatrixContactBlock.de,
    id: 'tm-short-de',
    offered: topicMatrixBlock.de.offered.slice(0, 2),
    notOffered: topicMatrixBlock.de.notOffered.slice(0, 2),
  },
  en: {
    ...topicMatrixContactBlock.en,
    id: 'tm-short-en',
    offered: topicMatrixBlock.en.offered.slice(0, 2),
    notOffered: topicMatrixBlock.en.notOffered.slice(0, 2),
  },
} satisfies ByLocale<TopicMatrixBlockData>;

/* ── techSection (Kanäle auf „Austausch“) ──────────────────────────────── */

/**
 * Kanäle der Kontaktseite. `techSection` ist kein Alt-Block (Task 9 hat ihn auf
 * die Plankopf-Palette gebracht, er bleibt über Gate 4 hinaus) und trägt im
 * Betrieb die Kontaktdaten. Hier NUR Attrappen (`example.com`, `000`, Muster-
 * adresse) — echte Kontaktdaten gehören ins CMS, nie in eine Fixture.
 */
export const contactChannelsBlock = {
  de: {
    blockType: 'techSection',
    id: 'ts-contact-de',
    sectionLabel: 'Kanäle',
    heading: 'So erreichst Du mich',
    body: 'Platzhalter: Hier steht im CMS, über welche Kanäle ein Gespräch beginnen kann.',
    keyFacts: [
      { id: 'ts-contact-de-1', label: 'E-Mail', value: 'mail@example.com' },
      { id: 'ts-contact-de-2', label: 'Telefon', value: '+49 000 0000000' },
      { id: 'ts-contact-de-3', label: 'Post', value: 'Musterstraße 1, 00000 Musterstadt' },
    ],
  },
  en: {
    blockType: 'techSection',
    id: 'ts-contact-en',
    sectionLabel: 'Channels',
    heading: 'How to reach me',
    body: 'Placeholder: the CMS states here which channels a conversation can start on.',
    keyFacts: [
      { id: 'ts-contact-en-1', label: 'Email', value: 'mail@example.com' },
      { id: 'ts-contact-en-2', label: 'Phone', value: '+49 000 0000000' },
      { id: 'ts-contact-en-3', label: 'Post', value: 'Musterstraße 1, 00000 Musterstadt' },
    ],
  },
} satisfies ByLocale<TechSectionBlockData>;

/* ── timeline (Werdegang mit Referenzen) ───────────────────────────────── */

/**
 * Eine Station mit drei Referenzen. Nur hoerzu.de trägt den abgestimmten
 * Beschreibungssatz; BORA und Allianz bleiben bei Name und Zeitraum. Die
 * Zeiträume sind sichtbar neutral (`20XX – 20XX`), Schicht-Marker gibt es für
 * die echten Namen nicht (nur mit Freigabe zu füllen) — den Marker-Zustand
 * zeigt {@link timelineReferenceMarkersBlock} mit einem generischen Eintrag.
 */
const careerEntry = {
  de: {
    id: 'tl-de-1',
    period: 'Seit 09/2024 – Heute',
    company: 'valantic DXA',
    role: 'Senior FullStack Engineer · Teammanagerin',
    highlights:
      'Als Senior Engineer entscheide ich, wo welche Logik wohnt.\n\nAls Teammanagerin sorge ich für Zeit, Werkzeuge und klare Regeln im Team.',
  },
  en: {
    id: 'tl-en-1',
    period: 'Since 09/2024 – today',
    company: 'valantic DXA',
    role: 'Senior FullStack Engineer · Team Manager',
    highlights:
      'As a senior engineer I decide where which logic lives.\n\nAs team manager I make sure the team has time, tooling and clear rules.',
  },
} satisfies ByLocale<NonNullable<TimelineBlockData['entries']>[number]>;

export const careerTimelineBlock = {
  de: {
    blockType: 'timeline',
    id: 'tl-de',
    heading: 'Werdegang',
    entries: [careerEntry.de],
    referencesHeading: 'Referenzen',
    references: [
      {
        id: 'tl-de-r1',
        name: 'hoerzu.de',
        period: '20XX – 20XX',
        description: 'Technische Hauptverantwortung, Weiterentwicklung und Wartung.',
      },
      { id: 'tl-de-r2', name: 'BORA', period: '20XX – 20XX' },
      { id: 'tl-de-r3', name: 'Allianz', period: '20XX – 20XX' },
    ],
  },
  en: {
    blockType: 'timeline',
    id: 'tl-en',
    heading: 'Career',
    entries: [careerEntry.en],
    referencesHeading: 'References',
    references: [
      {
        id: 'tl-en-r1',
        name: 'hoerzu.de',
        period: '20XX – 20XX',
        description: 'Technical ownership, further development and maintenance.',
      },
      { id: 'tl-en-r2', name: 'BORA', period: '20XX – 20XX' },
      { id: 'tl-en-r3', name: 'Allianz', period: '20XX – 20XX' },
    ],
  },
} satisfies ByLocale<TimelineBlockData>;

/**
 * Nur für die Marker-Story der Timeline, NICHT Teil der Seiten-Kompositionen:
 * eine ausdrücklich generische Beispiel-Referenz mit Satz und allen vier
 * Schicht-Markern, damit der Marker-Zustand ohne echte Kundennamen prüfbar ist.
 */
export const timelineReferenceMarkersBlock = {
  de: {
    ...careerTimelineBlock.de,
    id: 'tl-markers-de',
    references: [
      {
        id: 'tl-markers-de-r1',
        name: 'Beispiel-Referenz',
        period: '20XX – 20XX',
        description: 'Ein Beispielsatz zur Rolle in dieser Referenz.',
        layers: ['edge', 'app', 'core', 'data'],
      },
    ],
  },
  en: {
    ...careerTimelineBlock.en,
    id: 'tl-markers-en',
    references: [
      {
        id: 'tl-markers-en-r1',
        name: 'Example reference',
        period: '20XX – 20XX',
        description: 'An example sentence about the role on this reference.',
        layers: ['edge', 'app', 'core', 'data'],
      },
    ],
  },
} satisfies ByLocale<TimelineBlockData>;

/* ── Seiten (aus denselben Blöcken zusammengesetzt) ────────────────────── */

/** Pro Locale eine Seite aus einer Block-Liste. */
function pageOf(build: (locale: FrontendLocale) => PlankopfPage): ByLocale<PlankopfPage> {
  return { de: build('de'), en: build('en') };
}

/**
 * `/de`, `/en` im Launch-Zustand (ohne Foto): Einstieg mit Übergangsband,
 * Systemkarte (Teaser), Abwägungen, Jenseits der Arbeit. Gesprächsthemen stehen
 * nur auf `/contact`: kein Duplicate Content zwischen Start- und Unterseiten.
 */
export const plankopfStartPage = pageOf((l) => [
  planHeroNoPortrait[l],
  systemMapBlock[l],
  tradeOffsBlock[l],
  beyondWorkBlock[l],
]);

/** Dieselbe Startseite mit Porträt im Band. */
export const plankopfStartPageWithPortrait = pageOf((l) => [
  planHeroWithPortrait[l],
  systemMapBlock[l],
  tradeOffsBlock[l],
  beyondWorkBlock[l],
]);

/** `/architecture`: die Systemkarte voll. */
export const architecturePage = pageOf((l) => [systemMapBlock[l]]);

/** `/principles`: Abwägungen und Gesprächsthemen kurz. */
export const principlesPage = pageOf((l) => [tradeOffsBlock[l], topicMatrixShortBlock[l]]);

/** `/career`: Maßkette der Stationen mit den Referenzen. */
export const careerPage = pageOf((l) => [careerTimelineBlock[l]]);

/** `/contact`: Gesprächsthemen, Kanäle und „Nicht im Angebot“, kein Formular. */
export const contactPage = pageOf((l) => [topicMatrixContactBlock[l], contactChannelsBlock[l]]);

/** Alle Kompositions-Seiten unter ihrem Slug (Tests, Stories). */
export const plankopfPages = {
  start: plankopfStartPage,
  startWithPortrait: plankopfStartPageWithPortrait,
  architecture: architecturePage,
  principles: principlesPage,
  career: careerPage,
  contact: contactPage,
} satisfies Record<string, ByLocale<PlankopfPage>>;

/**
 * CMS-Seitentitel der Unterseiten (`pages.title`). Ohne eigenen Einstiegsblock
 * rendert die öffentliche Seite ihn als `<h1>` (`PageTitleHeader`); die
 * Startseite hat keinen Eintrag, dort trägt `planHero` die H1.
 */
export const plankopfPageTitles = {
  architecture: { de: 'Systemkarte', en: 'System map' },
  principles: { de: 'Arbeitsweise', en: 'Principles' },
  career: { de: 'Werdegang', en: 'Career' },
  contact: { de: 'Austausch', en: 'Contact' },
} satisfies Record<string, ByLocale<string>>;
