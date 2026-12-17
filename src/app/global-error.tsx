'use client';

import Link from 'next/link';
import { COPY_KEYS } from '@/lib/translations';

/**
 * LAST-RESORT error page: rendered when the root layout itself fails.
 *
 * This is the ONE documented place where inline CSS is correct (AGENTS.md →
 * „404-/Error-Rendering"):
 * - Next replaces the whole document, so no `globals.css` link, no next/font,
 *   no Tailwind and no CMS/token module can be guaranteed.
 * - Therefore: one self-contained <style> block, system-font stack with
 *   Atkinson Hyperlegible Next for text and Schibsted Grotesk for the h1
 *   (cached webfonts win when present), Plankopf paper surface,
 *   sea accent, hairlines — the same card/label/button family as the
 *   404/error screens, styled like the standalone placeholder-404 page.
 * - Zero data access, zero external requests, English only.
 *
 * Keep the values in sync with `globals.css` when the tokens change.
 */
const CSS = `
:root{color-scheme:light}
*,*::before,*::after{box-sizing:border-box}
html,body{margin:0;padding:0}
body{min-height:100vh;display:flex;align-items:center;justify-content:center;background:#eeefea;color:#121c22;font-family:"Atkinson Hyperlegible Next","Schibsted Grotesk","SF Pro Display",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased;text-align:center;padding:24px}
main{width:100%;max-width:32rem}
.label{display:inline-flex;align-items:center;gap:8px;margin:0 0 16px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#c8261c}
.label::before{content:"";width:6px;height:6px;border-radius:0;background:#c8261c}
.card{background:#fafaf7;border:1px solid #c5cbc6;border-radius:0;padding:32px}
h1{margin:0 0 12px;font-family:"Schibsted Grotesk","Atkinson Hyperlegible Next",ui-sans-serif,system-ui,sans-serif;font-size:clamp(1.75rem,4vw,2.25rem);line-height:1.15;font-weight:700;letter-spacing:-.025em;color:#121c22}
p{margin:0 0 24px;font-size:1rem;line-height:1.6;color:#3f4c54}
.actions{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}
a,button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 24px;border-radius:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:500;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;cursor:pointer;text-decoration:none}
.primary{background:#29534c;color:#eeefea;border:1px solid #29534c}
.primary:hover{background:#121c22;border-color:#121c22}
.ghost{background:#fafaf7;color:#121c22;border:1px solid #7f8a85}
.ghost:hover{border-color:#29534c}
a:focus-visible,button:focus-visible{outline:2px solid #29534c;outline-offset:3px}
footer{margin-top:32px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#3f4c54}
`;

/**
 * Props per docs: `error` + `reset()` (`retry()` is the newer alias — accept
 * both so a minor version change cannot break the last-resort page).
 */
export default function GlobalError({
  retry,
  reset,
}: {
  error: unknown;
  retry?: () => void;
  reset?: () => void;
}) {
  const onRetry = retry ?? reset;

  return (
    <html lang="en" className="light">
      <head>
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </head>
      <body>
        <main>
          <div className="card">
            {/* Copy from the registry (`routes.globalError.*` seeds): this
                document may be the LAST thing that renders, so it must not
                depend on a CMS read — but it also must not carry literals that
                drift from the seeded copy. */}
            <p className="label">{COPY_KEYS['routes.globalError.code']}</p>
            <h1>{COPY_KEYS['routes.globalError.title']}</h1>
            <p>{COPY_KEYS['routes.globalError.message']}</p>
            <div className="actions">
              {/* Link renders a plain <a href="/"> too — works without client JS. */}
              <Link className="primary" href="/">
                {COPY_KEYS['routes.globalError.home']}
              </Link>
              {onRetry ? (
                <button type="button" className="ghost" onClick={() => onRetry()}>
                  {COPY_KEYS['routes.globalError.retry']}
                </button>
              ) : null}
            </div>
          </div>
          <footer>
            {COPY_KEYS['seo.manifestShortName']} · {COPY_KEYS['seo.ogSubtitle']}
          </footer>
        </main>
      </body>
    </html>
  );
}
