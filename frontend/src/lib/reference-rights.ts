export const REFERENCE_RIGHTS_VERSION = '2026-11-30';
export const REFERENCE_RIGHTS_PATH = '/account/reference-rights';
export const REFERENCE_RIGHTS_REQUIRED = 'REFERENCE_RIGHTS_REQUIRED';

export function usesReferenceMedia(input: unknown): boolean {
  if (!input || typeof input !== 'object') return false;
  const body = input as Record<string, unknown>;
  const arrayFields = ['inputs', 'attachments', 'references', 'referenceImages', 'reference_images', 'imageUrls', 'elements', 'characterReferences'];
  const mediaFields = ['imageUrl', 'image_url', 'endImageUrl', 'audioUrl', 'audio_url', 'maskUrl', 'voiceSampleUrl', 'sourceVideoUrl', 'mediaUrl', 'videoUrl', 'sourceJobId', 'characterId'];
  return arrayFields.some(key => Array.isArray(body[key]) && body[key].length > 0)
    || mediaFields.some(key => typeof body[key] === 'string' && body[key].trim().length > 0)
    || Boolean(body.extraInputValues && typeof body.extraInputValues === 'object' && 'source_job_id' in body.extraInputValues && body.extraInputValues.source_job_id)
    || Boolean(body.klingDraft && typeof body.klingDraft === 'object' && 'draftJobId' in body.klingDraft)
    || Boolean(body.seedanceWorkflow && typeof body.seedanceWorkflow === 'object' && 'draftJobId' in body.seedanceWorkflow);
}

const referenceUploads = new Set(['/api/tools/storyboard/frame', '/api/tools/character-studio/recast/prepare', '/api/uploads/image', '/api/uploads/video', '/api/uploads/audio',
  '/api/uploads/video/direct', '/api/uploads/video/multipart/start']);
const generationPaths = new Set(['/api/generate', '/api/images/generate', '/api/audio/generate', '/api/tools/character-builder',
  '/api/tools/background-removal', '/api/tools/angle', '/api/tools/upscale', '/api/tools/upscale/image', '/api/tools/upscale/video']);

export function needsReferencePreflight(path: string, method: string | undefined, body: BodyInit | null | undefined) {
  if (method?.toUpperCase() !== 'POST') return false;
  if (referenceUploads.has(path)) return true;
  if (!generationPaths.has(path) || typeof body !== 'string') return false;
  try { return usesReferenceMedia(JSON.parse(body)); } catch { return false; }
}

export const referenceRightsCopy = {
  en: {
    title: 'Using references', rule: 'I agree to use only references I have the rights to. For every identifiable person, I will obtain authorization for the intended use of their image or voice and its processing by Keyvo and its providers, and keep proof available on request.',
    accept: 'Agree and continue', cancel: 'Cancel', terms: 'Read the reference rules', done: 'Accepted. You can return to your creation or assistant.', error: 'Could not save your acceptance. Please try again.', mismatch: 'Sign in with the Keyvo account connected to your assistant.', login: 'Sign in',
  },
  fr: {
    title: 'Utiliser des références', rule: 'Je m’engage à utiliser des références dont je détiens les droits. Pour chaque personne identifiable, j’obtiendrai l’autorisation d’utiliser son image ou sa voix pour la création prévue et de la faire traiter par Keyvo et ses prestataires. Je conserverai un justificatif à fournir sur demande.',
    accept: 'Accepter et continuer', cancel: 'Annuler', terms: 'Lire les règles sur les références', done: 'C’est enregistré. Vous pouvez revenir à votre création ou à votre assistant.', error: 'L’acceptation n’a pas pu être enregistrée. Veuillez réessayer.', mismatch: 'Connectez-vous avec le compte Keyvo associé à votre assistant.', login: 'Se connecter',
  },
  es: {
    title: 'Usar referencias', rule: 'Me comprometo a usar referencias para las que tengo los derechos. Para cada persona identificable, obtendré autorización para usar su imagen o voz en la creación prevista y para que Keyvo y sus proveedores la procesen. Conservaré un comprobante para presentarlo si se solicita.',
    accept: 'Aceptar y continuar', cancel: 'Cancelar', terms: 'Leer las condiciones sobre referencias', done: 'Aceptación registrada. Puedes volver a tu creación o a tu asistente.', error: 'No se pudo guardar tu aceptación. Inténtalo de nuevo.', mismatch: 'Inicia sesión con la cuenta de Keyvo conectada a tu asistente.', login: 'Iniciar sesión',
  },
  zh: {
    title: '使用参考素材', rule: '我同意仅使用我拥有相应权利的参考素材。对于每一位可识别的人物，我将就其形象或声音的预期用途，以及 Keyvo 及其服务提供商对其进行的处理，取得其授权，并保留相关证明，以便在被要求时提供。',
    accept: '同意并继续', cancel: '取消', terms: '阅读参考素材规则', done: '已确认。你可以返回创作或助手继续。', error: '无法保存你的确认，请重试。', mismatch: '请使用与你的助手关联的 Keyvo 账号登录。', login: '登录',
  },
} as const;
