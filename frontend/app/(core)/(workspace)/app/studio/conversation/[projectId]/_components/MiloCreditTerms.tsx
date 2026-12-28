import { miloOfferEnd } from '@/components/milo/milo-credit-format';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import type { AppLocale } from '@/i18n/locales';
import type { StudioAssistanceStatus, studioCreditTariffForModel } from '@/lib/studio/assistance-contract';
import { getMcpIntegration } from '@/lib/mcp-integration-registry';
import { isKeyvoMcpUiHidden } from '@/config/keyvo-disabled-features';
import { formatAssistanceUsdCents, formatAssistanceUsdRate } from '@/lib/studio/assistance-money';
import { buildMarketingLocaleSwitchHref } from '@/lib/i18n/marketing-locale-switch';
import styles from './studio-assistance-credits.module.css';

const guides = (['chatgpt','claude','codex'] as const).map(getMcpIntegration)
  .filter(item => item.site.publication === 'live' && item.installation.directMcp === 'available');

type Props = {
  locale: AppLocale;
  mode: string;
  price: ReturnType<typeof studioCreditTariffForModel>;
  launch: StudioAssistanceStatus['launch'];
  tasksEnabled?: boolean;
  composer: boolean;
};

export function MiloCreditTerms({locale, mode, price, launch, tasksEnabled, composer}: Props) {
  const t = (en:string,fr:string,es:string,zh?:string) => locale === 'fr' ? fr : locale === 'es' ? es : locale === 'zh' ? zh ?? en : en;
  const href = (pathname:string, hash='') => buildMarketingLocaleSwitchHref({pathname,targetLocale:locale,hash});
  const cent = formatAssistanceUsdCents(1);
  const end = launch && miloOfferEnd(locale, launch.endsAt);

  return <details className={styles.terms}>
    <summary>{t('How credits & pricing work','Comprendre les crédits et les tarifs','Cómo funcionan los créditos y las tarifas', '积分与计费说明')}
      <ChevronDown size={15} aria-hidden="true"/>
    </summary>
    <p>{t(
      'Studio and Create share one Milo balance. Included credits reset each calendar month in UTC. Unused monthly credits expire. Purchased packs never expire and never refill automatically.',
      'Studio et Create partagent le même solde Milo. Les crédits inclus se renouvellent chaque mois en UTC, sans report. Les packs achetés restent disponibles sans expiration ni recharge automatique.',
      'Studio y Create comparten el saldo de Milo. Los créditos incluidos se renuevan cada mes en UTC y no se acumulan. Los packs comprados no caducan ni se recargan automáticamente.', 'Studio 和创作页面共用同一份 Milo 余额。赠送积分按 UTC 自然月重置，未用完的当月积分作废。购买的积分包永不过期，也不会自动续充。'
    )}</p>
    {mode !== 'Lite' && <>
      <p>{launch ? t(
        'Usage is billed at cost and rounded down to whole cents per message. Launch offer ends ',
        'Le coût réel de chaque message est arrondi au centime inférieur. Offre de lancement jusqu’au ',
        'Se cobra el costo real por mensaje, redondeado al centavo inferior. Oferta de lanzamiento hasta el ', '按实际成本计费，每条消息向下取整到 '+cent+'。上线优惠截至 '
      ) : t(
        'A longer conversation or more references can cost more. We add up the calls for each message and round up to the next cent.',
        'Les longues conversations et les références peuvent coûter davantage. Le total des appels par message est arrondi au centime supérieur.',
        'Las conversaciones largas y las referencias pueden costar más. Sumamos las llamadas de cada mensaje y redondeamos al centavo superior.', '对话越长、参考素材越多，费用可能越高。每条消息的多次调用费用相加后，向上取整到 '+cent+'。'
      )}{launch && <><time dateTime={launch.endsAt}>{end}</time>{locale === 'zh' ? '。' : '.'}</>}</p>
      <p>{mode} · {t('Per million tokens','Par million de jetons','Por millón de tokens', '每百万 token')}
        {' · '}{formatAssistanceUsdRate(price.noncachedInputUsdPerMillion)} {t('input','entrée','entrada', '输入')}
        {' · '}{formatAssistanceUsdRate(price.cachedInputUsdPerMillion)} {t('cached input','entrée en cache','entrada en caché', '缓存输入')}
        {'cacheWriteUsdPerMillion' in price && <>{' · '}{formatAssistanceUsdRate(Number(price.cacheWriteUsdPerMillion))} {t('cache write','écriture en cache','escritura en caché', '缓存写入')}</>}
        {' · '}{formatAssistanceUsdRate(price.outputUsdPerMillion)} {t('output including reasoning','sortie avec raisonnement','salida incluido el razonamiento', '输出（含推理）')}{locale === 'zh' ? '。' : '.'}
      </p>
    </>}
    <p>{composer ? t(
      'Stopping the wait does not cancel a request already sent. Use Check reply to recover it without sending it twice.',
      'Arrêter l’attente n’annule pas une demande déjà envoyée. Vérifiez la réponse pour la récupérer sans renvoi.',
      'Dejar de esperar no cancela una solicitud enviada. Comprueba la respuesta para recuperarla sin repetir la solicitud.', '停止等待不会取消已发出的请求。使用“查看回复”即可取回结果，不会重复发送。'
    ) : tasksEnabled ? t(
      'When you resume a request, previous usage still counts. You decide whether to raise its credit limit.',
      'Quand vous reprenez une demande, les crédits déjà utilisés restent décomptés. Vous décidez si vous relevez le plafond.',
      'Al reanudar una solicitud se conserva el consumo anterior. Tú decides si aumentas su límite de créditos.', '继续某个请求时，此前用量仍会计入。是否提高积分上限由您决定。'
    ) : t(
      'One message may need up to four calls, including retries.',
      'Un message peut demander jusqu’à quatre appels, nouvelles tentatives comprises.',
      'Un mensaje puede necesitar hasta cuatro llamadas, incluidos los reintentos.', '一条消息最多可能需要四次调用（含重试）。'
    )}</p>
    {isKeyvoMcpUiHidden() ? null : (
      <div className={styles.mcp}>
        <a href={href('/mcp')} target="_blank" rel="noopener noreferrer">
          {t('Use your own assistant via MCP','Utilisez votre assistant via MCP','Usa tu asistente mediante MCP', '通过 MCP 使用您自己的助手')} <ArrowUpRight size={13} aria-hidden/>
        </a>
        <nav aria-label={t('MCP connection guides','Guides de connexion MCP','Guías de conexión MCP', 'MCP 连接指南')}>
          {guides.map(item => <a key={item.id} href={href(item.englishPath,'setup')} target="_blank" rel="noopener noreferrer">{item.label}</a>)}
        </nav>
        <p>{t('Your assistant’s plan and usage limits apply.','Les conditions et limites de votre assistant s’appliquent.','Se aplican el plan y los límites de tu asistente.', '受您所用助手的套餐和用量限制约束。')}</p>
      </div>
    )}
  </details>;
}
