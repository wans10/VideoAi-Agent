import { marketingVideoReader } from '@/server/marketing-media/public-read';
import { listCatalogPage } from './videos-catalog-page';
import { readModelPlaylistPage } from './playlists/direct-membership';
import { createCurationReadScope, listPlaylistVideosWithOptions, listCuratedGalleryVideos, readPlaylistVideoSelection, type CurationReadScope } from './videos-playlists';
import { BASE_SELECT, BASE_SELECT_FOR_REUSE, BASE_SELECT_WITH_SETTINGS, PUBLIC_VIDEO_SOURCE_ELIGIBILITY } from './videos-query';
import { getLocalPublicExample, isLocalPublicExamplesEnabled, listLocalPublicExamples } from './local-public-examples';
import { isDatabaseConfigured, query } from '@/lib/db';
import { getBundledPublicExampleZh, listBundledPublicExamples } from './bundled-public-examples';
import { bundledExampleFallback, keyvoBundledExamplesOnly, listGalleryBundledPublicExamples } from './videos-bundled-fallback';
import { getDiscoverableExampleEngineAliases } from '@/lib/examples/discovery';
import { getExampleFamilyEngineAliases } from '@/lib/model-families';
import { removeVideosFromIndexablePlaylists } from '@/server/indexing';
import { getExamplesHubPlaylistSlug, getFamilyFeedSourceSlugs, getStarterPlaylistSlug } from '@/server/playlists';
import {
  listExampleFamilyCurrentPublicOrderFromSources,
  listExampleModelCurrentPublicOrderFromSources,
} from './videos-current-order';
import {
  ENGINE_GROUP_FETCH_CAP,
  ENGINE_GROUP_FETCH_MULTIPLIER,
  buildExampleVersionSamples,
  mergeUniqueGalleryVideos,
  paginateGalleryVideos,
  resolveExampleGroupId,
  sortVideosByPreference,
  type ExampleSort,
  type ListExamplesPageOptions,
  type ListExamplesPageResult,
} from './videos-examples';
import { mapGalleryVideoRow, type GalleryVideo, type VideoRow } from './videos-normalization';
export type { ExampleSort, ListExamplesPageOptions, ListExamplesPageResult } from './videos-examples';
export type { GalleryVideo } from './videos-normalization';
export { mergeUniqueGalleryVideos } from './videos-examples';
export type GalleryTab = 'starter' | 'latest' | 'trending';
function shouldSkipBuildTimeMarketingVideoQueries() { return process.env.NEXT_PHASE === 'phase-production-build'; }
const PUBLIC_VIDEO_PREDICATE = `
  visibility = 'public'
  AND COALESCE(indexable, TRUE)
`;


export async function getVideoById(videoId: string): Promise<GalleryVideo | null> {
  if (isDatabaseConfigured()) {
    try {
      const rows = await marketingVideoReader({ query }).query<VideoRow>(
        `${BASE_SELECT_FOR_REUSE} WHERE job_id = $1 LIMIT 1`,
        [videoId]
      );
      return rows[0] ? mapGalleryVideoRow(rows[0]) : bundledExampleFallback(videoId, 'missing');
    } catch {
      // Fall through to bundled example
    }
  }
  return bundledExampleFallback(videoId, 'unavailable');
}

/** Private account fallback must retain its original ownership and deletion semantics. */
export async function getPersonalVideoById(videoId: string): Promise<GalleryVideo | null> {
  const rows = await query<VideoRow>(`${BASE_SELECT} WHERE job_id=$1 LIMIT 1`, [videoId]);
  return rows[0] ? mapGalleryVideoRow(rows[0]) : null;
}

export async function getSeoVideoById(videoId: string): Promise<GalleryVideo | null> {
  if (!isDatabaseConfigured()) return bundledExampleFallback(videoId, 'unavailable');
  const rows = await marketingVideoReader({ query }).query<VideoRow>(
    `${BASE_SELECT_WITH_SETTINGS} WHERE job_id = $1 AND ${PUBLIC_VIDEO_PREDICATE} AND ${PUBLIC_VIDEO_SOURCE_ELIGIBILITY} LIMIT 1`,
    [videoId]
  );
  return rows[0] ? mapGalleryVideoRow(rows[0]) : bundledExampleFallback(videoId, 'missing');
}

