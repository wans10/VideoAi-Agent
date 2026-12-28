import type { StudioAssistanceProps } from './StudioAssistance.client';
import styles from './studio-assistance-credits.module.css';

type Props = Pick<StudioAssistanceProps,'locale'|'status'|'busy'|'error'|'refresh'> & {
  lite: boolean;
  unavailable: boolean;
};

export function MiloCreditNotices({locale,status,busy,error,refresh,lite,unavailable}: Props) {
  const t = (en:string,fr:string,es:string,zh?:string) => locale === 'fr' ? fr : locale === 'es' ? es : locale === 'zh' ? zh ?? en : en;
  return <>
    {error && <div role="alert" className={styles.notice}>
      <p>{error === 'STALE' ? t(
        'Your credits or tariff changed. Refresh, then review your choice again.',
        'Vos crédits ou le tarif ont changé. Actualisez puis vérifiez votre choix.',
        'Tus créditos o la tarifa han cambiado. Actualiza los datos y revisa tu elección.', '积分或费率已变更，请刷新后重新核对您的选择。'
      ) : error === 'WALLET_INSUFFICIENT' ? t(
        'Your Keyvo balance cannot fund this pack. Top up your balance to continue.',
        'Votre solde Keyvo ne suffit pas pour ce pack. Rechargez-le pour continuer.',
        'Tu saldo de Keyvo no cubre este pack. Recárgalo para continuar.', 'Keyvo 余额不足以购买此积分包，请充值后继续。'
      ) : t(
        'We could not verify this operation. Refresh your credits before trying again.',
        'Nous n’avons pas pu vérifier cette opération. Actualisez vos crédits avant de réessayer.',
        'No hemos podido verificar la operación. Actualiza tu saldo antes de volver a intentarlo.', '无法核实此操作，重试前请刷新积分。'
      )}</p>
      <button type="button" className={styles.link} disabled={busy} onClick={() => void refresh()}>
        {t('Refresh usage','Actualiser l’utilisation','Actualizar consumo', '刷新用量')}
      </button>
      {error === 'WALLET_INSUFFICIENT' && <a href="/billing" target="_blank" rel="noopener noreferrer">
        {t('Top up balance','Recharger le solde','Recargar saldo', '充值')}
      </a>}
    </div>}
    {!!status?.unresolvedCalls && <p role="status" className={styles.notice}>{t(
      'A previous cost needs verification. Reserved credits stay on hold until settlement or a support release.',
      'Un coût précédent doit être vérifié. Les crédits réservés restent bloqués jusqu’à confirmation ou restitution par le support.',
      'Hay un costo pendiente de revisión. Los créditos reservados siguen retenidos hasta la liquidación o la intervención del equipo de soporte.', '此前有一笔费用待核实。预留积分将保持冻结，直至结算或由客服释放。'
    )} <a href="/contact" target="_blank" rel="noopener noreferrer">{t('Contact support','Contacter le support','Contactar con soporte', '联系客服')}</a></p>}
    {unavailable && <p role="status" className={styles.notice}>{lite ? t(
      'Lite is temporarily unavailable. Your monthly and purchased credits stay intact.',
      'Lite est temporairement indisponible. Vous conservez vos crédits inclus et achetés.',
      'Lite no está disponible por el momento. Conservas tus créditos incluidos y comprados.', 'Lite 暂时不可用，赠送积分和购买积分均保持不变。'
    ) : t(
      'Included assistance is temporarily unavailable. Buying a pack will not restore free assistance. Your credits stay intact.',
      'L’assistance incluse est temporairement indisponible. Acheter un pack ne rétablit pas le service. Vos crédits sont conservés.',
      'La asistencia incluida no está disponible por el momento. Comprar un pack no restablece el servicio. Conservas tus créditos.', '赠送的助手服务暂时不可用，购买积分包不会恢复该服务。您的积分保持不变。'
    )}</p>}
    {!status && !error && <p role="status">{t('Checking your credits…','Vérification de vos crédits…','Consultando tus créditos…', '正在查询您的积分…')}</p>}
    {status && (!status.enabled || !status.credits) && <p role="status">{t(
      'Milo credits are unavailable in this environment.',
      'Les crédits Milo sont indisponibles dans cet environnement.',
      'Los créditos de Milo no están disponibles en este entorno.', '当前环境不提供 Milo 积分。'
    )}</p>}
  </>;
}
