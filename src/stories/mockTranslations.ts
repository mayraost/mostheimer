import type { Translation } from '@/payload-types';
import type { ProjectKind } from '@/components/projects/showcaseView';
import type { PreviewCopy } from '@/components/preview/PreviewBlocks';
import type { LayerNames } from '@/lib/layers';
import type { FrontendLocale } from '@/cms/cache/frontend/routes';

/**
 * Fixtures für Storybook.
 *
 * RULE: Komponenten lesen KEINE Texte aus dem Code, sie bekommen sie als
 * Prop/Context aus dem `translations`-Global. Stories müssen also dieselbe
 * Form liefern — hier als typisierte Konstante statt als CMS-Read.
 *
 * Nur die Gruppen, die Komponenten tatsächlich über `getLegacyCopy(...)`
 * anfassen, sind gefüllt; alles andere fällt über die `COPY_KEYS`-Registry in
 * `src/lib/translations.ts` auf den deklarierten Seed zurück. Das heißt: eine
 * fehlende Zeile erzeugt leeren Text, NIE einen Crash — aber eine Story mit
 * leerem Label sieht aus wie ein Bug, deshalb sind die sichtbaren Gruppen
 * ausgeschrieben.
 */

const kindLabels: Record<ProjectKind, string> = {
  experiment: 'Experiment',
  tool: 'Tool',
  product: 'Produkt',
};

export const mockTranslations: Translation = {
  id: 1,
  settings: {
    title: 'Einstellungen',
    themeHeading: 'Erscheinungsbild',
    themeDescription: 'Dunkel, hell oder der Systemeinstellung folgen.',
    fontSizeHeading: 'Schriftgröße',
    fontSizeDescription: 'Größere Schrift für mehr Lesbarkeit.',
    animationsHeading: 'Animationen',
    animationsDescription: 'Bewegung reduzieren oder komplett abschalten.',
  },
  common: {
    system: 'System',
    light: 'Hell',
    dark: 'Dunkel',
    normal: 'Normal',
    large: 'Groß',
    on: 'An',
    off: 'Aus',
    theme: 'Theme',
    settingsButtonAria: 'Einstellungen öffnen',
    menu: 'Menü',
  },
  commandPalette: {
    triggerLabel: 'Suche — Befehlspalette öffnen',
    triggerText: 'Suche',
    title: 'Befehlspalette',
    placeholder: 'Seite oder Abschnitt suchen …',
    searchLabel: 'Suche',
    resultsLabel: 'Ergebnisse',
    emptyLabel: 'Keine Treffer.',
    hintNavigate: 'navigieren',
    hintOpen: 'öffnen',
    resultCount: 'Treffer',
    resultCountPlural: 'Treffer',
    groupPages: 'Seiten',
    groupSections: 'Abschnitte',
  },
  footer: {
    rightsReserved: 'Alle Rechte vorbehalten.',
    eyebrow: '// site',
  },
  cookies: {
    eyebrow: 'Consent',
    title: 'Cookie-Einstellungen',
    description:
      'Wir verwenden ausschließlich notwendige Cookies, solange du nicht ausdrücklich mehr erlaubst.',
    privacyLabel: 'Datenschutz',
    privacyLink: '/de/privacy',
    necessaryLabel: 'Notwendig',
    necessaryDescription: 'Session, Sprache und Consent-Status. Immer aktiv.',
    necessaryBadge: 'Pflicht',
    analyticsLabel: 'Analyse',
    analyticsDescription: 'Anonyme Reichweitenmessung über den Tag Manager.',
    marketingLabel: 'Marketing',
    marketingDescription: 'Conversion-Messung für Kampagnen.',
    rejectAll: 'Nur notwendige',
    saveSelection: 'Auswahl speichern',
    acceptAll: 'Alle akzeptieren',
    settingsLink: 'Cookie-Einstellungen',
  },
  clipboard: {
    copyLabel: 'E-Mail kopieren',
    copiedMessage: 'E-Mail-Adresse kopiert',
    failedMessage: 'Kopieren fehlgeschlagen',
    copiedInline: '[ KOPIERT // 200 OK ]',
  },
  contactActions: {
    callLabel: 'Anrufen',
    githubLabel: 'GitHub',
    linkedinLabel: 'LinkedIn',
    newTabHint: 'öffnet in neuem Tab',
  },
  copy: [
    { key: 'chrome.brandClaim', text: 'Web & Application Architect' },
    { key: 'chrome.footerCredits', text: 'Next.js 16 / Payload 4 / Postgres' },
  ],
};

