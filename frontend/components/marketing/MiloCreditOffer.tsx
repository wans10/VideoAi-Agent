import NextLink from 'next/link';
import { ArrowRight, AudioLines } from 'lucide-react';
import type { AppLocale } from '@/i18n/locales';
import { miloOfferEnd, miloPackPrice, miloWalletTopUpHint } from '@/components/milo/milo-credit-format';
import {
  MILO_LAUNCH_BONUS, MILO_LAUNCH_MAX_CREDITS, STUDIO_SOL_CREDITS_PER_DOLLAR,
  STUDIO_SOL_MONTHLY_CREDITS, STUDIO_SOL_PACK_CENTS,
} from '@/lib/studio/assistance-contract';
import { studioAssistancePolicy } from '@/server/studio/assistance-policy';
import { MiloOfferWindow } from './MiloOfferWindow.client';
import styles from './milo-credit-offer.module.css';

type Props = {
  locale: AppLocale;
  location: 'studio_modes' | 'milo_levels' | 'pricing' | 'payg';
};

// Server component. Project the same approved policy and pack prices as the
// account ledger. No account data or environment object crosses the boundary.
export function MiloCreditOffer({ locale, location }: Props) {
  const t = (en: string, fr: string, es: string, zh?: string) => locale === 'fr' ? fr : locale === 'es' ? es : locale === 'zh' ? zh ?? en : en;
  const format = new Intl.NumberFormat(t('en-US', 'fr-FR', 'es-419', 'zh-CN'));
  const { launch } = studioAssistancePolicy();
  const base = STUDIO_SOL_MONTHLY_CREDITS;
  const unit = t('Milo credits', 'crédits Milo', 'créditos de Milo', 'Milo 积分');

  function allowance(endsAt?: string) {
    return <div className={styles.allowance} data-nosnippet={endsAt ? '' : undefined}>
      <div className={styles.eyebrow}><AudioLines size={17} aria-hidden /> {t('Shared by Standard and Max', 'Solde commun à Standard et Max', 'Saldo compartido entre Standard y Max', 'Standard 和 Max 共用')}</div>
      <h3 className={styles.amount}>
        <strong>{format.format(base + (endsAt ? MILO_LAUNCH_BONUS : 0))}</strong>{' '}
        <span>{unit} {endsAt ? t('included this month', 'inclus ce mois-ci', 'incluidos este mes', '（本月可用）') : t('per month', 'par mois', 'al mes', '/ 月')}</span>
      </h3>
      {endsAt ? <>
        <div className={styles.breakdown}>
          <span>{format.format(base)} {t('per month', 'par mois', 'al mes', '/ 月')}</span>
          <strong>+ {format.format(MILO_LAUNCH_BONUS)} {t('launch bonus', 'offerts au lancement', 'extra de lanzamiento', '上线赠送')}</strong>
        </div>
        <p>
          {t('Up to ', 'Jusqu’à ', 'Hasta ', '每条消息最多 ')}{format.format(MILO_LAUNCH_MAX_CREDITS)} {t('credits per message.', 'crédits par message.', 'créditos por mensaje.', '积分。')}{' '}
          <span>{t('Offer ends ', 'Fin de l’offre le ', 'Oferta hasta el ', '优惠截至 ')}<time dateTime={endsAt}>{miloOfferEnd(locale, endsAt)}</time>{locale === 'zh' ? '。' : '.'}</span>
        </p>
      </> : <p>{t(
        'Usage varies by request. Included credits reset on the first of each month at 00:00 UTC.',
        'Le coût dépend de la demande. Les crédits inclus se renouvellent le premier de chaque mois à minuit UTC.',
        'El consumo depende de la solicitud. Los créditos incluidos se renuevan el primer día de cada mes a las 00:00 UTC.', '实际用量因请求而异。赠送积分于每月 1 日 00:00（UTC）重置。',
      )}</p>}
    </div>;
  }

  return <aside id="milo-credits" className={styles.offer} aria-label={t(
    'Milo credits and prices', 'Crédits et tarifs de Milo', 'Créditos y precios de Milo', 'Milo 积分与价格',
  )}>
    {launch ? <MiloOfferWindow key={launch.endsAt} endsAt={launch.endsAt} fallback={allowance()}>
      {allowance(launch.endsAt)}
    </MiloOfferWindow> : allowance()}
    <div className={styles.packs}>
      <div className={styles.heading}>
        <h3>{t('Optional Milo packs', 'Recharges Milo en option', 'Recargas opcionales de Milo', '可选 Milo 积分包')}</h3>
        <NextLink className={styles.review} prefetch={false} href={`/api/studio/marketing-entry?lang=${locale}&panel=credits`}
          data-analytics-event="cta_click" data-analytics-cta-name="studio_credit_packs"
          data-analytics-cta-location={location} data-analytics-target-family="studio">
          {t('View packs', 'Voir les packs', 'Ver paquetes', '查看积分包')}<ArrowRight size={16} aria-hidden />
        </NextLink>
      </div>
      <ul aria-label={t('Optional Milo credit packs', 'Recharges de crédits Milo', 'Paquetes opcionales de créditos de Milo', '可选 Milo 积分包列表')}>
        {STUDIO_SOL_PACK_CENTS.map(cents => <li key={cents}>
          <strong>{miloPackPrice(locale, cents)}</strong>{' '}
          <span>{format.format(cents * STUDIO_SOL_CREDITS_PER_DOLLAR / 100)} <span>{t('credits', 'crédits', 'créditos', '积分')}</span></span>
        </li>)}
      </ul>
      <p>
        {t(
          'You confirm each purchase from your wallet.',
          'Vous validez chaque achat sur votre solde Keyvo.',
          'Confirmas cada compra con tu saldo de Keyvo.', '每次购买均需您确认，从钱包余额扣款。',
        )}{' '}{miloWalletTopUpHint(locale)}{' '}{t(
          'Packs never expire or renew automatically.',
          'Les packs restent valables sans limite de temps ni renouvellement automatique.',
          'Los packs no caducan ni se renuevan automáticamente.', '积分包永不过期，也不会自动续购。',
        )}{' '}
        <span className={styles.media}>{t(
          'Video, image and audio generation costs extra.',
          'La génération de vidéos, d’images et de son est facturée à part.',
          'Generar videos, imágenes y audio tiene un costo aparte.', '视频、图片和音频生成另行计费。',
        )}</span>
      </p>
    </div>
  </aside>;
}
