import { isMcpConsentTarget } from '@/lib/mcp-oauth-continuation';
import type { AuthCopy, Locale } from './login-copy';
import { TOPUP_TIERS } from '@/config/topupTiers';
import { CUSTOMER_CURRENCY } from '@/lib/customer-currency';

/** Only continuations that carry real information: a preserved top-up amount, the credit panel or an MCP connection. */
export type LoginContinuationKind = 'billing' | 'mcp' | 'studio';

export type LoginContinuation = {
  kind: LoginContinuationKind;
  title: string;
  body: string;
};

type LoginContinuationOptions = {
  copy: AuthCopy['continuation'];
  locale: Locale;
  nextPath: string;
};

function applyAmount(template: string, amount: string): string {
  return template.replace(/\{amount\}/g, amount);
}

function formatTopupAmount(amountCents: number, locale: Locale): string {
  const localeTag = locale === 'fr' ? 'fr-FR' : locale === 'es' ? 'es-419' : locale === 'zh' ? 'zh-CN' : 'en-US';
  return new Intl.NumberFormat(localeTag, {
    style: 'currency',
    currency: CUSTOMER_CURRENCY,
    maximumFractionDigits: amountCents % 100 === 0 ? 0 : 2,
  }).format(amountCents / 100);
}

function isRoute(pathname: string, route: string): boolean {
  return pathname === route || pathname.startsWith(`${route}/`);
}

export function buildLoginContinuation({ copy, locale, nextPath }: LoginContinuationOptions): LoginContinuation | null {
  if (!nextPath.startsWith('/') || nextPath.startsWith('//')) return null;

  if (isMcpConsentTarget(nextPath)) return { kind: 'mcp', ...copy.mcp };

  const target = new URL(nextPath, 'https://maxvideoai.local');
  const pathname = target.pathname;

  if (isRoute(pathname, '/billing')) {
    const amount = Number(target.searchParams.get('amount'));
    const currency = target.searchParams.get('currency')?.toUpperCase();
    if (Number.isSafeInteger(amount) && amount >= TOPUP_TIERS[0].amountCents && currency === CUSTOMER_CURRENCY) {
      const amountLabel = formatTopupAmount(amount, locale);
      return {
        kind: 'billing',
        title: applyAmount(copy.billing.title, amountLabel),
        body: applyAmount(copy.billing.body, amountLabel),
      };
    }
    return { kind: 'billing', ...copy.billingGeneric };
  }

  // Generic workspace routes (/app, /app/image, /app/audio, /app/library, /app/tools, /app/studio) get no
  // banner: the login URL alone does not prove that any generation setting was saved. The Studio credit panel
  // is different, because `panel=credits` names the screen the visitor asked for.
  if (pathname === '/app/studio' && target.searchParams.get('panel') === 'credits' &&
    target.searchParams.getAll('panel').length === 1 &&
    !['starter','example','continueDraft'].some(key => target.searchParams.has(key))) {
    return { kind: 'studio', ...copy.studioCredits };
  }
  return null;
}
