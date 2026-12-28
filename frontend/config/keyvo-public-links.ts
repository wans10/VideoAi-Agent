import { isKeyvoHiddenFeaturePath } from './keyvo-disabled-features';
import { KEYVO_BLOG_HIDDEN, isCompareRouteHref, isKeyvoCompareHidden, isKeyvoStoryboardGuideHidden } from './keyvo-model-visibility';
import { isRuntimeModelPagePublished, resolveRuntimePublicSlug } from './model-runtime';

type PublicHref = string | { pathname?: string | null } | null | undefined;

function hrefPath(href: PublicHref): string | null {
  const raw = typeof href === 'string' ? href : href?.pathname;
  if (typeof raw !== 'string' || !raw.startsWith('/')) return null;
  return raw.split(/[?#]/, 1)[0] ?? null;
}

/**
 * True when an internal marketing href leads to a route Keyvo answers with 404: a hidden tool, the Storyboard guide, the audio workspace,
 * the comparison and benchmark routes, the upstream blog, the competitor alternative pages, or the page of a registry model Keyvo does not publish.
 * Browser-safe; watch pages (`/video/...`) need the server snapshot and are judged by `server/keyvo-watch-links.ts`.
 * Unknown paths (sub-hubs such as `/models/image`) are never treated as unavailable.
 */
export function isKeyvoUnavailablePublicHref(href: PublicHref): boolean {
  const path = hrefPath(href);
  if (!path) return false;
  if (isKeyvoHiddenFeaturePath(path)) return true;
  if (isKeyvoCompareHidden() && isCompareRouteHref(path)) return true;
  const unlocalized = path.replace(/^\/(?:zh|fr|es)(?=\/|$)/, '') || '/';
  if (unlocalized === '/tools/storyboard' && isKeyvoStoryboardGuideHidden()) return true;
  if (KEYVO_BLOG_HIDDEN && /^\/blog(?:\/|$)/.test(unlocalized)) return true;
  // Competitor pages are not published in zh (their routes call notFound for Keyvo's only public locale).
  if (/^\/(?:higgsfield|openart)-alternative(?:\/|$)/.test(unlocalized)) return true;
  const model = /^\/models\/([a-z0-9-]+)\/?$/.exec(unlocalized);
  if (model) {
    const entry = resolveRuntimePublicSlug(model[1]);
    return Boolean(entry) && !isRuntimeModelPagePublished(entry);
  }
  return false;
}

/** Keeps only the links a Keyvo visitor can open. */
export function filterKeyvoAvailableLinks<T extends { href: PublicHref }>(links: readonly T[]): T[] {
  return links.filter((link) => !isKeyvoUnavailablePublicHref(link.href));
}
