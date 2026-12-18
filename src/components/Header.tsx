'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSettings } from './SettingsProvider';
import { useTranslations } from './TranslationsProvider';
import { Moon, Sun, SunMoon, Settings, Menu } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { LogoLockupMark } from './brand/LogoLockupMark';
import { CommandPalette } from './ui/CommandPalette';
import { ScrollProgressBar } from './ui/ScrollProgressBar';
import { MobileNavPortal } from './MobileNavPortal';
import { DesktopNav } from './DesktopNav';
import type { CommandItem } from './ui/CommandPalette';

type NavLink = {
  label: string;
  link: string;
  newTab?: boolean | null;
  id?: string | null;
};

export function Header({
  locale,
  navLinks,
  commandItems = [],
  copy,
  brandName,
}: {
  locale: string;
  navLinks?: NavLink[];
  commandItems?: CommandItem[];
  /** Brand from the site-settings global (accessible name of the logo link). */
  brandName: string;
  /**
   * Shell copy from the translations global (server-read, passed down as
   * props). A client component cannot await the translations cache, and the
   * provider context does not carry the `chrome` group per header instance —
   * props keep the resolution explicit and typed.
   */
  copy: {
    homeAria: string;
    languageName: string;
    languageSwitchAria: string;
    closeMenu: string;
    drawerStatus: string;
    currentPage: string;
  };
}) {
  const { theme, currentTheme, setTheme } = useSettings();
  const translations = useTranslations();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const pathname = usePathname();
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  /**
   * Header compression (§2.2): past 24px the bar switches to the denser
   * backdrop. Only a boolean flips (twice per page visit at most) — the height
   * reduction is a CSS class on the inner row, and the row height is reserved
   * by the sticky layout, so nothing below the header shifts. The listener is
   * passive and rAF-coalesced.
   */
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setCompact(window.scrollY > 24);
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  /**
   * The dialog lifecycle lives in the portal (`MobileNavPortal`); the header
   * only owns the trigger and restores focus after closing, whichever way the
   * dialog was closed (backdrop, Esc, link).
   */
  const closeSidebar = () => {
    setIsSidebarOpen(false);
    window.requestAnimationFrame(() => menuButtonRef.current?.focus());
  };

  const handleThemeToggle = () => {
    if (currentTheme === 'dark') return setTheme('light');
    return setTheme('dark');
  };

  const targetLocale = locale === 'de' ? 'en' : 'de';
  const languageSwitchHref = pathname
    ? pathname.replace(new RegExp(`^/${locale}(?=/|$)`), `/${targetLocale}`)
    : `/${targetLocale}`;

  // A11y: the visible two-letter label must START the accessible name (axe
  // `label-content-name-mismatch`), so the full sentence follows it as sr-only
  // text inside the link (see below) instead of replacing it via aria-label. Both the name and the sentence come from the CMS;
  // `{language}` is substituted here because the target depends on the route.
  const languageSwitchLabel = copy.languageSwitchAria.replaceAll('{language}', copy.languageName);

  const iconButtonClass =
    'flex h-11 w-11 items-center justify-center border border-line bg-sheet text-slate transition-colors hover:border-line-2 hover:text-ink';

  return (
    <header
      data-header-compact={compact ? 'true' : 'false'}
      className="header-rule sticky top-0 z-50 border-b border-line bg-paper transition-[border-color] duration-260 ease-out-quart"
    >
      <ScrollProgressBar />
      <div
        className={[
          // Same content width as the Plankopf blocks (`max-w-[80rem]` inside
          // the `px-4 md:px-8` of <main>): 80rem + 2 × 2rem padding.
          'mx-auto flex w-full max-w-[84rem] items-center justify-between gap-3 px-4 md:px-8',
          // Height is a real layout property, so it may NOT animate: the row
          // snaps between its states. The page content is laid out below the
          // sticky header in normal flow, so a shorter bar never moves it
          // (CLS stays 0) — only the header's own density changes.
          //
          // The bar is sized by the LOCKUP, not by the icons: type at 96/300
          // of the mark only reaches readable sizes once the lockup gets real
          // height. Mobile 64px → 48px lockup (wordmark ~14px); `lg` 88px →
          // 84px lockup (wordmark ~22px, subline ~9px).
          compact ? 'h-14' : 'h-16 lg:h-[88px]',
        ].join(' ')}
      >
        {/*
         * A11y: the lockup renders the wordmark as SVG <text>, which is NOT
         * reliably exposed as text by every screen reader. The sr-only span
         * therefore carries the full accessible name (brand + destination),
         * and the SVG itself is decorative (`aria-hidden`) so the name is not
         * announced twice.
         */}
        <Link href={`/${locale}`} className="group flex items-center gap-3">
          {/*
           * The lockup carries its own breakpoint: mark + wordmark below `lg`,
           * plus the `// WEB & APPLICATION ARCHITECT` subline from `lg` up.
           * At header height the subline only becomes legible once there is
           * room for it, so `LogoLockupMark` swaps composition at `lg` instead
           * of shrinking all three lines into 6px type.
           */}
          <LogoLockupMark
            title=""
            className="h-10 w-auto max-w-[46vw] shrink text-ink transition-opacity group-hover:opacity-80 lg:h-[84px] lg:max-w-none lg:shrink-0"
          />
          <span className="sr-only">
            {brandName} — {copy.homeAria}
          </span>
        </Link>

        {/*
         * Desktop navigation (four topics + set-apart „Austausch“). Below the
         * breakpoint the same links live in the burger drawer; `hidden`/
         * `xl:block` (not CSS order) keeps exactly one copy focusable. The
         * active entry comes from `usePathname()`, which is resolved during SSR,
         * so the bar is painted in its final state — no client jump.
         */}
        <DesktopNav
          links={navLinks ?? []}
          locale={locale}
          pathname={pathname}
          label={translations.common.menu}
          className="ml-auto hidden xl:block"
        />

        <div className="flex items-center gap-2">
          {/* Command palette (⌘K / Ctrl+K) */}
          <CommandPalette locale={locale} items={commandItems} />

          {/* Language toggle */}
          <Link
            href={languageSwitchHref}
            className="mono-label flex h-11 min-w-11 items-center justify-center border border-line bg-sheet px-2 text-slate transition-colors hover:border-line-2 hover:text-ink"
            hrefLang={targetLocale}
            title={languageSwitchLabel}
          >
            {/* Name = visible code first, then the sentence (axe 4.14
                `label-content-name-mismatch` wants the visible text at the
                START of the name; an `aria-label` that merely contains it
                somewhere fails). */}
            {targetLocale}
            <span className="sr-only"> {languageSwitchLabel}</span>
          </Link>

          {/*
           * Theme + settings (like the navigation) live in the drawer below
           * `xl` (see MobileNavPortal): with four topics, „Austausch“, the
           * palette and the language switch the bar needs ~1.1k px (measured:
           * 1205 px before trimming, 960 px available at 1024), so `xl` (1280,
           * 1216 px content) is the first width where the row fits, also with
           * `large-font`. Hidden with `hidden`/`xl:flex`, not CSS order, so
           * only one of the two copies is ever focusable.
           */}
          <div className="hidden items-center gap-2 xl:flex">
            <button
              onClick={handleThemeToggle}
              className={iconButtonClass}
              title={`${translations.common.theme}: ${theme}`}
              aria-label={`${translations.common.theme}: ${theme}`}
              type="button"
            >
              {theme === 'system' && <SunMoon className="h-4 w-4" />}
              {theme === 'light' && <Sun className="h-4 w-4" />}
              {theme === 'dark' && <Moon className="h-4 w-4" />}
            </button>

            <Link
              href={`/${locale}/settings`}
              className={iconButtonClass}
              aria-label={translations.common.settingsButtonAria}
              title={translations.common.settingsButtonAria}
            >
              <Settings className="h-4 w-4" />
            </Link>
          </div>

          {/* Sidebar toggle */}
          <button
            ref={menuButtonRef}
            onClick={() => setIsSidebarOpen(true)}
            className={`${iconButtonClass} xl:hidden`}
            aria-label={translations.common.menu}
            aria-expanded={isSidebarOpen}
            aria-controls="site-menu-drawer"
            type="button"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/*
       * The overlay lives OUTSIDE the <header>: `position: sticky` creates a
       * containing block and stacking context, so a `fixed` descendant would
       * resolve `inset-0` against the 64px header box (drawer clipped behind
       * the content). The portal attaches the dialog to <body> instead.
       */}
      <MobileNavPortal
        open={isSidebarOpen}
        onClose={closeSidebar}
        navLinks={navLinks ?? []}
        title={translations.common.menu}
        closeLabel={copy.closeMenu}
        currentPageLabel={copy.currentPage}
        statusLabel={copy.drawerStatus}
        settingsHref={`/${locale}/settings`}
        settingsLabel={translations.common.settingsButtonAria}
        themeLabel={`${translations.common.theme}: ${theme}`}
        themeIcon={
          theme === 'system' ? (
            <SunMoon className="h-4 w-4" />
          ) : theme === 'light' ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )
        }
        onThemeToggle={handleThemeToggle}
      />
    </header>
  );
}
