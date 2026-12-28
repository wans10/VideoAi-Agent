'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { miloLevelForModel } from '@/lib/studio/assistance-contract';
import { useStudioAssistance } from '../conversation/[projectId]/_hooks/useStudioAssistance';
import { StudioAssistanceCreditsDialog } from '../conversation/[projectId]/_components/StudioAssistanceCredits.client';

export function StudioCreditEntry({accountKey}:{accountKey:string}) {
  const {locale} = useI18n();
  const t = (en:string,fr:string,es:string,zh?:string) => locale==='fr'?fr:locale==='es'?es:locale==='zh'?zh??en:en;
  const {status,busy,choose,refresh,error} = useStudioAssistance(accountKey,false);
  const [open,setOpen]=useState(true);
  const [saved,setSaved]=useState(false);
  const trigger=useRef<HTMLButtonElement>(null);
  const ready=!!status?.credits;
  const failed=!ready && (!!error || !!status);
  const selected=status && miloLevelForModel(status.selectedModel);

  return <section className="flex h-full flex-col items-center justify-center gap-5 p-6 text-center">
    <h1 className="text-2xl font-medium">{t('Milo credits','Crédits Milo','Créditos de Milo', 'Milo 积分')}</h1>
    {saved && <p role="status">{t('Your Milo settings are up to date.','Vos réglages Milo sont à jour.','Tus ajustes de Milo están al día.', '您的 Milo 设置已更新。')}</p>}
    {ready ? <button className="rounded-full bg-primary px-5 py-3 font-medium text-white" ref={trigger}
      onClick={()=>setOpen(true)} type="button" aria-haspopup="dialog">
      {t('View balance and packs','Voir le solde et les packs','Ver saldo y packs', '查看余额和积分包')}
    </button> : failed ? <>
      <p role="alert">{t('We couldn’t load your Milo balance.','Votre solde Milo est indisponible.','No se ha podido cargar tu saldo de Milo.', '无法加载您的 Milo 余额。')}</p>
      <button type="button" className="underline" onClick={()=>void refresh()}>{t('Retry','Réessayer','Reintentar', '重试')}</button>
    </> : <p role="status">{t('Loading your balance…','Chargement du solde…','Cargando tu saldo…', '正在加载余额…')}</p>}
    <Link href="/app/studio" prefetch={false} className="text-sm underline">{t('Open Studio','Ouvrir Studio','Abrir Studio', '打开 Studio')}</Link>
    {ready && open && <StudioAssistanceCreditsDialog trigger={trigger} status={status} busy={busy} error={error}
      initialView={selected==='max'?'max':'standard'} initialTopUp locale={locale} conversationBusy={false}
      choose={choose} refresh={refresh} onChoice={()=>setSaved(true)} onClose={()=>setOpen(false)}/>}
  </section>;
}
