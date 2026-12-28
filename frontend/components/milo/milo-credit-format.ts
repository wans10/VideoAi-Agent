import { TOPUP_TIERS, USD_TOPUP_TIERS } from '@/config/topupTiers';
import type { AppLocale } from '@/i18n/locales';
import { CUSTOMER_CURRENCY } from '@/lib/customer-currency';
import { formatAssistanceUsdCents } from '@/lib/studio/assistance-money';

export function miloPackPrice(locale: AppLocale, cents: number) {
  // Pack amounts are USD facts; the CNY build debits and shows the converted amount.
  if (CUSTOMER_CURRENCY === 'CNY') return formatAssistanceUsdCents(cents);
  return locale === 'fr' ? `${cents / 100} $` : `$${cents / 100}`;
}

export function miloWalletTopUpMinimum(locale: AppLocale) {
  // CNY top-up tiers are already customer amounts and must not be converted again.
  if (CUSTOMER_CURRENCY === 'CNY') return TOPUP_TIERS[0].label;
  return miloPackPrice(locale, Math.min(...USD_TOPUP_TIERS.map(tier => tier.amountCents)));
}

// A Milo pack spends existing funds. Adding money to that wallet is a separate transaction.
export function miloWalletTopUpHint(locale: AppLocale) {
  const minimum = miloWalletTopUpMinimum(locale);
  if (locale === 'fr') return `Recharge du portefeuille dès ${minimum}.`;
  if (locale === 'es') return `Puedes recargar tu billetera desde ${minimum}.`;
  if (locale === 'zh') return `钱包最低充值 ${minimum}。`;
  return `Wallet top-ups start at ${minimum}.`;
}

// Use an explicit UTC time for the end of the offer. A date alone can imply
// that the price cap is valid until midnight in the visitor's time zone.
export function miloOfferEnd(locale: AppLocale, endsAt: string) {
  const end = new Date(endsAt);
  const day = new Intl.DateTimeFormat(locale, {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  }).format(end);
  const at = locale === 'fr' ? ' à ' : locale === 'es' ? ' a las ' : locale === 'zh' ? ' ' : ' at ';
  return `${day}${at}${end.toISOString().slice(11, 16)} UTC`;
}
