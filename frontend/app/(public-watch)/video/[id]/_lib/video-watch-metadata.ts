import type { Metadata } from 'next';
import { buildExpectedVideoCanonicalUrl } from '@/lib/video-seo-canonical';
import { watchPageMeta } from './bundled-fallback-detail';
import { isBundledFallbackVideo } from '@/server/videos-bundled-fallback';
import { FALLBACK_THUMB, TITLE_SUFFIX, buildMetaTitle, isRenderable, parseAspectRatio, toAbsoluteUrl, type WatchPageData } from './video-watch-page-utils';

export function buildVideoWatchMetadata(page: WatchPageData | null, id: string): Metadata {
  const canonical = page?.isEligible ? page.signals.canonicalUrl : buildExpectedVideoCanonicalUrl(page?.video.id ?? id);

  if (!isRenderable(page)) {
    return {
      title: { absolute: `Video unavailable${TITLE_SUFFIX}` },
      description: 'This video is no longer available on Keyvo.',
      robots: { index: false, follow: true },
      alternates: { canonical },
    };
  }

  const { video, signals, isEligible } = page;
  // Bundled examples keep their Chinese title; other videos may advertise their prompt in the title.
  const fallback = watchPageMeta(video, signals);
  const metaTitle = isBundledFallbackVideo(video)
    ? fallback.metaTitle
    : buildMetaTitle(signals.metaTitle, isEligible && Boolean(signals.promptText?.trim()));
  const { description } = fallback;
  const thumbnail = toAbsoluteUrl(video.thumbUrl) ?? FALLBACK_THUMB;
  const videoUrl = toAbsoluteUrl(video.videoUrl) ?? canonical;
  const aspect = parseAspectRatio(signals.aspectRatio ?? video.aspectRatio);
  const width = aspect ? Math.round((aspect.width / aspect.height) * 720) : 1280;
  const height = 720;

  return {
    title: { absolute: metaTitle },
    description,
    robots: { index: isEligible, follow: true },
    alternates: { canonical },
    openGraph: {
      type: 'video.other',
      siteName: 'Keyvo',
      url: canonical,
      title: metaTitle,
      description,
      videos: [{ url: videoUrl, secureUrl: videoUrl, type: 'video/mp4', width, height }],
      images: [{ url: thumbnail, width, height, alt: signals.title }],
    },
    twitter: {
      card: 'player',
      title: metaTitle,
      description,
      images: [thumbnail],
    },
  };
}
