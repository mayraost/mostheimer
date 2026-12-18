'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Command, CornerDownLeft } from 'lucide-react';
import { useTranslations } from '../TranslationsProvider';

export type CommandItem = {
  /** Stable id (page slug plus optional anchor). */
  id: string;
  /** Display label, e.g. "System map". */
  label: string;
  /** Target path without locale, e.g. "/architecture" or "#architektur". */
  href: string;
  /** Group in the result list. */
  group: string;
  /** Optional search terms (synonyms, German and English). */
  keywords?: string[];
};

/**
 * Command palette (⌘K / Ctrl+K).
 *
 * A11y contract:
 * - `role="dialog" aria-modal="true"` labelled by the title.
 * - Focus moves into the search field on open and returns to the trigger on
 *   close.
 * - Focus trap: Tab/Shift+Tab cycle within the dialog.
 * - ↑/↓ move the active option (`aria-activedescendant`), Enter opens, Esc
 *   closes; the result count is announced via `aria-live="polite"`.
 * - The dialog exists in the DOM only while open, so there is no offscreen
 *   focus and no layout overflow.
 */
const isSubsequence = (needle: string, haystack: string): boolean => {
  if (!needle) return true;
  let i = 0;
  for (let j = 0; j < haystack.length && i < needle.length; j += 1) {
    if (haystack[j] === needle[i]) i += 1;
  }
  return i === needle.length;
};

