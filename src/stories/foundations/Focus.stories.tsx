import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useSyncExternalStore } from 'react';

/**
 * Fokus-Ring (Plankopf): 2 px `sea`, 3 px Abstand außen, nie innen, nie rot,
 * ohne Radius. Die Regel lebt AUSSCHLIESSLICH als `:focus-visible` in
 * `src/app/globals.css`.
 *
 * „Alle Zustände“ soll mehrere Elemente gleichzeitig fokussiert zeigen — das
 * kann der Browser nicht (es gibt nur einen Fokus). Statt die Werte hier zu
 * kopieren, liest die Story die echte `:focus-visible`-Regel aus den geladenen
 * Stylesheets und spiegelt ihren Deklarationsblock auf `[data-force-focus]`.
 * Ändert sich die Regel in `globals.css`, zieht die Story automatisch nach.
 */

/** Sucht die `:focus-visible`-Regel rekursiv (sie liegt in `@layer base`). */
function findFocusRule(rules: CSSRuleList): CSSStyleRule | null {
  for (const rule of Array.from(rules)) {
    if (rule instanceof CSSStyleRule && rule.selectorText === ':focus-visible') return rule;
    if ('cssRules' in rule && rule.cssRules instanceof CSSRuleList) {
      const nested = findFocusRule(rule.cssRules);
      if (nested) return nested;
    }
  }
  return null;
}

function readFocusDeclarations(): string {
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue; // Fremd-Stylesheet (Google Fonts): nicht lesbar, nicht relevant.
    }
    const rule = findFocusRule(rules);
    if (rule) return rule.style.cssText;
  }
  return '';
}

const subscribeNever = () => () => {};

function FocusStates({ forceFocus }: { forceFocus: boolean }) {
  const declarations = useSyncExternalStore(subscribeNever, readFocusDeclarations, () => '');
  const force = forceFocus ? '' : undefined;

  return (
    <div className="focus-demo flex flex-col gap-8">
      {forceFocus && declarations ? (
        <style>{`.focus-demo [data-force-focus] { ${declarations} }`}</style>
      ) : null}

      <div className="flex flex-col gap-2">
        <p className="text-base text-foreground">
          Regel: 2 px <code>sea</code>, 3 px Abstand nach außen, kein Radius. Quelle:{' '}
          <code className="font-mono text-sm">:focus-visible</code> in{' '}
          <code className="font-mono text-sm">globals.css</code>:
        </p>
        <pre className="overflow-x-auto border border-line bg-sheet px-3 py-2 font-mono text-sm whitespace-pre text-foreground">
          <code>{declarations || '…'}</code>
        </pre>
      </div>

      <div className="flex flex-wrap items-center gap-10">
        <a href="#fokus" data-force-focus={force} className="text-sea underline underline-offset-4">
          Textlink
        </a>

        <button
          type="button"
          data-force-focus={force}
          className="border border-line-2 bg-sheet px-5 py-3 font-semibold text-foreground"
        >
          Button sheet
        </button>

        <button
          type="button"
          data-force-focus={force}
          className="bg-ink px-5 py-3 font-semibold text-paper"
        >
          Button ink
        </button>

        <label className="flex flex-col gap-2 text-sm text-foreground">
          E-Mail
          <input
            type="email"
            data-force-focus={force}
            placeholder="name@example.com"
            className="border border-line-2 bg-sheet px-3 py-2 text-base text-foreground placeholder:text-slate"
          />
        </label>
      </div>

      <p className="text-sm text-muted-foreground">
        Mit „Fokus erzwingen“ aus: Tab drücken, um den echten Fokus-Ring zu sehen.
      </p>
    </div>
  );
}

const meta = {
  title: 'Foundations/Focus',
  component: FocusStates,
  tags: ['autodocs'],
  args: { forceFocus: true },
  argTypes: { forceFocus: { control: 'boolean', name: 'Fokus erzwingen' } },
  parameters: {
    appShell: { maxWidth: '5xl' },
    docs: {
      description: {
        component:
          'Fokus-Ring auf Link, Button auf `sheet`, Button auf `ink` und Eingabefeld. „Fokus erzwingen“ spiegelt die echte `:focus-visible`-Regel aus `globals.css` auf alle Elemente gleichzeitig; ausgeschaltet zeigt Tab den nativen Zustand.',
      },
    },
  },
} satisfies Meta<typeof FocusStates>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Alle Elemente gleichzeitig im Fokus-Zustand. */
export const AlleZustaende: Story = { name: 'Alle Zustände', args: { forceFocus: true } };

/** Nativ: Fokus per Tastatur. */
export const Interaktiv: Story = { args: { forceFocus: false } };