/**
 * Englisches Pendant für die Locale-Toolbar (`globals.locale = 'en'`).
 * Gleiche Form wie {@link mockTranslations}; die Block-Bundles dazu stehen in
 * `mockCopy.en`.
 */
export const mockTranslationsEn: Translation = {
  id: 2,
  settings: {
    title: 'Settings',
    themeHeading: 'Appearance',
    themeDescription: 'Dark, light or follow the system setting.',
    fontSizeHeading: 'Font size',
    fontSizeDescription: 'Larger text for better readability.',
    animationsHeading: 'Animations',
    animationsDescription: 'Reduce motion or turn it off completely.',
  },
  common: {
    system: 'System',
    light: 'Light',
    dark: 'Dark',
    normal: 'Normal',
    large: 'Large',
    on: 'On',
    off: 'Off',
    theme: 'Theme',
    settingsButtonAria: 'Open settings',
    menu: 'Menu',
  },
  commandPalette: {
    triggerLabel: 'Search — open command palette',
    triggerText: 'Search',
    title: 'Command palette',
    placeholder: 'Search pages or sections …',
    searchLabel: 'Search',
    resultsLabel: 'Results',
    emptyLabel: 'No results.',
    hintNavigate: 'navigate',
    hintOpen: 'open',
    resultCount: 'result',
    resultCountPlural: 'results',
    groupPages: 'Pages',
    groupSections: 'Sections',
  },
  footer: {
    rightsReserved: 'All rights reserved.',
    eyebrow: '// site',
  },
  cookies: {
    eyebrow: 'Consent',
    title: 'Cookie settings',
    description:
      'We only use necessary cookies unless you explicitly allow more. You can change this at any time.',
    privacyLabel: 'Privacy',
    privacyLink: '/en/privacy',
    necessaryLabel: 'Necessary',
    necessaryDescription: 'Session, language and consent state. Always on.',
    necessaryBadge: 'Required',
    analyticsLabel: 'Analytics',
    analyticsDescription: 'Anonymous reach measurement through the tag manager.',
    marketingLabel: 'Marketing',
    marketingDescription: 'Conversion measurement for campaigns.',
    rejectAll: 'Only necessary',
    saveSelection: 'Save selection',
    acceptAll: 'Accept all',
    settingsLink: 'Cookie settings',
  },
  clipboard: {
    copyLabel: 'Copy email',
    copiedMessage: 'Email address copied',
    failedMessage: 'Copy failed',
    copiedInline: '[ COPIED // 200 OK ]',
  },
  contactActions: {
    callLabel: 'Call',
    githubLabel: 'GitHub',
    linkedinLabel: 'LinkedIn',
    newTabHint: 'opens in a new tab',
  },
  copy: [
    { key: 'chrome.brandClaim', text: 'Web & Application Architect' },
    { key: 'chrome.footerCredits', text: 'Next.js 16 / Payload 4 / Postgres' },
  ],
};

