import Link from 'next/link';
import { ConsentSettingsLink } from '@/components/consent/ConsentSettingsLink';
import { isActiveNavLink } from '@/components/navLinkState';
import { safeHrefOrNull } from '@/lib/safeHref';
import { getPathname } from '@/components/serverPathname';
import type { Translation } from '@/payload-types';

/**
 * Footer link styling. Same active rule as the drawer and the desktop bar
 * (`isActiveNavLink`); the active entry gets the Plankopf menu marker — a 2px
 * `signal` underline plus `font-semibold` (not colour alone) and
 * `aria-current="page"`. The underline slot is always reserved
 * (`border-transparent`), so the active state never shifts the row.
 */
function footerLinkClass(active: boolean): string {
  return [
    'mono-label inline-flex min-h-11 items-center border-b-2 transition-colors',
    active
      ? 'border-signal font-semibold text-ink'
      : 'border-transparent text-slate hover:text-ink',
  ].join(' ');
}

export async function Footer({
  navLinks,
  cookieSettingsLabel,
  rightsReserved,
  brandName,
  brandClaim,
  navAria,
  credits,
  docsLabel,
  mcpLabel,
  localePath,
}: {
  /** Brand from the site-settings global (never a literal). */
  brandName: string;
  navLinks?: {
    label: string;
    link: string;
    id?: string | null;
  }[];
  /** Footer-Link-Label aus dem Translations-Global (DE/EN, CMS-editierbar). */
  cookieSettingsLabel?: Translation['cookies'];
  /** Copyright-Zeile aus dem Translations-Global (DE/EN, CMS-editierbar). */
  rightsReserved?: Translation['footer'];
  /** Subline under the name (`chrome.brandClaim`), CMS copy. */
  brandClaim?: string;
  /** Accessible name of the footer nav (`chrome.footerNavAria`). */
  navAria?: string;
  /** Tech line (`chrome.footerCredits`); segments are split on `/`. */
  credits?: string;
  /** Developer documentation link label (`chrome.docsLabel`). */
  docsLabel?: string;
  /** MCP page link label (`chrome.mcpLabel`). */
  mcpLabel?: string;
  /** Locale root (`/en`, `/de`) for the developer links. */
  localePath?: string;
}) {
  /*
   * No locale-derived fallback strings any more (rule since 08.11.2026): every
   * visible word comes from the translations global. A missing value renders
   * nothing instead of an invented sentence — `rightsLabel` in particular only
   * affects the copyright tail, so an empty global degrades to
   * "© <year> <brand>" rather than to English copy on a German page.
   */
  const settingsLabel = cookieSettingsLabel?.settingsLink?.trim() ?? '';
  const rightsLabel = rightsReserved?.rightsReserved?.trim() ?? '';
  const pathname = await getPathname();

  return (
    <footer className="mt-auto w-full border-t border-line bg-sheet">
      <div className="mx-auto flex w-full max-w-[84rem] flex-col gap-6 px-4 py-8 md:flex-row md:items-center md:justify-between md:px-8">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="mono-label flex h-8 w-8 items-center justify-center border border-line bg-sea-wash text-sea"
          >
            MO
          </span>
          <div>
            <p className="font-heading text-base font-semibold tracking-tight text-ink">
              {brandName}
            </p>
            {brandClaim ? (
              <p className="mono-label text-slate">
                <span
                  aria-hidden="true"
                  className="mr-2 inline-block h-1.5 w-1.5 bg-sea align-middle"
                />
                {brandClaim}
              </p>
            ) : null}
          </div>
        </div>

        {navLinks && (navLinks.length > 0 || (localePath && (docsLabel || mcpLabel))) && (
          <nav aria-label={navAria}>
            <ul className="flex flex-wrap items-center gap-x-5 gap-y-0">
              {navLinks
                .map((item, index) => ({ item, index, href: safeHrefOrNull(item.link) }))
                .filter(({ href }) => href)
                .map(({ item, index, href }) => {
                  const active = isActiveNavLink(item.link, pathname);
                  return (
                    <li key={item.id || index}>
                      <Link
                        href={href as string}
                        className={footerLinkClass(active)}
                        aria-current={active ? 'page' : undefined}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              {localePath && docsLabel ? (
                <li>
                  <Link
                    href={`${localePath}/docs`}
                    className={footerLinkClass(isActiveNavLink(`${localePath}/docs`, pathname))}
                    aria-current={
                      isActiveNavLink(`${localePath}/docs`, pathname) ? 'page' : undefined
                    }
                  >
                    {docsLabel}
                  </Link>
                </li>
              ) : null}
              {localePath && mcpLabel ? (
                <li>
                  <Link
                    href={`${localePath}/mcp`}
                    className={footerLinkClass(isActiveNavLink(`${localePath}/mcp`, pathname))}
                    aria-current={
                      isActiveNavLink(`${localePath}/mcp`, pathname) ? 'page' : undefined
                    }
                  >
                    {mcpLabel}
                  </Link>
                </li>
              ) : null}
              {/* Client-Komponente (der Footer ist eine Server-Komponente):
                  oeffnet den Consent-Dialog ueber `CONSENT_OPEN_EVENT`. Ohne
                  Label kein Eintrag — ein Button ohne Namen ist nicht bedienbar
                  (axe `button-name`, Story `MinimalCopy`). */}
              {settingsLabel ? (
                <li>
                  <ConsentSettingsLink label={settingsLabel} className={footerLinkClass(false)} />
                </li>
              ) : null}
            </ul>
          </nav>
        )}
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex w-full max-w-[84rem] flex-col gap-1 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-8">
          <p className="mono-label text-slate">
            {/* "© <year> <brand> · <rights>": the brand is data (site-settings),
                the rights sentence is CMS copy. Empty parts are skipped. */}
            {['© ' + new Date().getFullYear(), brandName, rightsLabel].filter(Boolean).join(' · ')}
          </p>
          {credits ? (
            <p className="mono-label text-slate">
              {credits.split('/').map((segment, index, all) => (
                <span key={`${segment}-${index}`}>
                  {segment.trim()}
                  {index < all.length - 1 && <span className="text-sea">{' / '}</span>}
                </span>
              ))}
            </p>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
