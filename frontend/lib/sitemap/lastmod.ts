import modelRoster from '@/config/model-roster.json';
import { SITEMAP_MANUAL_TIMESTAMPS } from '@/config/sitemap-timestamps';
import { KEYVO_SITEMAP_ROUTE_TIMESTAMPS } from '@/config/keyvo-sitemap-timestamps';
import { filterKeyvoVisibleEntries } from '@/config/keyvo-model-visibility';
import { editorialDay as formatLastModified, latestEditorialDay } from '@/lib/seo/iso-date';
import { getVideoWatchSitemapEntries } from '@/server/sitemaps/video-watch-entries';
import { buildModelRouteEntriesFromRoster } from './model-routes';

export { formatLastModified };

const KEYVO_ROUTE_DATES = new Map<string, string>(Object.entries(KEYVO_SITEMAP_ROUTE_TIMESTAMPS));
const MANUAL_SITEMAP_DATES = new Map<string, string>(Object.entries(SITEMAP_MANUAL_TIMESTAMPS.sitemaps ?? {}));
// Date of the build that produced this server bundle (inlined by next.config.js). Keyvo's zh pages have no
// upstream editorial revision, so a route without a recorded date reports the deployment date instead of no
// lastmod. It is a build constant, never the request time.
const BUILD_LASTMOD = formatLastModified(process.env.SITEMAP_BUILD_DATE);

export function getSitemapFileName(pathname: string): string {
  const trimmed = pathname.replace(/^\/+/, '');
  return trimmed || 'sitemap.xml';
}

export function getManualSitemapLastModified(name: string): string | undefined {
  return formatLastModified(MANUAL_SITEMAP_DATES.get(name));
}

// Keyvo's recorded dates win over upstream's reviewed days.
export function getKeyvoRouteLastModified(englishPath: string, reviewedDay?: string): string | undefined {
  return formatLastModified(KEYVO_ROUTE_DATES.get(englishPath)) ?? reviewedDay ?? BUILD_LASTMOD;
}
export function getLatestEntryDate(entries: { lastModified?: string }[]): string | undefined {
  return latestEditorialDay(...entries.map((entry) => entry.lastModified));
}

// Both video files are projections of the same approved watch inventory.
export async function getVideoSitemapLastModified(): Promise<string | undefined> {
  const { listEligibleSeoWatchVideos } = await import('@/server/video-seo');
  return getLatestEntryDate(getVideoWatchSitemapEntries(await listEligibleSeoWatchVideos())) ?? BUILD_LASTMOD;
}

export function getModelsSitemapLastModified(): string | undefined {
  return getLatestEntryDate(
    buildModelRouteEntriesFromRoster(filterKeyvoVisibleEntries(modelRoster)).map((route) => ({
      lastModified: getKeyvoRouteLastModified(route.englishPath, route.lastModified),
    })),
  );
}
