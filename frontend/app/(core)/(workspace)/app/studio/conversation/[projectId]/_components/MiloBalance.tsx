import { miloPackPrice } from '@/components/milo/milo-credit-format';
import { CUSTOMER_CURRENCY, formatWalletBalance } from '@/lib/customer-currency';
import { MILO_LAUNCH_BONUS, STUDIO_SOL_MONTHLY_CREDITS } from '@/lib/studio/assistance-contract';
import type {ReactNode} from 'react';
import {ChevronDown, Wallet} from 'lucide-react';
import type {AppLocale} from '@/i18n/locales';
import type {StudioAssistanceStatus, StudioCreditBalance, StudioCreditQuantity} from '@/lib/studio/assistance-contract';
import styles from './studio-assistance-credits.module.css';

type Props = {
  locale: AppLocale;
  credits: StudioCreditBalance;
  paid: boolean;
  simulated: boolean;
  launch: StudioAssistanceStatus['launch'];
  controls?: ReactNode;
};

// Display the two server balances independently. Reserved and paused funds are
// not spendable, and a launch grant must never be promised at the next renewal.
export function MiloBalance({locale,credits,paid,simulated,launch,controls}:Props) {
  const t=(en:string,fr:string,es:string,zh?:string)=>locale==='fr'?fr:locale==='es'?es:locale==='zh'?zh??en:en;
  const formatter=new Intl.NumberFormat(locale);
  const number=(n:number)=>formatter.format(n);
  const {included,purchased}=credits;
  // A granted lot stays in the account until the end of its UTC month,
  // even when new grants have stopped. Never add anything to the balance here.
  const includesLaunch = included.total === STUDIO_SOL_MONTHLY_CREDITS + MILO_LAUNCH_BONUS;
  const packPrice=(item:StudioCreditBalance['purchased']['packs'][number])=>{
    if(CUSTOMER_CURRENCY!=='CNY')return miloPackPrice(locale,item.amountCents);
    return item.paidCurrency&&item.paidAmountCents!=null?formatWalletBalance(item.paidAmountCents/100,item.paidCurrency)
      :t('Original payment unavailable','Paiement initial indisponible','Pago inicial no disponible','原付款信息不可用');
  };
  const unit=t('credits','crédits','créditos', '积分');
  const reserved=(n:number)=>n>0?<span className={styles.held}>{number(n)} {t('reserved','réservés','reservados', '已预留')}</span>:null;
  const renewal=new Intl.DateTimeFormat(locale,{month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(included.renewsAt));
  function gauge(lot:StudioCreditQuantity, label:string, accessible:string, note:ReactNode, paused=false) {
    return <div className={styles.gauge} data-paused={paused||undefined}>
      <div>
        <span>{label}</span>
        <span><strong>{number(lot.remaining)}</strong> / {number(lot.total)} {unit}</span>
      </div>
      <progress aria-label={accessible} max={lot.total||1} value={lot.remaining}
        aria-valuetext={number(lot.remaining)+' / '+number(lot.total)+' '+unit}/>
      <small>{note} {reserved(lot.reserved)}</small>
    </div>;
  }
  return <section className={styles.usage} data-balance="">
    <div className={styles.usageTitle}>
      <h3><Wallet size={16} aria-hidden="true"/>{t('Your Milo credits','Vos crédits Milo','Tus créditos Milo', '您的 Milo 积分')}</h3>
      <span>{simulated?t('Simulation','Simulation','Simulación', '模拟'):t('Standard & Max','Standard et Max','Standard y Max', 'Standard 和 Max')}</span>
    </div>
    {gauge(included,t('Included this month','Inclus ce mois-ci','Incluidos este mes', '本月赠送'),
      t('Monthly included Milo credits remaining','Crédits Milo inclus restants','Créditos Milo incluidos disponibles', '剩余本月赠送 Milo 积分'),
      <>
        {includesLaunch && <span className={styles.allowanceParts} data-included-breakdown="">
          <span>{number(STUDIO_SOL_MONTHLY_CREDITS)} {t('monthly','par mois','al mes', '/ 月')}</span>
          <span>+ {number(MILO_LAUNCH_BONUS)} {t('launch bonus','offerts au lancement','extra de lanzamiento', '上线赠送')}</span>
        </span>}
        <span>{t('Used first · resets ','Utilisés en premier · remise à zéro le ','Se usan primero · reinicio el ', '优先使用 · 重置时间：')}<time dateTime={included.renewsAt}>{renewal} UTC</time></span>
      </>)}
    {launch?.giftAvailable&&!included.remaining&&<p role="status">{t('Launch credits available','Crédits de lancement disponibles','Créditos de lanzamiento disponibles', '上线赠送积分可领取')}</p>}
    {!!included.priorReserved&&<p className={styles.held} role="status">{number(included.priorReserved)} {t(
      'credits from earlier months remain reserved. They are separate from this month’s grant.',
      'crédits des mois précédents restent réservés, en dehors du solde de ce mois-ci.',
      'créditos de meses anteriores siguen reservados, aparte del saldo de este mes.', '积分为往月预留，与本月赠送额度分开计算。')}</p>}
    {purchased.total>0&&gauge(purchased,t('Purchased balance','Crédits achetés','Créditos comprados', '购买积分'),
      t('Purchased Milo credits remaining','Crédits Milo achetés restants','Créditos Milo comprados disponibles', '剩余购买 Milo 积分'),
      <span>{paid?t('Enabled after included credits','Actifs après les crédits inclus','Activos tras los incluidos', '赠送积分用完后启用'):t('Paused','En pause','En pausa', '已暂停')}
        {' · '}{number(purchased.total-purchased.remaining-purchased.reserved)} {t('used','utilisés','usados', '已使用')}</span>,!paid)}
    {controls}
    {purchased.packs.length>0&&<details className={styles.lots}>
      <summary>{t('Purchased packs','Packs achetés','Packs comprados', '已购积分包')} · {purchased.packs.length}<ChevronDown size={14} aria-hidden="true"/></summary>
      <ol>{purchased.packs.map((item,index)=><li key={item.id}>
        <div><span>{t('Pack','Pack','Pack','积分包')} {index+1} · {packPrice(item)}</span><span>{number(item.remaining)} / {number(item.total)}</span></div>
        <progress max={item.total||1} value={item.remaining} aria-label={t('Milo pack ','Pack Milo ','Pack Milo ','Milo 积分包 ')+(index+1)+t(' credits remaining',' · crédits restants',' · créditos disponibles',' 剩余积分')}/>
        {reserved(item.reserved)}
      </li>)}</ol>
      <p>{t('Included credits first, then packs in purchase order.','Les crédits inclus d’abord, puis les packs par ordre d’achat.','Primero los incluidos y luego los packs por orden de compra.', '先使用赠送积分，再按购买顺序使用积分包。')}</p>
    </details>}
  </section>;
}
