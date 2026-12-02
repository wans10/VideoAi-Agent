const en = {
  eyebrow: 'Keyvo connection',
  title: 'Authorize this AI assistant?',
  description:
    'The connected assistant will use Keyvo only through the permissions shown below. Generations will require a separate price confirmation.',
  afterApproval: 'After approval, return to your assistant and send your first request. You can start with “I’d like a Reel to introduce what I do.”',
  permissionsTitle: 'Requested identity permissions',
  redirectLabel: 'Return address',
  termsLabel: 'Terms of Service',
  approve: 'Approve connection',
  deny: 'Deny',
  invalidTitle: 'Invalid authorization request',
  invalidDescription: 'Return to your AI assistant and start the Keyvo connection again.',
} as const;

const fr: Record<keyof typeof en, string> = {
  eyebrow: 'Connexion à Keyvo',
  title: 'Autoriser cet assistant IA ?',
  description: 'L’assistant utilisera les autorisations indiquées ci-dessous. Chaque génération nécessite une confirmation séparée de son prix.',
  afterApproval: 'Après avoir autorisé la connexion, revenez dans votre assistant et envoyez votre première demande. Par exemple : « J’aimerais un Reel pour présenter mon activité. »',
  permissionsTitle: 'Autorisations d’identité demandées',
  redirectLabel: 'Adresse de retour',
  approve: 'Autoriser la connexion',
  deny: 'Refuser',
  termsLabel: 'Conditions d’utilisation',
  invalidTitle: 'Demande d’autorisation invalide',
  invalidDescription: 'Revenez dans votre assistant et relancez la connexion à Keyvo.',
};

const es: Record<keyof typeof en, string> = {
  eyebrow: 'Conexión con Keyvo',
  title: '¿Autorizar a este asistente de IA?',
  description: 'El asistente utilizará los permisos indicados a continuación. Cada generación requiere que confirmes su precio por separado.',
  afterApproval: 'Tras autorizar la conexión, vuelve a tu asistente y envía tu primera petición. Por ejemplo: «Me gustaría crear un reel para presentar lo que hago».',
  permissionsTitle: 'Permisos de identidad solicitados',
  redirectLabel: 'Dirección de retorno',
  approve: 'Autorizar la conexión',
  deny: 'Rechazar',
  termsLabel: 'Condiciones de uso',
  invalidTitle: 'Solicitud de autorización no válida',
  invalidDescription: 'Vuelve a tu asistente e inicia de nuevo la conexión con Keyvo.',
};

const zh: Record<keyof typeof en, string> = {
  eyebrow: 'Keyvo 连接',
  title: '授权此 AI 助手？',
  description: '已连接的助手将仅通过下方所列权限使用 Keyvo。每次生成都需要单独确认价格。',
  afterApproval: '授权后，请返回你的助手并发送第一个请求。你可以从“我想做一条 Reel 来介绍我的业务”开始。',
  permissionsTitle: '请求的身份权限',
  redirectLabel: '返回地址',
  termsLabel: '服务条款',
  approve: '批准连接',
  deny: '拒绝',
  invalidTitle: '授权请求无效',
  invalidDescription: '请返回你的 AI 助手，重新发起 Keyvo 连接。',
};

export const MCP_OAUTH_CONSENT_COPY = { en, fr, es, zh };
