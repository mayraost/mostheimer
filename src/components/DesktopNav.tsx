import Link from 'next/link';
import { isActiveNavLink, splitHeaderNavLinks } from './navLinkState';

type NavLink = {
  label: string;
  link: string;
  newTab?: boolean | null;
  id?: string | null;
};

/**
 * One entry of the desktop bar.
 *
 * Active state (Plankopf rule: `signal` only for the active menu entry):
 * `aria-current="page"` for assistive tech, a 2px `signal` underline plus a
 * heavier weight as the non-colour cue. The hidden semibold copy of the label
 * reserves the bold width, so switching the active entry never changes the
 * width of the row (no wobble between pages, no reflow of the bar).
 */
function DesktopNavLink({ item, active }: { item: NavLink; active: boolean }) {
  return (
    <Link
      href={item.link}
      aria-current={active ? 'page' : undefined}
      target={item.newTab ? '_blank' : undefined}
      rel={item.newTab ? 'noopener noreferrer' : undefined}
      data-nav-active={active ? 'true' : undefined}
      className={[
        'inline-flex min-h-11 items-center border-b-2 font-heading text-base transition-colors',
        active
          ? 'border-signal font-semibold text-ink'
          : 'border-transparent font-normal text-slate hover:text-ink',
      ].join(' ')}
    >
      <span className="inline-flex flex-col items-center">
        <span>{item.label}</span>
        <span aria-hidden="true" className="invisible h-0 overflow-hidden font-semibold">
          {item.label}
        </span>
      </span>
    </Link>
  );
}

/**
 * Desktop navigation of the header: four topics plus the set-apart
 * „Austausch“ (contact) behind a hairline.
 *
 * A pure prop renderer (no hooks): the header passes `pathname`, so the bar is
 * server-rendered with its final active state — no client jump after
 * hydration. Which link is „Austausch“ is decided by its target path
 * (`splitHeaderNavLinks`), never by its position in the CMS array.
 */
export function DesktopNav({
  links,
  locale,
  pathname,
  label,
  className,
}: {
  links: readonly NavLink[];
  locale: string;
  pathname: string | null;
  /** Accessible name of the landmark (`translations.common.menu`). */
  label: string;
  className?: string;
}) {
  const { topics, exchange } = splitHeaderNavLinks(links, locale);
  if (topics.length === 0 && !exchange) return null;

  return (
    <nav aria-label={label} className={className}>
      <ul className="flex items-center gap-5">
        {topics.map((item, index) => (
          <li key={item.id || `${item.link}-${index}`}>
            <DesktopNavLink item={item} active={isActiveNavLink(item.link, pathname)} />
          </li>
        ))}
        {exchange ? (
          <li
            data-nav-exchange="true"
            className={
              topics.length > 0
                ? 'flex items-center border-l border-line pl-5'
                : 'flex items-center'
            }
          >
            <DesktopNavLink item={exchange} active={isActiveNavLink(exchange.link, pathname)} />
          </li>
        ) : null}
      </ul>
    </nav>
  );
}
