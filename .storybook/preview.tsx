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

  initialGlobals: { theme: 'light' },

  globalTypes: {
    theme: {
      description:
        'Design-Tokens: Tag (:root/.light, Default) oder Nachtausgabe (.dark) auf <html>',
      toolbar: {
        title: 'Theme',
        icon: 'circlehollow',
        items: [
          { value: 'light', title: 'Tag', icon: 'sun' },
          { value: 'dark', title: 'Nachtausgabe', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },

  parameters: {
    // Der Decorator padded selbst — Storybook soll keinen zweiten Rahmen legen.
    layout: 'fullscreen',
    backgrounds: {
      default: 'light',
      options: {
        light: { name: 'Tag (App-Default)', value: '#eeefea' },
        dark: { name: 'Nachtausgabe', value: '#10161a' },
      },
    },
    controls: { expanded: true },
  },
};

export default preview;