/**
 * Copy-Bundles der Content-Blöcke (`blocks.*`), je Locale. Die Blöcke sind reine
 * Renderer und bekommen ihre Labels als Prop — die Stories reichen dieses
 * Objekt durch: `mockCopy.de.hero`, `mockCopy.en.planHero` …
 *
 * Form = {@link PreviewCopy} ohne die zwei Gruppen, die `mockCopy` nicht führt
 * (`status`, `imageText` — kommen über die Registry, siehe
 * `fixtures/features.ts` → `previewCopy`). Die Typen der Plankopf-Bundles
 * stammen aus `translationBundles.server.ts` und sind damit exakt die Form,
 * die die Loader im Betrieb liefern.
 *
 * Die englischen Werte sind die Registry-Seeds (`COPY_KEYS`), die deutschen
 * die Entwürfe, die Gate 3 per MCP als `translations.copy` setzt.
 */
export type MockBlockCopy = Omit<PreviewCopy, 'status' | 'imageText'>;

/** Schichtnamen sind in beiden Sprachen gleich (Eigennamen der Schichten). */
const layerNames: LayerNames = {
  edge: 'Edge',
  app: 'App / BFF',
  core: 'Core / CMS',
  data: 'Data / State',
};

const kindLabelsEn: Record<ProjectKind, string> = {
  experiment: 'Experiment',
  tool: 'Tool',
  product: 'Product',
};

const mockCopyDe: MockBlockCopy = {
  hero: {
    roleBadge: 'web & application architect',
    levelBadge: 'Senior-Level FullStack',
    modeBadge: 'remote · DE',
    locationBadge: 'Vor den Toren Hamburgs',
    portraitName: 'Mayra Ostheimer',
    portraitMonogram: 'MO',
    stackLabel: 'Stack',
    stackItems: [{ item: 'TypeScript' }, { item: 'Next.js' }, { item: 'Postgres' }],
    metrics: [
      { label: 'Erfahrung', value: '~10 yrs' },
      { label: 'Architektur', value: 'composable' },
      { label: 'Standort', value: 'remote (DE)' },
      { label: 'Antwort', value: '< 24 h' },
    ],
  },
  bento: {
    pillarPrefix: 'Säule',
    featuredLabel: 'Featured',
    eyebrow: 'Architektur',
    pillarSingular: 'Säule',
    pillarPlural: 'Säulen',
    architectureChip: 'Architektur',
    composableChip: 'composable',
  },
  skillset: {
    eyebrow: 'Skillset',
    itemPrefix: 'Skill',
  },
  callToAction: {
    eyebrowPrimary: 'Projekt starten',
    eyebrowSecondary: 'Zusammenarbeit',
    responseNote: 'Antwort in der Regel innerhalb von 24 Stunden.',
  },
  caseStudy: {
    eyebrow: 'Case Study',
    periodLabel: 'Zeitraum',
    roleLabel: 'Rolle',
    contextLabel: 'Kontext',
    solutionLabel: 'Lösung',
    impactLabel: 'Wirkung',
    tagsLabel: 'Tags',
    linkSrLabel: 'Case Study öffnen',
    linkFallbackLabel: 'Mehr lesen',
    impactEyebrow: 'Impact',
  },
  timeline: {
    stationSingular: 'Station',
    stationPlural: 'Stationen',
    emptyPeriod: 'Zeitraum folgt',
    referencesLabel: 'Referenzen',
    layerMarkerLabel: 'Berührte Schichten',
    layerNames,
  },
  techRadar: {
    tierCore: 'Core',
    tierProven: 'Proven',
    tierFocus: 'Focus',
    entriesSingular: 'Eintrag',
    entriesPlural: 'Einträge',
    quadrantPrefix: 'Quadrant',
  },
  architecture: {
    defaultSectionLabel: 'Architektur',
    layerSingular: 'Layer',
    layerPlural: 'Layer',
    tablistAria: 'Architektur-Layer',
    stackLabel: 'Stack',
  },
  projectShowcase: {
    eyebrow: 'Projekte',
    countSingular: 'Projekt',
    countPlural: 'Projekte',
    featuredLabel: 'Featured',
    detailLabel: 'Details',
    liveLabel: 'Live',
    githubLabel: 'Code',
    stackLabel: 'Stack',
    newTabHint: 'öffnet in neuem Tab',
    emptyLabel: 'Keine Projekte in dieser Auswahl.',
    paginationAria: 'Seiten',
    prevLabel: 'Zurück',
    nextLabel: 'Weiter',
    pageLabel: 'Seite',
    ofLabel: 'von',
    kindLabels,
    filterLabel: 'Filter',
    filterAll: 'Alle',
    filterEmpty: 'Kein Projekt mit diesem Tag.',
    filterResultCountSingular: 'Projekt',
    filterResultCountPlural: 'Projekte',
  },
  projectDetail: {
    eyebrow: 'Projekt',
    contextLabel: 'Kontext',
    approachLabel: 'Vorgehen',
    learningsLabel: 'Learnings',
    outcomeLabel: 'Ergebnis',
    stackLabel: 'Stack',
    tagsLabel: 'Tags',
    liveCta: 'Live ansehen',
    githubCta: 'Code ansehen',
    storybookCta: 'Komponenten-Doku',
    backToList: 'Zurück zur Übersicht',
    noCover: 'Kein Cover',
    empty: 'Für dieses Projekt ist noch kein Text hinterlegt.',
    newTabHint: 'öffnet in neuem Tab',
    kindLabels,
  },
  planHero: {
    layerNames,
    layerIndexLabel: 'Schichten',
    layerIndexHint: 'Vier Schichten, eine Anfrage. Jede führt zu ihrem Beleg.',
    planHeaderLabel: 'Plankopf',
    requestLineLabel: 'Eine Anfrage, von oben nach unten',
  },
  systemMap: {
    layerNames,
    layerLabel: 'Schicht',
    evidenceLabel: 'Beleg von dieser Website',
    keyboardHint: 'Pfeiltasten wechseln die Schicht.',
    listLabel: 'Alle Schichten',
  },
  tradeOffs: {
    levelGroupLabel: 'Perspektive',
    levelCode: 'Im Code',
    levelTeam: 'Im Team',
    stanceLabel: 'Haltung',
    changeMindLabel: 'Was mich umstimmt',
    pairLabel: 'Abwägung',
  },
  beyondWork: {
    triggerLabel: 'Auslöser',
    conditionLabel: 'Bedingung',
    actionLabel: 'Aktion',
    fallbackLabel: 'Rückfall',
    flowLabel: 'Ablauf von links nach rechts, mit Rückfallpfad',
  },
  topicMatrix: {
    offeredLabel: 'Darüber reden wir gern',
    notOfferedLabel: 'Nicht im Angebot',
  },
};

