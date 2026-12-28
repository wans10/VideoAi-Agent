'use client';

import { BrandLockup } from '@/components/brand/BrandLockup';
import { IcpFiling } from '@/components/marketing/IcpFiling';
import { isKeyvoAcademyHidden } from '@/config/keyvo-disabled-features';
import { isKeyvoCompareHidden, isKeyvoStoryboardGuideHidden } from '@/config/keyvo-model-visibility';
import { PRODUCT_BRAND_NAME } from '@/lib/product-brand';
import { Suspense } from 'react';
import { CinemaFooter } from './CinemaFooter';
import { usePathname } from 'next/navigation';
import { getPathname, Link, type LocalizedLinkHref } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/locales';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { StudioFooterDepartments } from './StudioFooterDepartments';
import { MarketingFooterAssistants } from '@/components/marketing/MarketingFooterAssistants';
import { LanguageToggle } from '@/components/marketing/LanguageToggle';
import type { MarketingFooterNavigation } from '@/config/public-marketing-navigation';

type FooterLink = { key: string; label: string; href: LocalizedLinkHref; badgeLabel?: string };
type PolicyLink = { label: string; href: string; locale?: boolean };
type SupportedLocale = AppLocale;

const OPEN_COOKIE_PREFERENCES_EVENT = 'consent:open-preferences';

function localizeFooterPath(locale: SupportedLocale, englishPath: string) {
  if (locale === 'en' || englishPath === '/') {
    return locale === 'en' ? englishPath : `/${locale}`;
  }
  return `/${locale}${englishPath}`;
}

export function MarketingFooter({ navigation }: { navigation: MarketingFooterNavigation }) {
  const path = (usePathname() ?? '').replace(/\/$/, '');
  const { locale } = useI18n();
  if (path === getPathname({ locale, href: '/company' }) || /^\/(?:fr\/|es\/|zh\/)?company$/.test(path)) return null;
  const content = <FooterContent navigation={navigation} />;
  // Keep the complete footer in the first HTML, including when React streams this boundary.
  if (path === '' || path === `/${locale}`) return <Suspense fallback={content}>{content}</Suspense>;
  return content;
}

