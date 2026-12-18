'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { safeHrefOrNull } from '@/lib/safeHref';
import type { UrlObject } from 'node:url';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Settings, X } from 'lucide-react';
import { isActiveNavLink } from './navLinkState';

type NavLink = {
  label: string;
  link: string;
  newTab?: boolean | null;
  id?: string | null;
};

/**
 * Mobile navigation as a portal dialog.
 *
 * Why a portal: the trigger lives in the sticky `<header>`, and sticky (like
 * transform/filter/contain) creates a containing block AND a stacking context —
 * a `fixed` descendant would resolve `inset-0` against the 64px header box
 * instead of the viewport, clipping the drawer behind the content. Rendering
 * into document.body takes the dialog out of that context.
 *
 * SSR guard: content renders only after mount, so nothing touches `document`
 * during SSR.
 *
 * Scroll lock: `position: fixed` on the body with a negative `top` keeps the
 * scroll position and survives mobile browser-chrome resizes, unlike plain
 * `overflow: hidden`. On close, every inline property is removed individually
 * and the scroll position restored — never write `overflow: 'unset'`, which
 * would override the CSS `overflow-x: clip`.
 *
 * Below `xl` the drawer owns the navigation, the theme toggle and the settings
 * link (from `xl` the header shows them inline; the burger is `nav-desktop:hidden` (= `xl`, large-font 90rem), so
 * the drawer is simply never opened there). Theme/settings are passed in as
 * props (`themeIcon`/`onThemeToggle`/`settingsHref`) because the theme state
 * lives in `SettingsProvider` and the links need the locale.
 */
