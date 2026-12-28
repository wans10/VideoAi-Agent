import styles from './ProductionBudget.module.css';
import { ArrowDown, ArrowUpRight, BadgeCheck, Compass, RotateCcw, Wallet } from 'lucide-react';
import { miloWalletTopUpMinimum } from '@/components/milo/milo-credit-format';
import { TOPUP_TIERS } from '@/config/topupTiers';
import type { AppLocale } from '@/i18n/locales';
import { Link } from '@/i18n/navigation';
import type { ReactNode } from 'react';
import { CUSTOMER_CURRENCY } from '@/lib/customer-currency';

type PricingHeroSectionProps = {
  locale?: AppLocale;
  badges?: string[];
  calculatorHref?: string;
  calculatorLabel?: string;
  compareHref?: string;
  compareLabel?: string;
  eyebrow?: string;
  subtitle?: string;
  supportingLine?: string;
  title?: string;
  children?: ReactNode;
};

const BENEFIT_ICONS = [BadgeCheck, Compass, Wallet, RotateCcw];

const DEFAULT_BADGES = ['No subscription', 'Guest preview', `Starter credits from ${CUSTOMER_CURRENCY === 'CNY' ? '¥80' : '$10'}`, 'Wallet credit for technical failures'];

export function PricingHeroSection({
  locale = 'en',
  badges = DEFAULT_BADGES,
  calculatorHref = '/app',
  calculatorLabel = 'Open app for live pricing before you generate',
  compareHref = '#video-pricing',
  compareLabel = 'Compare prices below',
  eyebrow = 'Keyvo Pricing',
  subtitle = 'Compare video, image, audio and tool costs before you generate.',
  supportingLine = 'Pay as you go. Review the exact price in the app before you generate.',
  title = 'AI Video Pricing Comparison',
  children,
}: PricingHeroSectionProps) {
  const illustrated = process.env.MAXVIDEOAI_PUBLIC_PAGES === 'v3';
  // Keyvo customers top up in CNY, so quote the smallest CNY tier instead of the USD wallet minimum.
  const minimum = CUSTOMER_CURRENCY === 'CNY' ? TOPUP_TIERS[0].label : miloWalletTopUpMinimum(locale);
  return (
    <header className={`${styles.hero} min-h-[260px]`}>
      <div className={`container-page ${styles.opening}`}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h1>{title}</h1>
        <div className={styles.brief}>
          <div><p className={styles.intro}>{subtitle}</p><p className={styles.support}>{supportingLine}</p></div>
          <div className={styles.actions}>
            <Link href={calculatorHref} prefetch={false} className={styles.primary}>{calculatorLabel}<ArrowUpRight size={17}/></Link>
            <Link href={compareHref}>{compareLabel}<ArrowDown size={17}/></Link>
          </div>
        </div>
        <ul className={styles.terms}>
          {badges.map((badge, index) => {
            const Icon = BENEFIT_ICONS[index];
            return (
              <li key={badge}>
                {illustrated && Icon ? <Icon size={16} strokeWidth={1.7} aria-hidden /> : null}
                {badge.replace('{minimum}', () => minimum)}
              </li>
            );
          })}
        </ul>
      </div>
      {children}
    </header>
  );
}
