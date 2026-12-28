import type { RefObject } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, Plus } from 'lucide-react';
import type { AppLocale } from '@/i18n/locales';
import { miloPackPrice, miloWalletTopUpHint } from '@/components/milo/milo-credit-format';
import { STUDIO_SOL_PACK_CENTS } from '@/lib/studio/assistance-contract';
import styles from './studio-assistance-credits.module.css';

export type Pack = typeof STUDIO_SOL_PACK_CENTS[number];
export type PackReview = {
  amountCents: Pack;
  expectedRevision: number;
  tariffVersion: string;
  purchaseKey: string;
  remaining: number;
  rate: number;
};
type CommonProps = { locale: AppLocale; disabled: boolean };

type OptionsProps = CommonProps & {
  pack: Pack;
  rate: number;
  opener: RefObject<HTMLButtonElement>;
  restore: boolean;
  collapsed: boolean;
  onPick: (pack:Pack) => void;
  onReview: () => void;
};

export function MiloCreditPacks({locale, disabled, pack, rate, collapsed, onPick, onReview, opener, restore}: OptionsProps) {
  const t = (en:string,fr:string,es:string,zh?:string) => locale === 'fr' ? fr : locale === 'es' ? es : locale === 'zh' ? zh ?? en : en;
  const number = new Intl.NumberFormat(locale);
  const price = (amount: Pack) => miloPackPrice(locale, amount);
  const dollar = miloPackPrice(locale, 100);
  const title = t('Add credits','Ajouter des crédits','Añadir créditos', '增加积分');
  const options = <section className={styles.packs}>
    {!collapsed && <h3>{title}</h3>}
    <div className={styles.packOptions} role="group" aria-label={t('Milo pack price','Prix du pack Milo','Precio del pack de Milo', 'Milo 积分包价格')}>
      {STUDIO_SOL_PACK_CENTS.map(amount => <button key={amount} type="button" disabled={disabled}
        aria-pressed={pack === amount} onClick={() => onPick(amount)}>
        <strong>{price(amount)}</strong>{' '}<small>{number.format(amount * rate / 100)} {t('credits','crédits','créditos', '积分')}</small>
      </button>)}
    </div>
    <button type="button" ref={opener} className={styles.primary} disabled={disabled} onClick={onReview}>
      {t('Review '+price(pack)+' Milo pack','Vérifier le pack Milo à '+price(pack),'Revisar el pack de Milo de '+price(pack), '核对 '+price(pack)+' 的 Milo 积分包')}
      <ArrowRight size={16} aria-hidden/>
    </button>
    <small>
      {t(number.format(rate)+' Milo credits = '+dollar+' · One-time purchase',
        number.format(rate)+' crédits Milo = '+dollar+' · Achat ponctuel',
        number.format(rate)+' créditos de Milo = '+dollar+' · Compra única',
        dollar+' = '+number.format(rate)+' Milo 积分 · 一次性购买')}
      <br />{miloWalletTopUpHint(locale)}
    </small>
  </section>;
  return collapsed ? <details className={styles.addCredits} open={restore || undefined}>
    <summary><span><Plus size={16} aria-hidden/>{title}</span><ChevronDown size={16} aria-hidden/></summary>
    {options}
  </details> : options;
}

type ReviewProps = CommonProps & {
  mode: string;
  review: PackReview;
  back: RefObject<HTMLButtonElement>;
  busy: boolean;
  stale: boolean;
  onBack: () => void;
  onConfirm: () => void;
};

export function MiloPackConfirmation({locale, disabled, mode, review, back, busy, stale, onBack, onConfirm}:ReviewProps) {
  const t = (en:string,fr:string,es:string,zh?:string) => locale === 'fr' ? fr : locale === 'es' ? es : locale === 'zh' ? zh ?? en : en;
  const number = new Intl.NumberFormat(locale);
  const {amountCents, remaining, rate} = review;
  const added = amountCents * rate / 100;
  const amount = miloPackPrice(locale, amountCents);
  return <section className={styles.purchase}>
    <button type="button" ref={back} className={styles.link} disabled={busy} onClick={onBack}>
      <ArrowLeft size={14} aria-hidden/> {t('Back to assistance','Retour à l’assistance','Volver al asistente', '返回助手')}
    </button>
    {stale ? <p role="alert" className={styles.notice}>{t(
      'Your balance or rate changed. Go back and review the pack again.',
      'Votre solde ou le tarif a changé. Revenez en arrière pour vérifier le pack.',
      'Tu saldo o la tarifa han cambiado. Vuelve atrás para revisar el pack.', '余额或费率已变更，请返回重新核对积分包。'
    )}</p> : <>
      <div className={styles.purchaseSummary}>
        <h3>{number.format(added)} {t('Milo credits','crédits Milo','créditos de Milo', 'Milo 积分')}</h3>
        <strong>{amount}</strong>
      </div>
      <dl>
        <div><dt>{t('Purchased credits left','Crédits achetés restants','Créditos comprados disponibles', '剩余购买积分')}</dt><dd>{number.format(remaining)}</dd></div>
        <div><dt>{t('This pack adds','Crédits du pack','Créditos del pack', '此包增加')}</dt><dd>+{number.format(added)}</dd></div>
        <div><dt>{t('New purchased balance','Nouveau solde acheté','Nuevo saldo comprado', '购买后的积分余额')}</dt><dd>{number.format(remaining + added)}</dd></div>
      </dl>
      <p>{t(
        'This one-time purchase deducts '+amount+' from your Keyvo balance. No automatic refills.',
        'Cet achat unique prélève '+amount+' sur votre solde Keyvo. Aucune recharge automatique.',
        'Esta compra única descuenta '+amount+' de tu saldo Keyvo. Sin recargas automáticas.', '本次一次性购买将从您的 Keyvo 余额扣除 '+amount+'，不会自动续充。'
      )}</p>
      <p>{t(
        'Confirming also selects Milo '+mode+' and enables your purchased credits after your included credits run out.',
        'La confirmation sélectionne également Milo '+mode+' et active les crédits achetés une fois les crédits inclus épuisés.',
        'Al confirmar, también seleccionas Milo '+mode+' y activas los créditos comprados cuando se agoten los incluidos.', '确认后将同时选择 Milo '+mode+'，并在赠送积分用完后启用购买积分。'
      )}</p>
      <button type="button" className={styles.primary} disabled={disabled} onClick={onConfirm}>
        {busy ? t('Purchasing…','Achat en cours…','Procesando…', '购买中…') : t('Confirm purchase · ','Confirmer l’achat · ','Confirmar compra · ', '确认购买 · ')+amount}
        <ArrowRight size={16} aria-hidden/>
      </button>
    </>}
  </section>;
}
