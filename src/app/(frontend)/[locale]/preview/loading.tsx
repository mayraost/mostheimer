/** Preview route skeleton: static, no auth or Payload dependency. */
export default function PreviewLoading() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Lädt Vorschau …</span>
      <div className="max-w-[80rem] mx-auto w-full space-y-4" aria-hidden="true">
        <div className="h-6 w-1/3 mx-auto bg-sea-wash" />
        <div className="h-40 border border-line bg-sheet" />
      </div>
    </div>
  );
}
