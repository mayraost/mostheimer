import type { Preview } from '@storybook/nextjs-vite';
import '../src/app/globals.css';
import './preview.css';
import { withAppShell, withTheme, withTranslations } from './decorators';

/**
 * Globale Preview-Konfiguration — Konvention für ALLE Stories im Repo.
 *
 * `tags: ['autodocs']` global: jede Story-Datei bekommt automatisch eine
 * Docs-Seite (in Storybook 10 ist Autodocs ein Tag, kein `docs.autodocs`-Flag
 * in `main.ts` mehr). Wer sie nicht will, setzt `tags: ['!autodocs']`.
 */
const preview: Preview = {
  tags: ['autodocs'],

  // Theme außen (Tokens + SettingsProvider), Layout innen.
  decorators: [withTheme, withTranslations, withAppShell],

  initialGlobals: { theme: 'light', locale: 'de', fontSize: 'normal', motion: 'on' },

  globalTypes: {
    theme: {
      description:
        'Design-Tokens: Tag (:root/.light, Default), Nachtausgabe (.dark) oder System auf <html>',
      toolbar: {
        title: 'Theme',
        icon: 'circlehollow',
        items: [
          { value: 'light', title: 'Tag', icon: 'sun' },
          { value: 'dark', title: 'Nachtausgabe', icon: 'moon' },
          { value: 'system', title: 'System', icon: 'browser' },
        ],
        dynamicTitle: true,
      },
    },
    locale: {
      description: 'Sprache: Translations-Context (withTranslations) und <html lang>',
      toolbar: {
        title: 'Locale',
        icon: 'globe',
        items: [
          { value: 'de', title: 'de' },
          { value: 'en', title: 'en' },
        ],
        dynamicTitle: true,
      },
    },
    fontSize: {
      description: 'Schriftgröße: normal oder html.large-font',
      toolbar: {
        title: 'Schrift',
        icon: 'paragraph',
        items: [
          { value: 'normal', title: 'normal' },
          { value: 'large', title: 'large-font' },
        ],
        dynamicTitle: true,
      },
    },
    motion: {
      description:
        'Motion-Guardrail: an = html.motion-assets, aus = no-animations auf <html> und <body>',
      toolbar: {
        title: 'Motion',
        icon: 'play',
        items: [
          { value: 'on', title: 'Motion an' },
          { value: 'off', title: 'Motion aus' },
        ],
        dynamicTitle: true,
      },
    },
  },

  parameters: {
    // Der Decorator padded selbst — Storybook soll keinen zweiten Rahmen legen.
    layout: 'fullscreen',
    // Hintergrund kommt aus den Tokens (`withTheme` → `bg-background`) und
    // schaltet mit dem Theme. Das Backgrounds-Tool wäre eine zweite Quelle mit
    // festen Hex-Werten, die beim Theme-Wechsel nicht mitzieht.
    backgrounds: { disable: true },
    controls: { expanded: true },
  },
};

export default preview;
