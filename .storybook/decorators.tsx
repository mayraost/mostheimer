'use client';

import type { Decorator } from '@storybook/nextjs-vite';
import { useEffect, useSyncExternalStore } from 'react';
import { SettingsProvider } from '@/components/SettingsProvider';
import { TranslationsProvider } from '@/components/TranslationsProvider';
import { mockTranslations, mockTranslationsEn } from '@/stories/mockTranslations';

/**
 * Globale Decorators — die EINE Stelle, an der Stories ihre Umgebung bekommen.
 * Jede Story läuft in diesem Stack; Story-Autoren wrappen NICHT selbst.
 *
 * Reihenfolge in `.storybook/preview.tsx`: [withTheme, withTranslations,
 * withAppShell] — Theme außen, Layout innen.
 *
 * Toolbar-Globals (Defaults in `preview.tsx`):
 * - `theme`    `light` (Tag) | `dark` (Nachtausgabe) | `system`
 * - `locale`   `de` | `en` → {@link withTranslations}
 * - `fontSize` `normal` | `large` → `html.large-font`
 * - `motion`   `on` | `off` → `html.motion-assets` bzw. `no-animations` auf
 *              `<html>` UND `<body>` (dieselben Klassen wie `motionEnabled()`)
 */

export type StoryTheme = 'dark' | 'light';
export type StoryThemeChoice = StoryTheme | 'system';
export type StoryFontSize = 'normal' | 'large';
export type StoryMotion = 'on' | 'off';
export type StoryLocale = 'de' | 'en';

type StoryGlobals = {
  theme?: string;
  locale?: string;
  fontSize?: string;
  motion?: string;
};

const DARK_QUERY = '(prefers-color-scheme: dark)';

/** OS-Farbschema als Store: `system` folgt einem Wechsel live (nicht nur beim Mount). */
function subscribeColorScheme(onChange: () => void) {
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function useOsPrefersDark(): boolean {
  return useSyncExternalStore(
    subscribeColorScheme,
    () => window.matchMedia(DARK_QUERY).matches,
    () => false,
  );
}

/** Schreibt einen `localStorage`-Wert nur, wenn er sich ändert (Render-Phase, idempotent). */
function prime(key: string, value: string) {
  if (typeof window !== 'undefined' && window.localStorage.getItem(key) !== value) {
    window.localStorage.setItem(key, value);
  }
}

/**
 * Theme-Scope.
 *
 * `SettingsProvider` ist die App-Wahrheit für Theme/Schriftgröße/Animationen
 * und setzt die Klassen auf `<html>` (+ `no-animations` auf `<body>`). Er liest
 * die Wahl beim Mount aus `localStorage` — deshalb primen wir die drei Werte
 * hier und remounten den Provider über `key`, statt danach gegen ihn
 * anzukämpfen. Zusätzlich trägt der Wrapper die Theme-Klasse selbst:
 * `.dark`/`.light` sind normale Klassen-Selektoren, die Tokens gelten also schon
 * beim ersten Paint für den gesamten Story-Teilbaum.
 */
function ThemeFrame({
  choice,
  fontSize,
  motion,
  children,
}: {
  choice: StoryThemeChoice;
  fontSize: StoryFontSize;
  motion: StoryMotion;
  children: React.ReactNode;
}) {
  prime('theme', choice);
  prime('fontSize', fontSize);
  prime('animations', motion);
  const osDark = useOsPrefersDark();
  const theme: StoryTheme = choice === 'system' ? (osDark ? 'dark' : 'light') : choice;

  /**
   * BEWUSST redundant zum `SettingsProvider`, der dieselben Klassen nach seinem
   * Mount setzt: hier greifen sie schon im ersten Commit (kein Flackern beim
   * Toolbar-Wechsel), und `system` folgt OS-Wechseln, auf die der Provider
   * nicht hört. Beide schreiben dieselben Werte, es gibt keinen Konflikt.
   */
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    root.classList.toggle('large-font', fontSize === 'large');
    root.classList.toggle('no-animations', motion === 'off');
    root.classList.toggle('motion-assets', motion === 'on');
    document.body.classList.toggle('no-animations', motion === 'off');
  }, [theme, fontSize, motion]);

  return (
    <SettingsProvider key={`${choice}-${fontSize}-${motion}`}>
      <div className={`${theme} bg-background text-foreground font-body min-h-screen`}>
        {children}
      </div>
    </SettingsProvider>
  );
}

/** Toolbar → Design-Tokens, Schriftgröße, Motion. Defaults: Tag, normal, an. */
export const withTheme: Decorator = (Story, context) => {
  const globals = context.globals as StoryGlobals;
  const choice: StoryThemeChoice =
    globals.theme === 'dark' || globals.theme === 'system' ? globals.theme : 'light';
  const fontSize: StoryFontSize = globals.fontSize === 'large' ? 'large' : 'normal';
  const motion: StoryMotion = globals.motion === 'off' ? 'off' : 'on';

  return (
    <ThemeFrame choice={choice} fontSize={fontSize} motion={motion}>
      <Story />
    </ThemeFrame>
  );
};

/** Setzt `<html lang>` passend zur Locale-Toolbar (Screenreader, Silbentrennung). */
function LangSync({ locale }: { locale: StoryLocale }) {
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return null;
}

/**
 * `TranslationsProvider` mit Fixture, gespeist von der Locale-Toolbar.
 *
 * Pflicht für jede Komponente, die `useTranslations()`/`useTranslationsOrNull()`
 * nutzt (CopyButton, CookieConsent, Header, KeyFactActionButton, Settings-Seite
 * …). `useTranslations()` wirft ohne Provider — eine Story ohne diesen
 * Decorator crasht also sofort und sichtbar.
 *
 * Die Locale steuert nur den Context (`mockTranslations`/`mockTranslationsEn`)
 * und `<html lang>`. Block-Copy (`mockCopy`) kommt weiter als Prop aus der
 * Story — die englischen Block-Bundles folgen mit den Plankopf-Blöcken (Gate 2).
 */
export const withTranslations: Decorator = (Story, context) => {
  const globals = context.globals as StoryGlobals;
  const locale: StoryLocale = globals.locale === 'en' ? 'en' : 'de';

  return (
    <TranslationsProvider translations={locale === 'en' ? mockTranslationsEn : mockTranslations}>
      <LangSync locale={locale} />
      <Story />
    </TranslationsProvider>
  );
};

/**
 * Erlaubte `max-w-*`-Klassen als Literale: Tailwind v4 scannt Quelltext nach
 * vollständigen Klassennamen, ein interpoliertes `max-w-${x}` erzeugt KEIN CSS.
 */
const MAX_WIDTH: Record<string, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
  '4xl': 'max-w-4xl',
  '5xl': 'max-w-5xl',
  '6xl': 'max-w-6xl',
  '7xl': 'max-w-7xl',
};

/**
 * Layout-Rahmen. `parameters: { layout: 'fullscreen' }` global, damit dieser
 * Wrapper der einzige ist, der einrückt.
 *
 * Breite pro Story steuerbar: `parameters: { appShell: { maxWidth: '4xl' } }`
 * (Schlüssel aus {@link MAX_WIDTH}). Ohne Angabe: volle Breite.
 */
export const withAppShell: Decorator = (Story, context) => {
  const shell = context.parameters.appShell as { maxWidth?: string } | undefined;
  const widthClass = shell?.maxWidth
    ? `mx-auto w-full ${MAX_WIDTH[shell.maxWidth] ?? ''}`
    : 'w-full';

  return (
    <div className={`bg-background p-6 text-foreground ${widthClass}`}>
      <Story />
    </div>
  );
};