export async function getVideosByIds(videoIds: string[]): Promise<Map<string, GalleryVideo>> {
  if (!videoIds.length) {
    return new Map();
  }
  const uniqueIds = Array.from(new Set(videoIds));
  const result = new Map<string, GalleryVideo>();
  let databaseAnswered = false;
  if (isDatabaseConfigured()) {
    try {
      const rows = await marketingVideoReader({ query }).query<VideoRow>(
        `${BASE_SELECT} WHERE job_id = ANY($1::text[])`,
        [uniqueIds]
      );
      for (const row of rows) {
        result.set(row.job_id, mapGalleryVideoRow(row));
      }
      databaseAnswered = true;
    } catch {
      // Fall through to bundled examples when the database read failed.
    }
  }
  for (const id of uniqueIds) {
    if (!result.has(id)) {
      const fallback = bundledExampleFallback(id, databaseAnswered ? 'missing' : 'unavailable');
      if (fallback) result.set(id, fallback);
    }
  }
  return result;
}

export async function getSeoVideosByIds(videoIds: string[]): Promise<Map<string, GalleryVideo>> {
  if (!isDatabaseConfigured()) return new Map(videoIds.flatMap(id => { const video = bundledExampleFallback(id, 'unavailable'); return video ? [[id, video] as const] : []; }));
  if (!videoIds.length) {
    return new Map();
  }
  const uniqueIds = Array.from(new Set(videoIds));
  const rows = await marketingVideoReader({ query }).query<VideoRow>(
    `${BASE_SELECT_WITH_SETTINGS} WHERE job_id = ANY($1::text[]) AND ${PUBLIC_VIDEO_PREDICATE} AND ${PUBLIC_VIDEO_SOURCE_ELIGIBILITY}`,
    [uniqueIds]
  );
  const result = new Map(rows.map((row) => [row.job_id, mapGalleryVideoRow(row)] as const));
  for (const id of uniqueIds) {
    if (result.has(id)) continue;
    const fallback = bundledExampleFallback(id, 'missing');
    if (fallback) result.set(id, fallback);
  }
  return result;
}

export async function getPublicVideosByIds(videoIds: string[]): Promise<Map<string, GalleryVideo>> {
  if (isLocalPublicExamplesEnabled()) {
    return new Map(videoIds.flatMap(id => {
      const video = getLocalPublicExample(id);
      return video ? [[id, video] as const] : [];
    }));
  }
  if (!videoIds.length) {
    return new Map();
  }
  if (shouldSkipBuildTimeMarketingVideoQueries() || !isDatabaseConfigured()) {
    return new Map(videoIds.flatMap(id => {
      const video = getBundledPublicExampleZh(id);
      return video ? [[id, video] as const] : [];
    }));
  }
  const uniqueIds = Array.from(new Set(videoIds));
  const rows = await marketingVideoReader({ query }).query<VideoRow>(
    `${BASE_SELECT} WHERE job_id = ANY($1::text[]) AND ${PUBLIC_VIDEO_PREDICATE} AND ${PUBLIC_VIDEO_SOURCE_ELIGIBILITY}`,
    [uniqueIds]
  );
  return new Map(rows.map(row => [row.job_id, mapGalleryVideoRow(row)]));
}

/** Fresh public membership only; callers retain their already loaded media records. */
export async function getPublicVideoIds(videoIds: string[]): Promise<Set<string>> {
  if (isLocalPublicExamplesEnabled()) {
    return new Set(videoIds.filter(id => getLocalPublicExample(id)));
  }
  if (shouldSkipBuildTimeMarketingVideoQueries()) return new Set();
  if (!videoIds.length) return new Set();
  const uniqueIds = Array.from(new Set(videoIds));
  const rows = await marketingVideoReader({ query }).query<{ job_id: string }>(
    `SELECT job_id FROM app_jobs WHERE job_id = ANY($1::text[]) AND ${PUBLIC_VIDEO_PREDICATE} AND ${PUBLIC_VIDEO_SOURCE_ELIGIBILITY}`,
    [uniqueIds]
  );
  return new Set(rows.map(row => row.job_id));
}