const mockCopyEn: MockBlockCopy = {
  hero: {
    roleBadge: 'web & application architect',
    levelBadge: 'Senior-Level FullStack',
    modeBadge: 'remote · DE',
    locationBadge: 'Outside Hamburg',
    portraitName: 'Mayra Ostheimer',
    portraitMonogram: 'MO',
    stackLabel: 'stack',
    stackItems: [{ item: 'TypeScript' }, { item: 'Next.js' }, { item: 'Postgres' }],
    metrics: [
      { label: 'Experience', value: '~10 yrs' },
      { label: 'Focus', value: 'composable' },
      { label: 'Mode', value: 'remote (DE)' },
      { label: 'Response', value: '< 24 h' },
    ],
  },
  bento: {
    pillarPrefix: 'Pillar',
    featuredLabel: 'Featured',
    eyebrow: 'Architecture approach',
    pillarSingular: 'pillar',
    pillarPlural: 'pillars',
    architectureChip: 'System architecture',
    composableChip: 'composable',
  },
  skillset: {
    eyebrow: 'skillset',
    itemPrefix: 'skill',
  },
  callToAction: {
    eyebrowPrimary: 'call to action',
    eyebrowSecondary: 'next step',
    responseNote: 'Usually answered within 24 hours',
  },
  caseStudy: {
    eyebrow: 'case study',
    periodLabel: 'period',
    roleLabel: 'role',
    contextLabel: 'Context',
    solutionLabel: 'Architecture',
    impactLabel: 'Impact',
    tagsLabel: 'context',
    linkSrLabel: 'Reference link',
    linkFallbackLabel: 'Link',
    impactEyebrow: 'impact',
  },
  timeline: {
    stationSingular: 'station',
    stationPlural: 'stations',
    emptyPeriod: '—',
    referencesLabel: 'References',
    layerMarkerLabel: 'Layers touched',
    layerNames,
  },
  techRadar: {
    tierCore: 'core',
    tierProven: 'proven',
    tierFocus: 'focus',
    entriesSingular: 'entry',
    entriesPlural: 'entries',
    quadrantPrefix: 'q',
  },
  architecture: {
    defaultSectionLabel: 'Architecture',
    layerSingular: 'layer',
    layerPlural: 'layers',
    tablistAria: 'Architecture layers',
    stackLabel: 'stack',
  },
  projectShowcase: {
    eyebrow: 'projects',
    countSingular: 'project',
    countPlural: 'projects',
    featuredLabel: 'Featured',
    detailLabel: 'Case study',
    liveLabel: 'Live',
    githubLabel: 'GitHub',
    stackLabel: 'Stack',
    newTabHint: '(opens in a new tab)',
    emptyLabel: 'No projects published yet.',
    paginationAria: 'Project pagination',
    prevLabel: 'Previous',
    nextLabel: 'Next',
    pageLabel: 'Page',
    ofLabel: 'of',
    kindLabels: kindLabelsEn,
    filterLabel: 'Filter by tag',
    filterAll: 'All',
    filterEmpty: 'No projects with this tag yet.',
    filterResultCountSingular: '{count} project',
    filterResultCountPlural: '{count} projects',
  },
  projectDetail: {
    eyebrow: 'case study',
    contextLabel: 'Context',
    approachLabel: 'How it was built',
    learningsLabel: 'What I learned',
    outcomeLabel: 'Outcome',
    stackLabel: 'Stack',
    tagsLabel: 'Tags',
    liveCta: 'Open live demo',
    githubCta: 'View source on GitHub',
    storybookCta: 'Component documentation',
    backToList: 'All projects',
    noCover: '[ screenshot ]',
    empty: 'This project is being documented.',
    newTabHint: '(opens in a new tab)',
    kindLabels: kindLabelsEn,
  },
  planHero: {
    layerNames,
    layerIndexLabel: 'Layers',
    layerIndexHint: 'Four layers, one request. Each one links to its evidence.',
    planHeaderLabel: 'Plan header',
    requestLineLabel: 'One request, top to bottom',
  },
  systemMap: {
    layerNames,
    layerLabel: 'Layer',
    evidenceLabel: 'Evidence from this site',
    keyboardHint: 'Arrow keys switch layers.',
    listLabel: 'All layers',
  },
  tradeOffs: {
    levelGroupLabel: 'Perspective',
    levelCode: 'In code',
    levelTeam: 'In the team',
    stanceLabel: 'Position',
    changeMindLabel: 'What would change my mind',
    pairLabel: 'Trade-off',
  },
  beyondWork: {
    triggerLabel: 'Trigger',
    conditionLabel: 'Condition',
    actionLabel: 'Action',
    fallbackLabel: 'Fallback',
    flowLabel: 'Flow, left to right, with a fallback path',
  },
  topicMatrix: {
    offeredLabel: 'Happy to talk about',
    notOfferedLabel: 'Not on offer',
  },
};

export const mockCopy: Record<FrontendLocale, MockBlockCopy> = {
  de: mockCopyDe,
  en: mockCopyEn,
};
