import { getBundledPublicExample, getBundledPublicExampleZh, listBundledPublicExamples } from './bundled-public-examples';
import { isShowcaseEngine } from './keyvo-example-eligibility';
import type { GalleryVideo } from './videos-normalization';
import { paginateGalleryVideos, type ExampleSort, type ListExamplesPageResult } from './videos-examples';

// Upstream database-reader tests set KEYVO_BUNDLED_EXAMPLES=off to exercise the database path.
export const keyvoBundledExamplesOnly = () => process.env.KEYVO_BUNDLED_EXAMPLES !== 'off';

const bundledFallbackVideos = new WeakSet<GalleryVideo>();

/** True for a video served from the bundled snapshot because the database has no row for it. */
export function isBundledFallbackVideo(video: GalleryVideo | null | undefined): boolean {
  return Boolean(video) && bundledFallbackVideos.has(video as GalleryVideo);
}

/**
 * Keyvo's database holds none of the bundled examples, yet the home works wall links to them. Serve exactly the
 * examples the wall may show, with the Chinese prompt the wall shows, and remember that they are not Keyvo's own
 * pages so they stay out of search indexes.
 */
function keyvoBundledExample(videoId: string): GalleryVideo | null {
  const example = getBundledPublicExampleZh(videoId);
  if (!example || !isShowcaseEngine(example.engineId)) return null;
  // getBundledPublicExample already carries the Chinese prompt.
  const video: GalleryVideo = { ...example };
  bundledFallbackVideos.add(video);
  return video;
}

/**
 * Where the database cannot answer. `missing`: it is configured and has no such row. `unavailable`: it is not
 * configured or the read failed. Upstream behavior (`KEYVO_BUNDLED_EXAMPLES=off`) is unchanged: only the second
 * case falls back, ungated.
 */
export function bundledExampleFallback(videoId: string, reason: 'missing' | 'unavailable'): GalleryVideo | null {
  if (keyvoBundledExamplesOnly()) return keyvoBundledExample(videoId);
  return reason === 'unavailable' ? getBundledPublicExample(videoId) : null;
}

/**
 * Gallery listing over the bundled snapshot. On Keyvo it lists only the examples a watch page can open
 * (`keyvoBundledExample`: a model a visitor can order today), so no gallery card leads to a 404 and no card shows a
 * model Keyvo does not sell. Totals, pagination and version samples are computed after that filter. Upstream mode
 * (KEYVO_BUNDLED_EXAMPLES=off) returns the snapshot page unchanged.
 */
export function listGalleryBundledPublicExamples(
  family: string,
  sort: ExampleSort,
  limit: number,
  offset: number,
  includeVersionSamples = false,
): ListExamplesPageResult {
  if (!keyvoBundledExamplesOnly()) return listBundledPublicExamples(family, sort, limit, offset, includeVersionSamples);
  const all = listBundledPublicExamples(family, sort, Number.MAX_SAFE_INTEGER, 0, includeVersionSamples);
  const items = all.items.filter((video) => isShowcaseEngine(video.engineId));
  return {
    ...paginateGalleryVideos(items, limit, offset),
    ...(all.versionSamples ? { versionSamples: all.versionSamples.filter((sample) => isShowcaseEngine(sample.engineId)) } : {}),
  };
}
