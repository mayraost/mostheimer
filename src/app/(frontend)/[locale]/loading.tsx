/**
 * Route-level skeleton: static with no Payload dependency, so it covers
 * navigation while the dynamic shell (LayoutShell/connection) loads. Bewusst ohne
 * Text: ein Literal hätte keine Sprache (`loading.tsx` bekommt keine Params), das
 * Skelett ist `aria-hidden`, der Container trägt `aria-busy`.
 */
export default function LocaleLoading() {
  return (
    <div aria-busy="true">
      <div className="max-w-[80rem] mx-auto w-full space-y-4" aria-hidden="true">
        <div className="h-10 w-2/3 bg-sea-wash" />
        <div className="h-40 border border-line bg-sheet" />
        <div className="h-6 w-1/2 bg-sea-wash" />
      </div>
    </div>
  );
}
