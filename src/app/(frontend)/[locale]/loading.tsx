/**
 * Route-level skeleton: static with no Payload dependency, so it covers
 * navigation while the dynamic shell (LayoutShell/connection) loads.
 */
export default function LocaleLoading() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Lädt …</span>
      <div className="max-w-[80rem] mx-auto w-full space-y-4" aria-hidden="true">
        <div className="h-10 w-2/3 bg-sea-wash" />
        <div className="h-40 border border-line bg-sheet" />
        <div className="h-6 w-1/2 bg-sea-wash" />
      </div>
    </div>
  );
}
