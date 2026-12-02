import faqCopy from './mcp-faq.json';
import { getMcpClientActionConfig } from '@/lib/mcp-integration-registry';
import { getMcpProductionCopy } from './mcp-production-copy';
import type { AppLocale } from '@/i18n/locales';
import { MCP_N8N_PUBLIC_TEMPLATE_URL } from '@/lib/mcp-n8n-template';

const en = {
  meta: { title: 'AI Video MCP: Claude, ChatGPT, Codex & n8n | MaxVideoAI', description: 'Use the MaxVideoAI plugin in ChatGPT or Codex, or connect Claude, OpenClaw and self-hosted n8n via MCP. Compare models and approve the price before creating an AI video.' },
  eyebrow: 'YOUR ASSISTANT. YOUR VIDEO STUDIO.', title: 'From your brief to an AI video.',
  intro: 'Create video, images and audio with the MaxVideoAI plugin in ChatGPT or Codex. Or choose a compatible MCP client below. Sign in with the same MaxVideoAI account to find your library and credits wherever you create.',
  install: 'Install in ChatGPT', choose: 'Choose your integration', proofLink: 'See it in Claude', note: 'Add credits on maxvideoai.com. Your balance is shared across the website and every connected tool. You see the price before approving a paid generation. No MaxVideoAI subscription is required.',
  visualLabel: 'ILLUSTRATED WORKFLOW', prompt: 'Help me turn this idea into a cinematic video.',
  stages: ['Describe', 'Review', 'Create'], stageTitles: ['Start with your idea.', 'Know what you will spend.', 'Keep your creation.'],
  stageBodies: ['A prompt, a reference, a project already in your conversation.', 'Choose the model, duration and resolution. Approve the exact quote before generation.', 'Find the finished video in your VideoAI library. Display in chat depends on your client.'],
  clientsEyebrow: 'CONNECT YOUR WAY', clientsTitle: 'Where do you want to create?', clientsIntro: 'Choose your assistant or automation tool. Each integration has its own setup guide and availability details.',
  guide: 'Setup guide', preparing: 'In preparation', preparingNote: 'More clients are being evaluated. Setup is not published yet.',
  modes: { claude: 'Custom MCP connector', chatgpt: 'ChatGPT plugin', codex: 'Plugin + MCP', openclaw: 'Skill + MCP', n8n: 'MCP workflow' },
  benefits: { claude: 'Build on the ideas in your conversation.', chatgpt: 'Add AI video to your project in ChatGPT.', codex: 'Create assets alongside your code.', openclaw: 'Give your agent a video creation workflow.', n8n: 'Connect briefs, approvals and video jobs.' },
  limits: { claude: 'Claude Web Free tested with limits', chatgpt: 'Available in the plugin directory', codex: 'Codex CLI tested · plugin available', openclaw: 'Tested with limits · ClawHub skill available', n8n: 'Self-hosted 2.38.7 · published template' },
  workflowEyebrow: 'FROM THE IDEA TO THE FINAL FILE', workflowTitle: 'The conversation moves forward. You stay in control.',
  workflowIntro: 'VideoAI is a remote MCP server for AI video and image generation. It connects compatible assistants to current models, quotes and the media in your account.',
  proofEyebrow: 'A REAL RESULT', proofTitle: 'From a request to a video in Claude.', proofBody: 'A recorded Claude Desktop test shows the finished video and access to the VideoAI library. Other clients may return a link instead of an inline player.',
  trustEyebrow: 'CONNECTED, WITH YOUR PERMISSION', trustTitle: 'Your account. Your decisions.',
  trust: [{title:'Sign in to VideoAI',body:'Authorization opens on VideoAI. Do not paste a password, API key or payment details into the conversation.'},{title:'Approve the exact price',body:'A recommendation or budget does not start a paid generation. Review the settings and exact quote before confirming.'},{title:'Disconnect when you want',body:'Remove the integration from your assistant and revoke its authorization in your VideoAI account.'}],
  examples: 'Explore AI video examples', models: 'Compare video models', pricing: 'See generation prices',
  faqTitle: 'Before you connect.', docs: 'MCP documentation', support: 'Talk to us', repo: 'Plugin source & releases',
  setupTitle: 'Connect once. Start creating.', setupIntro: 'Follow the steps for your environment, then authorize your MaxVideoAI account.', setupDetails:'Connection details', verified:'Compatibility & limits', account:'What you authorize', all:'All integrations',
};
type EditorialCopy = typeof en & {
  faq: Array<{ question: string; answer: string; link?: { href: string; label: string; directory?: boolean } }>;
};
const fr: typeof en = {
  meta: { title: 'Vidéo IA par MCP : Claude, ChatGPT, Codex et n8n | MaxVideoAI', description: 'Utilisez le plugin MaxVideoAI dans ChatGPT ou Codex, ou reliez Claude, OpenClaw et n8n auto-hébergé via MCP. Comparez les modèles et validez le prix avant de créer une vidéo IA.' },
  eyebrow: 'VOTRE ASSISTANT. VOTRE STUDIO VIDÉO.', title: 'Du brief à la vidéo IA.',
  intro: 'Créez des vidéos, des images et des sons avec le plugin MaxVideoAI dans ChatGPT ou Codex. Vous pouvez aussi choisir un client MCP ci-dessous. Utilisez le même compte MaxVideoAI pour retrouver vos médias et vos crédits dans chaque outil.',
  install: 'Installer dans ChatGPT', choose: 'Choisir mon intégration', proofLink: 'Voir le résultat dans Claude', note: 'Rechargez vos crédits sur maxvideoai.com. Le site et vos outils connectés partagent le même solde. Vous voyez le prix avant de valider une génération payante. Aucun abonnement MaxVideoAI n’est nécessaire.',
  visualLabel:'PARCOURS ILLUSTRÉ', prompt:'Aide-moi à transformer cette idée en vidéo cinématique.',
  stages:['Décrire','Choisir','Créer'], stageTitles:['Partez de votre idée.','Sachez ce que vous allez payer.','Retrouvez votre création.'],
  stageBodies:['Un prompt, une référence, un projet déjà présent dans votre conversation.','Choisissez le modèle, la durée et la résolution. Validez le devis exact avant de générer.','La vidéo terminée rejoint votre bibliothèque VideoAI. Son affichage dans la conversation dépend du client.'],
  clientsEyebrow:'À CHACUN SA FAÇON DE CRÉER', clientsTitle:'Où voulez-vous créer ?', clientsIntro:'Choisissez votre assistant ou votre outil d’automatisation. Chaque intégration a son guide de connexion et ses conditions de disponibilité.',
  guide:'Guide de connexion', preparing:'En préparation', preparingNote:'D’autres clients sont à l’étude. Leur guide de connexion n’est pas encore publié.',
  modes:{claude:'Connecteur MCP personnalisé',chatgpt:'Plugin ChatGPT',codex:'Plugin + MCP',openclaw:'Skill + MCP',n8n:'Workflow MCP'},
  benefits:{claude:'Prolongez les idées de votre conversation.',chatgpt:'Ajoutez la vidéo IA à votre projet dans ChatGPT.',codex:'Créez vos médias pendant que vous codez.',openclaw:'Donnez à votre agent un parcours de création vidéo.',n8n:'Reliez briefs, validations et générations vidéo.'},
  limits:{claude:'Claude Web Free testé avec limites',chatgpt:'Disponible dans l’annuaire des plugins',codex:'Codex CLI testé · plugin disponible',openclaw:'Testé avec limites · skill ClawHub disponible',n8n:'Auto-hébergé 2.38.7 · modèle publié'},
  workflowEyebrow:'DE L’IDÉE AU FICHIER FINAL',workflowTitle:'La conversation avance. Vous gardez la main.',
  workflowIntro:'VideoAI est un serveur MCP distant pour générer des vidéos et des images IA. Il relie les assistants compatibles aux modèles actuels, aux devis et aux médias de votre compte.',
  proofEyebrow:'UN RÉSULTAT RÉEL',proofTitle:'D’une demande à une vidéo dans Claude.',proofBody:'Cette capture d’un test de Claude Desktop montre la vidéo terminée et l’accès à la bibliothèque VideoAI. D’autres clients peuvent renvoyer un lien plutôt qu’un lecteur intégré.',
  trustEyebrow:'CONNECTÉ, AVEC VOTRE ACCORD',trustTitle:'Votre compte. Vos décisions.',
  trust:[{title:'Connectez-vous sur VideoAI',body:'L’autorisation s’ouvre sur VideoAI. Ne collez ni mot de passe, ni clé API, ni données de paiement dans la conversation.'},{title:'Validez le prix exact',body:'Une recommandation ou un budget ne lance aucune génération payante. Vérifiez les réglages et le devis exact avant de confirmer.'},{title:'Déconnectez quand vous voulez',body:'Retirez l’intégration de votre assistant et révoquez son autorisation dans votre compte VideoAI.'}],
  examples:'Explorer les exemples de vidéos IA',models:'Comparer les modèles vidéo',pricing:'Voir les prix de génération',
  faqTitle:'Avant de vous connecter.',docs:'Documentation MCP',support:'Parlons-en',repo:'Code du plugin et versions',
  setupTitle:'Connectez une fois. Puis créez.',setupIntro:'Suivez les étapes adaptées à votre environnement, puis autorisez votre compte MaxVideoAI.',setupDetails:'Détails de connexion',verified:'Compatibilité et limites',account:'Ce que vous autorisez',all:'Toutes les intégrations',
};
const es: typeof en = {
  meta:{title:'Video con IA por MCP: Claude, ChatGPT, Codex y n8n | MaxVideoAI',description:'Usa el plugin de MaxVideoAI en ChatGPT o Codex, o conecta Claude, OpenClaw y n8n autoalojado por MCP. Compara modelos y aprueba el precio antes de crear un vídeo con IA.'},
  eyebrow:'TU ASISTENTE. TU ESTUDIO DE VIDEO.',title:'Del brief al video con IA.',intro: 'Crea vídeos, imágenes y audio con el plugin de MaxVideoAI en ChatGPT o Codex. También puedes conectar un cliente MCP de los que aparecen abajo. Usa la misma cuenta de MaxVideoAI para acceder a tus créditos y a tu biblioteca.',
  install:'Instalar en ChatGPT', choose:'Elegir mi integración',proofLink:'Ver el resultado en Claude',note: 'Recarga créditos en maxvideoai.com. El sitio y las herramientas que conectes comparten el saldo. Verás el precio antes de aprobar una generación de pago. No necesitas una suscripción a MaxVideoAI.',
  visualLabel:'EJEMPLO DEL PROCESO',prompt:'Ayúdame a convertir esta idea en un video cinematográfico.',
  stages:['Describir','Elegir','Crear'],stageTitles:['Empieza con tu idea.','Conoce el precio antes.','Conserva tu creación.'],stageBodies:['Un prompt, una referencia o un proyecto que ya está en tu conversación.','Elige modelo, duración y resolución. Aprueba el precio exacto antes de generar.','El video terminado se guarda en tu biblioteca VideoAI. Su visualización en el chat depende del cliente.'],
  clientsEyebrow:'CONECTA A TU MANERA',clientsTitle:'¿Dónde quieres crear?',clientsIntro:'Elige tu asistente o herramienta de automatización. Cada integración tiene su propia guía y condiciones de disponibilidad.',guide:'Guía de conexión',preparing:'En preparación',preparingNote:'Estamos evaluando más clientes. Su guía de conexión aún no está publicada.',
  modes:{claude:'Conector MCP personalizado',chatgpt:'Plugin de ChatGPT',codex:'Plugin + MCP',openclaw:'Skill + MCP',n8n:'Workflow MCP'},
  benefits:{claude:'Dale continuidad a las ideas de tu conversación.',chatgpt:'Añade video con IA a tu proyecto en ChatGPT.',codex:'Crea recursos visuales mientras programas.',openclaw:'Dale a tu agente un flujo de creación de video.',n8n:'Conecta briefs, aprobaciones y generación de video.'},
  limits:{claude:'Claude Web Free probado con límites',chatgpt:'Disponible en el directorio de plugins',codex:'Codex CLI probado · plugin disponible',openclaw:'Probado con límites · skill en ClawHub',n8n:'Autoalojado 2.38.7 · plantilla publicada'},
  workflowEyebrow:'DE LA IDEA AL ARCHIVO FINAL',workflowTitle:'La conversación avanza. Tú mantienes el control.',workflowIntro:'VideoAI es un servidor MCP remoto para generar videos e imágenes con IA. Conecta asistentes compatibles con los modelos actuales, los precios y los medios de tu cuenta.',
  proofEyebrow:'UN RESULTADO REAL',proofTitle:'De una petición a un video en Claude.',proofBody:'Esta captura de una prueba en Claude Desktop muestra el video terminado y el acceso a la biblioteca VideoAI. Otros clientes pueden devolver un enlace en lugar de un reproductor integrado.',
  trustEyebrow:'CONECTADO, CON TU PERMISO',trustTitle:'Tu cuenta. Tus decisiones.',trust:[{title:'Inicia sesión en VideoAI',body:'La autorización se abre en VideoAI. No pegues contraseñas, claves API ni datos de pago en la conversación.'},{title:'Aprueba el precio exacto',body:'Una recomendación o un presupuesto no inicia una generación de pago. Revisa los ajustes y el precio exacto antes de confirmar.'},{title:'Desconecta cuando quieras',body:'Elimina la integración del asistente y revoca su autorización en tu cuenta VideoAI.'}],
  examples:'Explorar ejemplos de videos con IA',models:'Comparar modelos de video',pricing:'Ver precios de generación',faqTitle:'Antes de conectar.',docs:'Documentación MCP',support:'Hablemos',repo:'Código del plugin y versiones',
  setupTitle:'Conecta una vez. Empieza a crear.',setupIntro:'Sigue los pasos para tu entorno y autoriza tu cuenta MaxVideoAI.',setupDetails:'Detalles de conexión',verified:'Compatibilidad y límites',account:'Qué autorizas',all:'Todas las integraciones',
};
const zh: EditorialCopy = {
  meta: { title: 'AI 视频 MCP：Claude、ChatGPT、Codex 与 n8n | VideoAI', description: '在 ChatGPT 或 Codex 中使用 VideoAI 插件，或通过 MCP 连接 Claude、OpenClaw 与自托管 n8n。对比模型，在创建 AI 视频前确认价格。' },
  eyebrow: '你的助手。你的视频工作室。', title: 'AI 视频。就在你的助手中。',
  intro: '在 ChatGPT 或 Codex 中使用 VideoAI 插件创作视频、图像与音频，也可在下方选择兼容的 MCP 客户端。使用同一个 VideoAI 账号，即可在任何创作场景中找到你的媒体库和积分。',
  install: '在 ChatGPT 中安装', choose: '选择你的集成方式', proofLink: '在 Claude 中查看效果', note: '在 VideoAI 网站充值积分。余额在网站和所有已连接的工具间共享。确认付费生成前，你会先看到价格。无需 VideoAI 订阅。',
  visualLabel: '工作流演示', prompt: '帮我把这个想法制作成电影感视频。',
  stages: ['描述', '确认', '生成'], stageTitles: ['从你的创意开始。', '清楚知道花费。', '保留你的作品。'],
  stageBodies: ['一段提示词、一张参考图或对话中已有的项目。', '选择模型、时长和分辨率。在生成前确认精准报价。', '在 VideoAI 媒体库中找到生成的视频。对话内的展示取决于所用的客户端。'],
  clientsEyebrow: '按需连接', clientsTitle: '你想在哪里创作？', clientsIntro: '选择你的助手或自动化工具。每个集成都有专门的配置指南和可用性说明。',
  guide: '配置指南', preparing: '准备中', preparingNote: '正在评估更多客户端。配置指南尚未发布。',
  modes: { claude: '自定义 MCP 连接器', chatgpt: 'ChatGPT 插件', codex: '插件 + MCP', openclaw: '技能 + MCP', n8n: 'MCP 工作流' },
  benefits: { claude: '延续对话中的灵感与创意。', chatgpt: '在 ChatGPT 项目中加入 AI 视频。', codex: '在编写代码的同时生成视频素材。', openclaw: '为你的 Agent 赋予视频创作工作流。', n8n: '串联需求、人工审核与视频任务。' },
  limits: { claude: 'Claude Desktop 已测试', chatgpt: '已上架插件目录', codex: 'Codex CLI 已测试 · 提供插件', openclaw: '有限制测试 · 提供 ClawHub 技能', n8n: '自托管 2.38.7 · 已发布模板' },
  workflowEyebrow: '从创意到最终成片', workflowTitle: '对话顺畅推进。掌控权始终在你。',
  workflowIntro: 'VideoAI 是用于 AI 视频和图像生成的远程 MCP 服务器。它将兼容的助手连接到最新模型、报价以及你账户中的媒体库。',
  proofEyebrow: '真实测试', proofTitle: '从 Claude 中的一条请求到生成视频。', proofBody: 'Claude Desktop 实测记录展示了成片效果及对 VideoAI 媒体库的访问。其他客户端可能返回链接而非内嵌播放器。',
  trustEyebrow: '连接安全，需经你授权', trustTitle: '你的账户。你的决策。',
  trust: [{title:'登录 VideoAI',body:'授权在 VideoAI 页面进行。切勿在对话中粘贴密码、API 密钥或支付信息。'},{title:'确认精准价格',body:'推荐或预算估算不会触发扣费生成。在确认前仔细核对参数和准确报价。'},{title:'随时断开连接',body:'在助手中移除该集成，并在 VideoAI 账户中随时撤销其授权。'}],
  examples: '浏览 AI 视频案例', models: '对比视频模型', pricing: '查看生成价格',
  faqTitle: '连接前需了解的信息。', docs: 'MCP 文档', support: '联系我们', repo: '插件源码与发布',
  faq: [{question:'VideoAI 是连接器、应用还是插件？',answer:'MCP 是通用连接协议。Claude 称其为自定义连接器；ChatGPT 在开发者模式下使用自定义 MCP 应用；Codex 提供插件，OpenClaw 提供技能，n8n 则使用 MCP Client 节点的工作流。安装和账号要求因客户端而异。'},{question:'ChatGPT 插件目录中有 VideoAI 吗？',answer:'目前未上架公开目录。当前路径为开发者模式下的自定义 MCP 应用。完整的 MCP 写入操作需要适用的 Business、Enterprise 或 Edu 工作区及其管理员权限。Pro 账号在开发者模式下仅限于读取权限。'},{question:'可以在 n8n 中自动化视频生成吗？',answer:'可以，已在自托管的 n8n 2.38.7 MCP Client 工作流中通过测试。精准报价、人工审核和最终确认必须作为独立步骤。目前需手动配置；n8n Cloud 和 AI Agent 调用暂未在此处验证。'},{question:'我还可以生成图像和音频吗？',answer:'在选定模型和环境支持的情况下，MCP 支持文生图和图生图编辑。音频参考和音频驱动视频取决于所选视频模型。目前暂不通过此 MCP 集成公开提供独立音频生成和成片剪辑。'}],
  setupTitle: '一次连接，即刻创作。', setupIntro: '按照适用于你环境的步骤操作，然后授权你的 VideoAI 账户。', setupDetails:'连接详情', verified:'兼容性与限制', account:'授权内容', all:'全部集成',
};
export function getMcpEditorialCopy(locale: AppLocale): EditorialCopy {
  const base = ({ en, fr, es, zh })[locale];
  if (locale === 'zh') return { ...zh, ...getMcpProductionCopy(locale) };
  const { access, installation, automation, creation } = faqCopy[locale];
  const listing = getMcpClientActionConfig('chatgpt');
  const installLink = listing.deepLinkEnabled && listing.deepLink
    ? { href: listing.deepLink, label: installation.action, directory: true }
    : undefined;

  return {
    ...base,
    faq: [
      access,
      { ...installation, link: installLink },
      { ...automation, link: { href: MCP_N8N_PUBLIC_TEMPLATE_URL, label: automation.action } },
      creation,
    ],
    ...getMcpProductionCopy(locale),
  };
}