export function CommandPalette({ locale, items }: { locale: string; items: CommandItem[] }) {
  const router = useRouter();
  const t = useTranslations().commandPalette;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<Element | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    setQuery('');
    setActiveIndex(0);
    const trigger = triggerRef.current as HTMLElement | null;
    trigger?.focus?.();
  }, []);

  const openPalette = useCallback(() => {
    triggerRef.current = document.activeElement;
    setOpen(true);
  }, []);

  // Global shortcuts: ⌘K / Ctrl+K toggles; "/" only opens outside input fields
  // so typing in a form never steals focus.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isCommandK = event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey);
      if (isCommandK) {
        event.preventDefault();
        setOpen((prev) => {
          if (!prev) triggerRef.current = document.activeElement;
          return !prev;
        });
        return;
      }
      if (event.key === 'Escape') {
        setOpen((prev) => {
          if (prev) {
            const trigger = triggerRef.current as HTMLElement | null;
            trigger?.focus?.();
          }
          return false;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Focus on open plus scroll lock.
  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus());
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items
      .map((item) => {
        const haystack = [item.label, item.group, ...(item.keywords ?? [])].join(' ').toLowerCase();
        const label = item.label.toLowerCase();
        let score = 0;
        if (label.startsWith(q)) score = 3;
        else if (label.includes(q)) score = 2;
        else if (haystack.includes(q)) score = 1;
        else if (isSubsequence(q, haystack)) score = 0.5;
        return { item, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item);
  }, [items, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, CommandItem[]>();
    for (const item of results) {
      const list = map.get(item.group) ?? [];
      list.push(item);
      map.set(item.group, list);
    }
    return [...map.entries()];
  }, [results]);

  // Flat order for the active option (stable across groups).
  const flat = useMemo(() => grouped.flatMap(([, groupItems]) => groupItems), [grouped]);

  // Clamped index without an effect: when the result list shrinks with the
  // query, the active entry stays in range.
  const effectiveIndex = flat.length === 0 ? 0 : Math.min(activeIndex, flat.length - 1);

  const run = useCallback(
    (item: CommandItem) => {
      const isAnchor = item.href.startsWith('#');
      const target = isAnchor ? item.href : `/${locale}${item.href}`;
      close();
      if (isAnchor) {
        // Anchor on the same page: smooth-scroll and move focus (a11y).
        const el = document.querySelector(item.href);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        (el as HTMLElement | null)?.focus?.({ preventScroll: true });
      } else {
        router.push(target);
      }
    },
    [close, locale, router],
  );

  const onListKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (flat.length ? (prev + 1) % flat.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (flat.length ? (prev - 1 + flat.length) % flat.length : 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const item = flat[effectiveIndex];
      if (item) run(item);
    } else if (event.key === 'Tab') {
      // Focus trap: only elements inside the dialog.
      const focusables = dialogRef.current?.querySelectorAll<HTMLElement>(
        'input, button, [href], [tabindex]:not([tabindex="-1"])',
      );
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      }
    }
  };

  // Scroll the active option into view without shifting the page layout.
  useEffect(() => {
    if (!open) return;
    const list = listRef.current;
    const active = list?.querySelector<HTMLElement>('[data-active="true"]');
    active?.scrollIntoView({ block: 'nearest' });
  }, [effectiveIndex, open]);

  return (
    <>
      <button
        type="button"
        onClick={openPalette}
        className="mono-label group hidden h-11 items-center gap-2 border border-line bg-sheet px-3 text-slate transition-colors hover:border-line-2 hover:text-ink md:inline-flex"
        aria-label={t.triggerLabel}
        aria-haspopup="dialog"
      >
        <Search className="h-4 w-4" aria-hidden="true" />
        {/* The visible word only from `2xl`: at `xl` the header row also
            carries the desktop navigation and needs the width. The accessible
            name (`aria-label`) is the same at every size. */}
        <span className="hidden 2xl:inline">{t.triggerText}</span>
        {/* The keycap is decoration: without `aria-hidden` the "K" becomes part
            of the button's accessible name ("SearchK — …"). */}
        <kbd
          aria-hidden="true"
          className="ml-1 inline-flex items-center gap-0.5 border border-line px-1 py-0.5 font-mono text-xs text-slate"
        >
          <Command className="h-2.5 w-2.5" aria-hidden="true" />K
        </kbd>
      </button>

      {/*
       * Mobile trigger. The box MUST match the language switch and the burger
       * beside it (`h-11 w-11`) — at `h-9 w-9` it read as a shrunken button in
       * the same row. The glyph is a step larger than the 16px desktop one
       * because a magnifier carries more internal whitespace than the burger's
       * three lines at the same nominal size.
       */}
      <button
        type="button"
        onClick={openPalette}
        className="flex h-11 w-11 items-center justify-center border border-line bg-sheet text-slate transition-colors hover:border-line-2 hover:text-ink md:hidden"
        aria-label={t.triggerLabel}
        aria-haspopup="dialog"
      >
        <Search className="h-5 w-5" aria-hidden="true" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-start justify-center bg-paper/90 p-4 sm:pt-[12vh]"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="command-palette-title"
            onKeyDown={onListKeyDown}
            className="w-full max-w-xl border border-line-2 bg-sheet"
          >
            <h2 id="command-palette-title" className="sr-only">
              {t.title}
            </h2>

            <div className="flex items-center gap-3 border-b border-line px-4 py-2">
              <Search className="h-4 w-4 shrink-0 text-sea" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActiveIndex(0);
                }}
                placeholder={t.placeholder}
                aria-label={t.searchLabel}
                aria-controls="command-palette-results"
                aria-activedescendant={
                  flat[effectiveIndex] ? `command-option-${flat[effectiveIndex].id}` : undefined
                }
                role="combobox"
                aria-expanded="true"
                aria-autocomplete="list"
                autoComplete="off"
                spellCheck={false}
                className="h-10 w-full bg-transparent font-mono text-sm text-ink placeholder:text-slate"
              />
              <kbd className="mono-label shrink-0 border border-line px-1.5 py-0.5 text-xs text-slate">
                esc
              </kbd>
            </div>

            <p aria-live="polite" className="sr-only">
              {results.length} {t.resultCount}
              {results.length === 1 ? '' : t.resultCountPlural}
            </p>

            {/*
             * ARIA structure: listbox → group (named by its heading) → option.
             * Plain list markup (`ul`/`li`) inside a listbox is not allowed
             * (axe `aria-required-children`/`listitem`), so the containers are
             * role-only `div`s; the empty state lives outside the listbox.
             */}
            {grouped.length === 0 && (
              <p className="mono-label px-3 py-6 text-center text-slate">{t.emptyLabel}</p>
            )}
            <div
              ref={listRef}
              id="command-palette-results"
              role="listbox"
              aria-label={t.resultsLabel}
              className="max-h-[min(60vh,28rem)] overflow-y-auto p-2 empty:hidden"
            >
              {grouped.map(([group, groupItems]) => (
                <div key={group} role="group" aria-labelledby={`command-group-${group}`}>
                  <p id={`command-group-${group}`} className="mono-label px-3 pb-1 pt-3 text-slate">
                    {group === 'pages' ? t.groupPages : t.groupSections}
                  </p>
                  {groupItems.map((item) => {
                    const index = flat.indexOf(item);
                    const active = index === effectiveIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        id={`command-option-${item.id}`}
                        role="option"
                        aria-selected={active}
                        data-active={active}
                        tabIndex={-1}
                        onClick={() => run(item)}
                        onMouseMove={() => setActiveIndex(index)}
                        className={[
                          // Plankopf: the active option is the one place in
                          // the palette that may use `signal` — a 2px rail on
                          // the left (always reserved, transparent when
                          // inactive, so toggling never reflows) plus the
                          // non-colour cues `font-semibold`, the `sea-wash`
                          // tint and the Enter glyph. `aria-selected` is what
                          // assistive tech reads.
                          'flex min-h-11 w-full items-center justify-between gap-3 border-l-2 px-3 py-2 text-left transition-colors duration-150 ease-out-quart',
                          active
                            ? 'border-signal bg-sea-wash font-semibold text-ink'
                            : 'border-transparent text-slate',
                        ].join(' ')}
                      >
                        <span className="truncate text-base">{item.label}</span>
                        {active && (
                          <CornerDownLeft
                            className="h-3.5 w-3.5 shrink-0 text-ink"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-2">
              <span className="mono-label text-xs text-slate">{t.hintNavigate}</span>
              <span className="mono-label text-xs text-slate">{t.hintOpen}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
