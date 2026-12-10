import { bundledExampleFallback, keyvoBundledExamplesOnly } from './videos-bundled-fallback';

/**
 * Watch links authored in upstream configuration (model-page proofs, the PAYG hero film, about-page sources) name
 * upstream jobs and editorial slugs that Keyvo's database never holds. On Keyvo (bundled examples mode) such a link
 * is kept only when the watch page can serve it from the bundled snapshot; otherwise it is dropped so the card or
 * caption renders without a link instead of leading to a 404. Upstream mode (KEYVO_BUNDLED_EXAMPLES=off) is unchanged.
 */
export function keyvoServableWatchHref(href: string | null | undefined): string | undefined {
  if (typeof href !== 'string' || !href) return undefined;
  if (!keyvoBundledExamplesOnly()) return href;
  const match = /^\/video\/([^/?#]+)/.exec(href);
  if (!match) return href;
  let id: string;
  try {
    id = decodeURIComponent(match[1]);
  } catch {
    return undefined;
  }
  return bundledExampleFallback(id, 'missing') ? href : undefined;
}

export function isKeyvoServableWatchHref(href: string | null | undefined): boolean {
  return keyvoServableWatchHref(href) !== undefined;
}
