import type {ImageDraft} from '@/lib/studio/image-conversation-contract';
import type {StudioGenerationActor} from '@/server/agent-api/generation-actor';
import {AgentApiError} from '@/server/agent-api/errors';
import type {StudioTaskExecution} from './execution';
import {StudioTaskStop} from './policy';
import {studioOutputLimitMessage} from '../conversation-language';
import {readStudioTaskRow,readStudioTaskUsage} from './repository';
export async function studioTaskStopDraft(actor:StudioGenerationActor,execution:StudioTaskExecution,error:unknown):Promise<ImageDraft> {
  const reason=error instanceof StudioTaskStop?error.reason:error instanceof AgentApiError&&error.code==='ACCOUNT_RESTRICTED'?'permission':'funding';
  const usage=await readStudioTaskUsage(await readStudioTaskRow(actor,execution.taskRequestId));
  const locale=execution.locale??'en';
  if(reason==='output') {
    const steps=usage.completedCalls;
    const credits=usage.consumedCredits;
    const recorded=locale==='zh'?`Milo 在 ${steps} 次调用中使用了 ${credits} 助手积分。`:locale==='fr'?`Milo a utilisé ${credits} crédit${credits>1?'s':''} d’assistance en ${steps} appel${steps>1?'s':''}.`
      :locale==='es'?`Milo ha usado ${credits} crédito${credits===1?'':'s'} de asistencia en ${steps} llamada${steps===1?'':'s'}.`
      :`Milo used ${credits} assistance credit${credits===1?'':'s'} in ${steps} model call${steps===1?'':'s'}.`;
    const message=studioOutputLimitMessage[locale];
    return {reply:`${recorded} ${message}`,image:null,continuation:{reason:'output_limit',completedEdits:0,lastError:{code:'TASK_OUTPUT',message}}};
  }
  const explanations={budget:'The next call would exceed this task credit ceiling.',steps:'This task reached its current step allowance.',deadline:'This task reached its time allowance.',context:'The current context needs a smaller selection or a more focused request.',funding:'Available assistance credits need attention; purchased usage remains paused unless you enable it.',provider:'Previous provider usage needs recovery before another call.',usage:'Previous provider usage remains unresolved.',permission:'A source, project or account permission needs attention.',unavailable:'New task dispatch is currently unavailable.'};
  const fr={budget:'Le prochain appel dépasserait le plafond de crédits de cette demande.',steps:'Cette demande a atteint son nombre d’étapes actuel.',deadline:'Cette demande a atteint sa durée autorisée.',context:'Le contexte nécessite une sélection plus courte ou une demande plus ciblée.',funding:'Les crédits disponibles nécessitent votre attention ; les crédits achetés restent suspendus tant que vous ne les réactivez pas.',provider:'Une réponse précédente doit être récupérée avant un nouvel appel.',usage:'Le coût d’un appel précédent reste à vérifier.',permission:'Un média, le projet ou les droits du compte nécessitent votre attention.',unavailable:'Les nouveaux appels sont temporairement indisponibles.'};
  const es={budget:'La siguiente llamada superaría el límite de créditos de esta solicitud.',steps:'La solicitud alcanzó su límite actual de pasos.',deadline:'La solicitud alcanzó su tiempo permitido.',context:'El contexto necesita una selección menor o una solicitud más concreta.',funding:'Revisa los créditos disponibles; los créditos comprados siguen suspendidos hasta que los reactives.',provider:'Es necesario recuperar una respuesta anterior.',usage:'El coste de una llamada anterior sigue pendiente.',permission:'Revisa el medio, proyecto o permisos de la cuenta.',unavailable:'Las nuevas llamadas no están disponibles temporalmente.'};
  const zh={budget:'下一次调用会超出任务积分上限。',steps:'任务已达到当前步骤上限。',deadline:'任务已达到处理时间上限。',context:'请减少素材或聚焦请求。',funding:'请检查助手积分，购买积分需要启用后才能使用。',provider:'需要先恢复此前供应商结果。',usage:'此前供应商用量尚未核实。',permission:'请检查素材、项目或账户权限。',unavailable:'新任务暂时不可调度。'};
  const reply=execution.locale==='zh'?`已记录 ${usage.completedCalls} 个模型步骤，已使用 ${usage.consumedCredits} 助手积分。${zh[reason]}已保存的工作保留。请从当前项目继续或简化请求；完整请求尚未确认完成。`:execution.locale==='fr'?`${usage.completedCalls} étapes sont enregistrées ; ${usage.consumedCredits} crédits d’assistance ont été consommés. ${fr[reason]} Le travail déjà enregistré est conservé. Continuez à partir du projet actuel ou simplifiez la demande ; la demande complète n’est pas encore terminée.`
    :execution.locale==='es'?`${usage.completedCalls} pasos registrados; ${usage.consumedCredits} créditos consumidos. ${es[reason]} El trabajo guardado se conserva. Continúa desde el proyecto actual o simplifica la solicitud; todavía no está terminada.`
    :`${usage.completedCalls} model steps are recorded; ${usage.consumedCredits} assistance credits were consumed. ${explanations[reason]} Some work may already be saved. Continue from the current project or simplify the request; the full request is not yet verified as finished.`;
  return {reply,image:null,
    continuation:{reason:'action_limit',completedEdits:0,lastError:{code:'TASK_'+reason.toUpperCase(),message:explanations[reason]}}};
}