export async function listPublicVideoPagesForSeoAudit(limit = 1000): Promise<GalleryVideo[]> {
  const safeLimit = Math.max(1, Math.min(5000, Math.floor(limit)));
  const rows = await marketingVideoReader({ query }).query<VideoRow>(
    `${BASE_SELECT_WITH_SETTINGS} WHERE visibility = 'public' ORDER BY created_at DESC LIMIT $1`,
    [safeLimit]
  );
  return rows.map(mapGalleryVideoRow);
}

export async function getLatestVideoByPromptAndEngine(
  prompt: string,
  engineId: string
): Promise<GalleryVideo | null> {
  const rows = await marketingVideoReader({ query }).query<VideoRow>(
    `
      ${BASE_SELECT}
      WHERE prompt = $1
        AND engine_id = $2
      ORDER BY created_at DESC
      LIMIT 1
    `,
    [prompt, engineId]
  );
  return rows[0] ? mapGalleryVideoRow(rows[0]) : null;
}

export async function getLatestPublicVideoByPromptAndEngine(
  prompt: string,
  engineId: string
): Promise<GalleryVideo | null> {
  if (shouldSkipBuildTimeMarketingVideoQueries()) return null;
  const rows = await marketingVideoReader({ query }).query<VideoRow>(
    `
      ${BASE_SELECT}
      WHERE prompt = $1
        AND engine_id = $2
        AND ${PUBLIC_VIDEO_PREDICATE}
      ORDER BY created_at DESC
      LIMIT 1
    `,
    [prompt, engineId]
  );
  return rows[0] ? mapGalleryVideoRow(rows[0]) : null;
}

export async function listPlaylistVideos(slug: string, limit: number, curationScope?: CurationReadScope): Promise<GalleryVideo[]> {
  return listPlaylistVideosWithOptions({ slug, limit }, curationScope);
}

export async function listWatchablePlaylistVideos(slug: string, limit: number): Promise<GalleryVideo[]> {
  if (shouldSkipBuildTimeMarketingVideoQueries()) return [];
  return listPlaylistVideosWithOptions({ slug, limit, requirePlayableSource: true });
}

/** An explicitly managed empty playlist suppresses model-page marketing fallbacks. */
export async function listModelExamplePlaylist(slug: string, limit: number) {
  if (shouldSkipBuildTimeMarketingVideoQueries()) return { videos: [], managed: false };
  // Without a configured database the playlist reader serves the bundled examples (Keyvo overlay).
  if (isLocalPublicExamplesEnabled() || !isDatabaseConfigured() || !Number.isSafeInteger(limit) || limit < 0) {
    return readPlaylistVideoSelection({ slug, limit });
  }
  return readModelPlaylistPage(slug, limit);
}

async function listAllPlaylistVideos(slug: string, curationScope?: CurationReadScope): Promise<GalleryVideo[]> {
  return listPlaylistVideosWithOptions({ slug }, curationScope);
}

async function listLatest(limit: number): Promise<GalleryVideo[]> {
  const rows = await marketingVideoReader({ query }).query<VideoRow>(
    `
      ${BASE_SELECT}
      WHERE ${PUBLIC_VIDEO_PREDICATE}
      ORDER BY created_at DESC
      LIMIT $1
    `,
    [limit]
  );
  return rows.map(mapGalleryVideoRow);
}

async function listTrending(limit: number): Promise<GalleryVideo[]> {
  const rows = await marketingVideoReader({ query }).query<VideoRow>(
    `
      ${BASE_SELECT}
      WHERE ${PUBLIC_VIDEO_PREDICATE}
      ORDER BY featured DESC, featured_order ASC, created_at DESC
      LIMIT $1
    `,
    [limit]
  );
  return rows.map(mapGalleryVideoRow);
}

