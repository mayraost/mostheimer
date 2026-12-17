import React from 'react';
import type { SerializedLexicalNode } from 'lexical';
import { defaultJSXConverters } from '@payloadcms/richtext-lexical/react';
import type { JSXConverterArgs, JSXConverters } from '@payloadcms/richtext-lexical/react';
import { safeHrefOrNull } from './safeHref';

/**
 * Lexical → JSX converters with the same link allowlist as every other CMS
 * href (`safeHref`).
 *
 * WHY: Payload's stock `link`/`autolink` converters write `node.fields.url`
 * straight into `href`. `validateHref` only protects the plain text fields, so
 * a rich-text link such as `//evil.example` or `/\evil.example` reached the
 * page unchecked (React 19 blocks `javascript:` on its own, but not those).
 *
 * An unsafe URL is not rendered as a link; its text stays, so content never
 * disappears silently. Internal document links keep Payload's own handling.
 */
type LinkArgs = JSXConverterArgs<{
  type?: string;
  children?: SerializedLexicalNode[];
  fields?: Record<string, unknown>;
}>;

function guarded(original: unknown): (args: LinkArgs) => React.ReactNode {
  const render = original as (args: LinkArgs) => React.ReactNode;
  function convertLink(args: LinkArgs): React.ReactNode {
    const fields = args.node.fields;
    const isInternal = fields?.linkType === 'internal';
    if (!isInternal && safeHrefOrNull(fields?.url) === null) {
      return <>{args.nodesToJSX({ nodes: args.node.children ?? [] })}</>;
    }
    return render(args);
  }
  return convertLink;
}

export const safeLinkConverters: JSXConverters = {
  ...defaultJSXConverters,
  link: guarded(defaultJSXConverters.link),
  autolink: guarded(defaultJSXConverters.autolink),
};