function FooterContent({ navigation }: { navigation: MarketingFooterNavigation }) {
  const { models: FOOTER_MODELS, examples: FOOTER_EXAMPLES, assistants } = navigation;
  const { locale, t } = useI18n();

  const labelFor = (key: string, fallback: string) => t(key, fallback) ?? fallback;
  const openCookiePreferences = () => {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new Event(OPEN_COOKIE_PREFERENCES_EVENT));
  };

  const defaultPolicyLinks: PolicyLink[] = [
    { label: 'Legal Center', href: '/legal', locale: false },
    { label: 'Refund & Return Policy', href: '/return-policy', locale: false },
  ];
  const maybeLinks = t('footer.links', defaultPolicyLinks);
  const links = Array.isArray(maybeLinks) && maybeLinks.length ? maybeLinks : defaultPolicyLinks;
  const isPolicyLink = (item: PolicyLink) =>
    typeof item.href === 'string' && (item.href.startsWith('/legal') || item.href === '/return-policy');
  const policyLinks = links.filter(isPolicyLink);
  const renderedPolicyLinks = policyLinks.length ? policyLinks : defaultPolicyLinks.filter(isPolicyLink);
  const localizedPolicyLinks = renderedPolicyLinks.map((item) => ({
    ...item,
    href: (item.href.startsWith('/legal') || (item.href === '/return-policy' && locale === 'zh')) ? localizeFooterPath(locale, item.href) : item.href,
  }));

  const engineLinks: FooterLink[] = [...FOOTER_MODELS.map((entry) => ({
    key: entry.key,
    label: labelFor(`nav.dropdown.models.items.${entry.key}`, entry.label),
    href: entry.href,
    badgeLabel: entry.badge ? labelFor(`nav.badges.${entry.badge}`, 'New') : undefined,
  })), { key: 'all-models', label: labelFor('nav.dropdown.allModels', 'All models'), href: '/models' }];

  const exampleLinks: FooterLink[] = [
    ...FOOTER_EXAMPLES.map((item) => ({
      key: item.key,
      label: labelFor(`footer.sections.examples.items.${item.key}`, `${item.label} examples`),
      href: item.href,
    })),
    {
      key: 'all',
      label: labelFor('footer.sections.examples.items.all', 'All examples'),
      href: { pathname: '/examples' },
    },
  ];

  const productLinks: FooterLink[] = [
    ...(isKeyvoStoryboardGuideHidden() ? [] : [{ key: 'storyboard', label: 'Storyboard', href: { pathname: '/tools/storyboard' as const } }]),
    {
      key: 'characterBuilder',
      label: labelFor('footer.sections.product.items.characterBuilder', 'Character Studio'),
      href: { pathname: '/tools/character-builder' },
    },
    { key: 'milo', label: locale.startsWith('zh') ? 'Milo · AI 提示词助手' : locale === 'fr' ? 'Milo · Assistant de prompts IA' : locale === 'es' ? 'Milo · Asistente de prompts IA' : 'Milo · AI prompt assistant', href: '/ai-video-prompt-generator' },
    { key: 'pricing', label: labelFor('footer.sections.product.items.pricing', 'Pricing'), href: { pathname: '/pricing' } },
    {
      key: 'paygVideo',
      label: labelFor('footer.sections.product.items.paygVideo', 'Pay-as-you-go AI video'),
      href: { pathname: '/pay-as-you-go-ai-video-generator' },
    },
    // Keyvo hides the Academy, which also has no Chinese pages.
    ...(locale === 'zh' || isKeyvoAcademyHidden() ? [] : [
      { key: 'academy', label: labelFor('nav.dropdown.tools.sections.resources.items.academy', 'User guide'), href: '/academy' as const },
    ]),
    { key: 'all-tools', label: labelFor('nav.dropdown.allTools', 'All tools'), href: '/tools' },
  ];

  const companyLinks: FooterLink[] = [
    { key: 'getting-started', label: labelFor('nav.dropdown.tools.sections.resources.items.get-started', 'Getting started'), href: { pathname: '/docs/[slug]', params: { slug: 'get-started' } } },
    { key: 'contact', label: labelFor('footer.sections.company.items.contact', 'Contact'), href: '/contact' },
    {
      key: 'companyHub',
      label: labelFor('footer.sections.company.items.companyHub', 'Company & Trust'),
      href: { pathname: '/company' },
    },
    { key: 'status', label: labelFor('footer.sections.company.items.status', 'Status'), href: { pathname: '/status' } },
  ];

  const enginesTitle = labelFor('footer.sections.engines.title', 'AI Video Engines');
  const examplesTitle = labelFor('footer.sections.examples.title', 'Real examples');
  const productTitle = labelFor('footer.sections.product.title', 'Product');
  const companyTitle = labelFor('footer.sections.company.title', 'Resources');
  const policiesTitle = labelFor('footer.sections.policies.title', 'Policies');
  const manageCookiesLabel = labelFor('footer.sections.policies.manageCookies', 'Cookie settings');
  const sectionTitleClass = 'text-xs font-semibold uppercase tracking-micro text-text-primary';
  const linkClass =
    'text-sm text-text-secondary transition hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg';

  if (navigation.guides) {
    // Upstream's cinematic footer (flagged off by default). Comparison and best-for routes answer 404 on Keyvo.
    const compareHidden = isKeyvoCompareHidden();
    const comparisonLinks: FooterLink[] = compareHidden ? [] : [
      ...navigation.comparisons.map(item => ({ ...item, label: labelFor(`nav.dropdown.compare.items.${item.key}`, item.label) })),
      { key: 'all-comparisons', label: labelFor('nav.dropdown.allComparisons', 'All comparisons'), href: '/ai-video-engines' },
    ];
    const useCaseLinks: FooterLink[] = compareHidden ? [] : [
      {
        key: navigation.bestFor.key,
        label: labelFor('footer.sections.useCases.items.bestFor', navigation.bestFor.label),
        href: navigation.bestFor.href,
      },
      ...navigation.guides.map(item => ({
        ...item, label: labelFor(`nav.dropdown.models.sections.useCaseGuides.items.${item.key}`, item.label),
      })),
    ];
    return <CinemaFooter
      models={engineLinks} comparisons={comparisonLinks} examples={exampleLinks}
      uses={useCaseLinks} product={productLinks} company={companyLinks} assistants={assistants}
      legal={localizedPolicyLinks} preferences={manageCookiesLabel} onPreferences={openCookiePreferences}
    />;
  }

  return (
    <footer className="marketing-editorial-footer studio-directory-footer border-t border-hairline bg-surface">
      <div className="container-page flex flex-col gap-8 py-10">
        <div className="studio-footer-opening"><p>{locale === 'zh' ? '把灵感，留在画面里。' : locale === 'fr' ? 'Faites place à vos idées.' : locale === 'es' ? 'Dale espacio a tus ideas.' : 'Make room for your ideas.'}</p><Link href="/app" prefetch={false}>{labelFor('nav.cta', 'Open studio')} <span aria-hidden="true">↗</span></Link></div>
        <div className="flex items-center justify-between gap-4 text-sm text-text-muted">
          <Link
            currentLocale={locale}
            href="/"
            prefetch={false}
            className="inline-flex items-center gap-4 font-display text-lg font-semibold tracking-tight text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            <BrandLockup caption={locale === 'zh' ? '每一个想法，都值得成片。' : 'MAKE ROOM FOR YOUR NEXT IDEA.'} />
          </Link>
          <div className="flex items-center gap-4 md:gap-6">
            <div className="flex items-center gap-1">
              <LanguageToggle variant="icon" />
            </div>
          </div>
        </div>

        <MarketingFooterAssistants assistants={assistants} copy={{
          title: labelFor('footer.mcpFeature.title', 'Create with your AI assistant.'),
          body: labelFor('footer.mcpFeature.body', 'Your models and credits, from your conversation.'),
          cta: labelFor('footer.mcpFeature.cta', 'Discover Keyvo MCP'),
          docs: labelFor('footer.mcpFeature.docs', 'MCP documentation'),
          anchors: Object.fromEntries(['claude', 'chatgpt', 'codex', 'openclaw', 'n8n'].map(id => [id, labelFor(`footer.mcpFeature.anchors.${id}`, id)])),
        }} />
        <StudioFooterDepartments t={t} departments={navigation.departments} />
        <details className="production-footer-reference"><summary>{labelFor('nav.dropdown.screening.reference', 'Production reference')}</summary>
        <div className="studio-footer-directory grid grid-cols-2 gap-x-4 gap-y-6 text-text-secondary sm:gap-x-6 sm:gap-y-8 md:grid-cols-3 lg:grid-cols-5 lg:gap-x-8">
          <div>
            <p className={sectionTitleClass}>{enginesTitle}</p>
            <nav className="mt-3 flex flex-col gap-2" aria-label={enginesTitle}>
              {engineLinks.map((item) => (
                <Link currentLocale={locale} key={item.key} href={item.href} prefetch={false} className={linkClass}>
                  {item.label}
                  {item.badgeLabel ? (
                    <>
                      {' '}
                      <span className="marketing-new-badge ml-1.5 align-middle">{item.badgeLabel}</span>
                    </>
                  ) : null}
                </Link>
              ))}
            </nav>
          </div>
          <div>
            <p className={sectionTitleClass}>{examplesTitle}</p>
            <nav className="mt-3 flex flex-col gap-2" aria-label={examplesTitle}>
              {exampleLinks.map((item) => (
                <Link currentLocale={locale} key={item.key} href={item.href} prefetch={false} className={linkClass}>
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div>
            <p className={sectionTitleClass}>{productTitle}</p>
            <nav className="mt-3 flex flex-col gap-2" aria-label={productTitle}>
              {productLinks.map((item) => (
                <Link currentLocale={locale} key={item.key} href={item.href} prefetch={false} className={linkClass}>
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div>
            <p className={sectionTitleClass}>{companyTitle}</p>
            <nav className="mt-3 flex flex-col gap-2" aria-label={companyTitle}>
              {companyLinks.map((item) => (
                <Link currentLocale={locale} key={item.key} href={item.href} prefetch={false} className={linkClass}>
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        </details>
        <div className="border-t border-hairline pt-6">
          <p className={sectionTitleClass}>{policiesTitle}</p>
          <nav className="mt-3 flex flex-wrap gap-4" aria-label={policiesTitle}>
            {localizedPolicyLinks.map((item) => (
              <Link
                currentLocale={locale}
                key={`policy-${item.href}`}
                href={item.href}
                prefetch={false}
                locale={item.locale === true ? undefined : false}
                className={linkClass}
              >
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={openCookiePreferences}
              className={linkClass}
            >
              {manageCookiesLabel}
            </button>
          </nav>
          <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
            <span>© {new Date().getFullYear()} {PRODUCT_BRAND_NAME}</span>
            <IcpFiling className="transition hover:text-text-primary" />
          </p>
        </div>
      </div>
    </footer>
  );
}