export function MobileNavPortal({
  open,
  onClose,
  navLinks,
  title,
  closeLabel,
  currentPageLabel,
  statusLabel,
  settingsHref,
  settingsLabel,
  themeLabel,
  themeIcon,
  onThemeToggle,
}: {
  open: boolean;
  onClose: () => void;
  navLinks: NavLink[];
  title: string;
  closeLabel: string;
  /** Visible marker of the active entry (translations `chrome.currentPage`). */
  currentPageLabel: string;
  statusLabel: string;
  settingsHref: string;
  settingsLabel: string;
  themeLabel: string;
  themeIcon: ReactNode;
  onThemeToggle: () => void;
}) {
  // SSR guard without setState in an effect: portal only after hydration.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  // Scroll lock and dialog behaviour in one effect with complete cleanup.
  useEffect(() => {
    if (!open || !mounted) return;

    const body = document.body;
    const scrollY = window.scrollY;

    // Capture values before locking; they are restored individually.
    const previous = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
    };

    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';
    body.style.overflow = 'hidden';

    const drawer = drawerRef.current;

    // Background inert: everything in <body> except the portal subtree. Without
    // it Tab walks through the page hidden behind the overlay (WCAG 2.4.3).
    const inertified: HTMLElement[] = [];
    for (const child of Array.from(body.children)) {
      if (!(child instanceof HTMLElement) || child.contains(drawer) || child.inert) continue;
      child.inert = true;
      inertified.push(child);
    }

    // Move focus into the dialog, to the close button. The container flips from
    // `invisible` to `visible` in this same commit, so a synchronous focus() is
    // ignored — wait one frame.
    const focusFrame = requestAnimationFrame(() => closeButtonRef.current?.focus());

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusables = drawer?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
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
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(focusFrame);
      for (const node of inertified) node.inert = false;
      document.removeEventListener('keydown', onKeyDown);

      // Reset inline properties individually — never 'unset' (see above).
      const restore = (prop: keyof CSSStyleDeclaration & string, value: string) => {
        if (value)
          body.style.setProperty(
            prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`),
            value,
          );
        else body.style.removeProperty(prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`));
      };
      restore('position', previous.position);
      restore('top', previous.top);
      restore('left', previous.left);
      restore('right', previous.right);
      restore('width', previous.width);
      restore('overflow', previous.overflow);

      window.scrollTo(0, scrollY);
    };
  }, [open, mounted, onClose]);

  if (!mounted) return null;

  return createPortal(
    <div
      /*
       * The visibility transition only exists on the CLOSED state: it keeps the
       * drawer visible while it slides out. On open it must switch instantly —
       * a hidden→visible transition still reports `hidden` at its start, so the
       * close button was not focusable in the focus frame and focus fell back
       * to <body> (measured in Chromium, 18.12.2026).
       */
      className={`fixed inset-0 z-[100] overflow-hidden ${
        open ? 'visible' : 'invisible pointer-events-none transition-[visibility] duration-300'
      }`}
      aria-hidden={!open}
    >
      {/* Backdrop across the whole viewport */}
      <div
        className={`absolute inset-0 bg-paper/90 transition-opacity duration-200 ${
          open ? 'touch-none opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        ref={drawerRef}
        id="site-menu-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="site-menu-title"
        className={`absolute top-0 right-0 flex h-[100dvh] max-h-[100dvh] w-[85%] max-w-sm flex-col border-l border-line-2 bg-sheet transition-transform duration-300 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4">
          <span id="site-menu-title" className="mono-label text-sea">
            &gt;_ {title}
          </span>
          <button
            ref={closeButtonRef}
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center border border-line bg-sheet text-slate transition-colors hover:border-line-2 hover:text-ink"
            aria-label={closeLabel}
            type="button"
            tabIndex={open ? undefined : -1}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav
          className="flex-1 overflow-y-auto overscroll-contain p-4"
          aria-label={title}
          style={{ touchAction: 'pan-y' }}
        >
          <ul className="flex flex-col gap-2">
            {navLinks
              .map((item, index) => ({
                item,
                index,
                href: safeHrefOrNull(item.link),
              }))
              .filter(({ href }) => href)
              .map(({ item, index, href }) => {
                const active = isActiveNavLink(item.link, pathname);
                return (
                  <li key={item.id || index}>
                    <Link
                      href={href as string | UrlObject}
                      /*
                       * Active state (Plankopf: `signal` only for the active
                       * menu entry): a 2px `signal` rail on the left, semibold
                       * label and the copy-driven „current page“ marker — the
                       * rail is not the only cue. `aria-current="page"` is what
                       * assistive tech reads. The rail is always reserved
                       * (transparent when inactive), so nothing reflows.
                       */
                      className={[
                        'group relative flex min-h-11 items-center justify-between border-l-2 px-3 py-3 font-heading text-base transition-colors',
                        active
                          ? 'border-signal font-semibold text-ink'
                          : 'border-transparent font-normal text-ink hover:bg-sea-wash',
                      ].join(' ')}
                      aria-current={active ? 'page' : undefined}
                      onClick={onClose}
                      target={item.newTab ? '_blank' : undefined}
                      rel={item.newTab ? 'noopener noreferrer' : undefined}
                      tabIndex={open ? undefined : -1}
                    >
                      {/* flex-wrap statt `truncate`: bei 320 px + large-font rutscht der
                          Marker in die zweite Zeile, das Label bleibt ganz (gemessen 18.12.2026). */}
                      <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="min-w-0">{item.label}</span>
                        {active && currentPageLabel ? (
                          // Visible marker only; `aria-current` already
                          // announces the state, so it is hidden from AT.
                          <span className="mono-label shrink-0 text-signal" aria-hidden="true">
                            {'//'} {currentPageLabel}
                          </span>
                        ) : null}
                      </span>
                      <span
                        className={[
                          'mono-label shrink-0 transition-colors',
                          active ? 'text-ink' : 'text-slate group-hover:text-ink',
                        ].join(' ')}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </Link>
                  </li>
                );
              })}
          </ul>

          {/*
           * Theme + settings moved out of the mobile header row to keep it
           * from wrapping: plain list rows (same rhythm as the nav items) so
           * the 44px touch targets hold and a text label stays visible — the
           * icon-only buttons in the header are desktop-only.
           */}
          <div className="mt-2 flex flex-col gap-2 border-t border-line pt-2">
            <button
              onClick={onThemeToggle}
              className="mono-label flex min-h-11 items-center justify-between gap-3 px-3 py-3 text-left text-slate transition-colors hover:bg-sea-wash hover:text-ink"
              aria-label={themeLabel}
              title={themeLabel}
              type="button"
              tabIndex={open ? undefined : -1}
            >
              <span>{themeLabel}</span>
              {themeIcon}
            </button>
            <Link
              href={settingsHref}
              className="mono-label flex min-h-11 items-center justify-between gap-3 px-3 py-3 text-slate transition-colors hover:bg-sea-wash hover:text-ink"
              aria-label={settingsLabel}
              title={settingsLabel}
              onClick={onClose}
              tabIndex={open ? undefined : -1}
            >
              <span>{settingsLabel}</span>
              <Settings className="h-4 w-4" />
            </Link>
          </div>
        </nav>

        <div className="shrink-0 border-t border-line p-4">
          <p className="mono-label text-slate">
            <span
              aria-hidden="true"
              className="mr-2 inline-block h-1.5 w-1.5 bg-sea align-middle"
            />
            {statusLabel}
          </p>
        </div>
      </div>
    </div>,
    document.body,
  );
}