export async function listGalleryVideos(tab: GalleryTab, limit = 24): Promise<GalleryVideo[]> {
  if (shouldSkipBuildTimeMarketingVideoQueries()) return [];
  if (tab === 'starter') {
    const playlist = await listPlaylistVideos(getStarterPlaylistSlug(), limit);
    if (playlist.length) {
      return playlist;
    }
    return listLatest(limit);
  }
  if (tab === 'trending') {
    return listTrending(limit);
  }
  return listLatest(limit);
}

export async function listStarterPlaylistVideos(limit: number): Promise<GalleryVideo[]> {
  if (shouldSkipBuildTimeMarketingVideoQueries()) return [];
  return listPlaylistVideos(getStarterPlaylistSlug(), limit);
}

async function loadExampleFamilyFeed(
  familyId: string,
  options?: { includeFamilyPlaylist?: boolean },
  curationScope?: CurationReadScope,
): Promise<GalleryVideo[]> {
  const includeFamilyPlaylist = options?.includeFamilyPlaylist ?? true;
  if (includeFamilyPlaylist) {
    const curated = await listCuratedGalleryVideos(`family-${familyId}`, {}, curationScope);
    if (curated !== null) return curated;
  }
  const sourceSlugs = getFamilyFeedSourceSlugs(familyId);
  if (!sourceSlugs.length) {
    return [];
  }

  const [familySlug, ...rest] = sourceSlugs;
  const hubSlug = rest.pop() ?? getExamplesHubPlaylistSlug();
  const modelSlugs = rest;
  const engineAliases = getExampleFamilyEngineAliases(familyId);

  const familyVideosPromise =
    includeFamilyPlaylist && familySlug ? listAllPlaylistVideos(familySlug, curationScope).catch(() => [] as GalleryVideo[]) : Promise.resolve([]);
  const modelVideosPromise = Promise.all(
    modelSlugs.map(async (slug) => listAllPlaylistVideos(slug, curationScope).catch(() => [] as GalleryVideo[]))
  );
  const hubVideosPromise =
    hubSlug && engineAliases.length
      ? listPlaylistVideosWithOptions({ slug: hubSlug, engineAliases }, curationScope).catch(() => [] as GalleryVideo[])
      : Promise.resolve([] as GalleryVideo[]);

  const [familyVideos, modelVideos, hubVideos] = await Promise.all([
    familyVideosPromise,
    modelVideosPromise,
    hubVideosPromise,
  ]);

  return mergeUniqueGalleryVideos(familyVideos, ...modelVideos, hubVideos);
}

export async function listExampleFamilyAutoFeed(familyId: string): Promise<GalleryVideo[]> {
  return loadExampleFamilyFeed(familyId, { includeFamilyPlaylist: false });
}

export async function listExampleFamilyCurrentPublicOrder(familyId: string): Promise<GalleryVideo[]> {
  return listExampleFamilyCurrentPublicOrderFromSources({ familyId, listAllPlaylistVideos });
}

export async function listExampleModelCurrentPublicOrder(modelSlug: string): Promise<GalleryVideo[]> {
  return listExampleModelCurrentPublicOrderFromSources({
    listAllPlaylistVideos,
    listLatestVideos: listLatest,
    modelSlug,
  });
}

// Keyvo serves the example galleries only from the repository's bundled examples (its database has none).

export async function listExampleFamilyPage(
  familyId: string,
  options: Omit<ListExamplesPageOptions, 'engineGroup'> & { includeVersionSamples?: boolean },
  curationScope?: CurationReadScope,
): Promise<ListExamplesPageResult> {
  const { sort, limit = 150, offset = 0, includeVersionSamples } = options;
  if (isLocalPublicExamplesEnabled()) return listLocalPublicExamples(familyId, sort, limit, offset, includeVersionSamples);
  if (keyvoBundledExamplesOnly() || shouldSkipBuildTimeMarketingVideoQueries() || !isDatabaseConfigured()) return listGalleryBundledPublicExamples(familyId, sort, limit, offset, includeVersionSamples);
  if (!curationScope) return listCatalogPage({ familyId, sort, limit, offset, includeVersionSamples });
  const readScope = curationScope ?? createCurationReadScope();
  const merged = await loadExampleFamilyFeed(familyId, { includeFamilyPlaylist: true }, readScope);
  const sorted = sortVideosByPreference(merged, sort);
  return { ...paginateGalleryVideos(sorted, limit, offset), ...(includeVersionSamples ? { versionSamples: buildExampleVersionSamples(sorted) } : {}) };
}

