import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { Header } from './Header';
import {
  brandFixture,
  chromeCopyDe,
  chromeCopyEn,
  commandItemsFixture,
  commandItemsFixtureEn,
  navFixture,
  navFixtureEn,
} from '@/stories/fixtures/chrome';

/**
 * Site-Header (Client-Komponente): Lockup, Desktop-Navigation (vier Themen +
 * abgesetzter „Austausch“), Command-Palette, Sprachwechsel, Theme/Settings und
 * — unterhalb der Desktop-Grenze — der Burger.
 *
 * Drei Dinge, die die Story-Umgebung liefern muss:
 *
 * 1. `nextjs.appDirectory: true` — `CommandPalette` ruft `useRouter()`, das
 *    ohne App-Router-Context wirft. Der Router-Decorator des Frameworks baut
 *    ihn aus `parameters.nextjs`.
 * 2. `parameters.nextjs.navigation.pathname` — `usePathname()` speist den
 *    Sprachwechsel-Link und (im Drawer) den aktiven Eintrag.
 * 3. `TranslationsProvider` — global im Preview (`withTranslations`), weil
 *    Theme-/Menü-Labels aus `translations.common` kommen.
 *
 * Der Drawer hängt in einem Portal an `<body>` (sticky-Header + `fixed` wäre
 * sonst am 64px-Band geklippt) — er erscheint deshalb NEBEN dem Story-Rahmen,
 * nicht darin. Die Zustände stehen in `Chrome/MobileNavPortal`.
 */
const meta = {
  title: 'Chrome/Header',
  component: Header,
  tags: ['autodocs'],
  parameters: {
    // Volle Breite (kein `appShell.maxWidth`): die Leiste selbst begrenzt auf
    // 80rem Inhalt, wie die Plankopf-Blöcke — so misst die Story den echten
    // Platz der Desktop-Navigation ab `xl`.
    nextjs: { appDirectory: true, navigation: { pathname: '/de' } },
    docs: {
      description: {
        component:
          'Sticky Site-Header mit Brand-Lockup, Desktop-Navigation, ⌘K-Palette und Sprachwechsel. Ab `xl` stehen die vier Themen und — hinter einer Haarlinie abgesetzt — „Austausch“ (erkannt am Ziel `/<locale>/contact`, nicht an der Position) in der Leiste, dazu Theme und Settings inline; darunter liegt alles im Burger-Drawer (`MobileNavPortal`). Aktiver Menüpunkt: `aria-current="page"`, 2px `signal`-Unterstreichung und Halbfett. Der Header komprimiert ab 24px Scroll (`data-header-compact`) — das ist Scroll-Verhalten, kein Story-Arg.',
      },
    },
  },
  args: {
    locale: 'de',
    navLinks: navFixture,
    commandItems: commandItemsFixture,
    copy: chromeCopyDe,
    brandName: brandFixture.name,
  },
  argTypes: {
    locale: { control: 'inline-radio', options: ['de', 'en'] },
    brandName: { control: 'text' },
    navLinks: { control: 'object' },
    commandItems: { control: 'object' },
    copy: { control: 'object' },
  },
} satisfies Meta<typeof Header>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Desktop-Breite, deutsch, Startseite (kein Menüpunkt aktiv — „Start“ ist das Lockup). */
export const Default: Story = {};

/** Aktiver Menüpunkt: `/de/architecture` → „Systemkarte“ mit `signal`-Linie + Halbfett. */
export const ActiveLink: Story = {
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/de/architecture' } },
  },
};

/** Unterseite einer Rubrik: `/de/projects/<slug>` hält „Projekte“ aktiv (Präfix-Regel). */
export const ActiveNested: Story = {
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/de/projects/plankopf' } },
  },
};

/** „Austausch“ aktiv: der abgesetzte Link trägt denselben Aktivzustand. */
export const ActiveExchange: Story = {
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/de/contact' } },
  },
};

/** Nachtausgabe mit aktivem Menüpunkt (`signal` = `#FF6A55`). */
export const Nachtausgabe: Story = {
  globals: { theme: 'dark' },
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/de/principles' } },
  },
};

/** Unter `xl`: Navigation, Theme und Settings wandern in den Drawer, die Leiste bleibt einzeilig. */
export const Mobile: Story = {
  globals: { viewport: { value: 'mobile2' } },
};

/**
 * Kein `navigation`-Content: die Leiste bleibt vollständig, ohne leere
 * Navigation (kein `<nav>`-Landmark ohne Einträge), der Drawer ist leer.
 */
export const EmptyNav: Story = {
  args: { navLinks: [] },
};

/** Englische Locale: Labels, Copy und Sprachwechsel-Ziel drehen mit. */
export const En: Story = {
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/en/career' } },
  },
  args: {
    locale: 'en',
    navLinks: navFixtureEn,
    commandItems: commandItemsFixtureEn,
    copy: chromeCopyEn,
  },
};

/**
 * `html.large-font` (Einstellungsseite, 18px Wurzelgröße) über den
 * Toolbar-Global: die Desktop-Leiste darf bei `xl` (1280px) nicht umbrechen
 * oder überlaufen.
 */
export const LargeFont: Story = {
  globals: { fontSize: 'large' },
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/de/career' } },
  },
};
