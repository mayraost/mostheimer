/**
 * Compile-time exhaustiveness for block dispatchers: a block type that is not
 * handled in the `switch` above fails the type check (the argument is no longer
 * `never`). At runtime an unknown block (stale stored data) is skipped instead
 * of crashing the page.
 *
 * Client-safe: shared by `components/blocks.tsx` (server) and
 * `components/preview/PreviewBlocks.tsx` (client).
 */
export function assertNever(_block: never): null {
  return null;
}
