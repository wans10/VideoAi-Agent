import { academyLocales } from '@/lib/academy/locale';
import { isKeyvoAcademyHidden } from '@/config/keyvo-disabled-features';
import { academyPath } from '@/lib/academy/catalog';
import { buildAcademyMarkdown } from '@/lib/academy/markdown';
import { getLocalizedUrl } from '@/lib/metadataUrls';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return academyLocales.map(locale => ({ file: locale + '.md' }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const locale = academyLocales.find(lang => file === lang + '.md');
  if (!locale || isKeyvoAcademyHidden()) return new Response(null, { status: 404, headers: { 'X-Robots-Tag': 'noindex' } });

  return new Response(buildAcademyMarkdown(locale), {
    headers: {
      'Content-Type': 'text/markdown; charset=UTF-8',
      'Content-Disposition': `attachment; filename="keyvo-academy-${file}"`,
      'Content-Language': locale,
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, follow',
      Link: `<${getLocalizedUrl(locale, academyPath())}>; rel="canonical"`,
    },
  });
}