export async function listExamplesPage(options: ListExamplesPageOptions, curationScope?: CurationReadScope): Promise<ListExamplesPageResult> {
  const { sort, limit = 150, offset = 0, engineGroup } = options;
  if (isLocalPublicExamplesEnabled()) return listLocalPublicExamples(engineGroup ?? '', sort, limit, offset);
  if (keyvoBundledExamplesOnly() || shouldSkipBuildTimeMarketingVideoQueries() || !isDatabaseConfigured()) return listGalleryBundledPublicExamples(engineGroup ?? '', sort, limit, offset);
  if (!curationScope) return listCatalogPage({ sort, limit, offset,
    engineAliases: engineGroup ? getExampleFamilyEngineAliases(engineGroup.trim().toLowerCase()) : undefined });
  const hubSlug = getExamplesHubPlaylistSlug();
  if (!hubSlug) {
    return listBundledPublicExamples(engineGroup ?? '', sort, limit, offset);
  }

  const readScope = curationScope ?? createCurationReadScope();
  const normalizedGroup = engineGroup ? engineGroup.trim().toLowerCase() : null;
  const curated = await listCuratedGalleryVideos(hubSlug, {engineAliases: normalizedGroup ? getExampleFamilyEngineAliases(normalizedGroup) : getDiscoverableExampleEngineAliases()}, readScope);
  if (curated !== null) return paginateGalleryVideos(sortVideosByPreference(curated, sort), limit, offset);
  const baseFetchLimit = Math.max(limit + Math.max(offset, 0), limit);
  const playlistFetchLimit = normalizedGroup
    ? Math.min(baseFetchLimit * ENGINE_GROUP_FETCH_MULTIPLIER, ENGINE_GROUP_FETCH_CAP)
    : baseFetchLimit;

  const aggregated = await listPlaylistVideosWithOptions({
    slug: hubSlug, limit: playlistFetchLimit, engineAliases: normalizedGroup ? getExampleFamilyEngineAliases(normalizedGroup) : getDiscoverableExampleEngineAliases(),
  }, readScope).catch((error) => {
    console.warn(`[examples] failed to load playlist "${hubSlug}"`, error);
    return [] as GalleryVideo[];
  });


  const candidates = normalizedGroup
    ? aggregated.filter((video) => resolveExampleGroupId(video.engineId) === normalizedGroup)
    : aggregated;
  const sorted = sortVideosByPreference(candidates, sort);
  return paginateGalleryVideos(sorted, limit, offset);
}

export async function listExamples(sort: ExampleSort, limit = 150, curationScope?: CurationReadScope): Promise<GalleryVideo[]> {
  const result = await listExamplesPage({ sort, limit, offset: 0 }, curationScope);
  return result.items;
}

export async function getPlaylistExamples(limit = 60): Promise<GalleryVideo[]> {
  if (shouldSkipBuildTimeMarketingVideoQueries()) return [];
  const hubSlug = getExamplesHubPlaylistSlug();
  if (!hubSlug) return [];
  return listPlaylistVideos(hubSlug, limit);
}

export async function updateVideoIndexableForUser(
  videoId: string,
  userId: string,
  indexable: boolean
): Promise<boolean> {
  const rows = await marketingVideoReader({ query }).query<{ job_id: string; indexable: boolean | null }>(
    `UPDATE app_jobs
       SET indexable = $1,
           updated_at = NOW()
     WHERE job_id = $2
       AND user_id = $3
     RETURNING job_id, indexable`,
    [indexable, videoId, userId]
  );
  const updated = rows[0];
  if (!updated) {
    return false;
  }
  if (updated.indexable === false) {
    await removeVideosFromIndexablePlaylists([updated.job_id]);
  }
  return true;
}
