import type { AppLocale } from '@/i18n/locales';

type ModeExample = { description: string; request: string };

type ModeCopy = {
  title: string;
  summary: string;
  action: string;
  headings: [string, string, string];
  studio: [ModeExample, ModeExample, ModeExample];
  composer: [ModeExample, ModeExample, ModeExample];
  purpose: [string, string, string];
  scope: [string, string, string];
  checklists: [string[], string[], string[]];
  funding: [string, string, string];
  assistantTitle: string;
  generationTitle: string;
  media: string;
  creditPurpose: string;
  paidAnalysis: string;
  usage: string;
};

export const miloModes: Record<AppLocale, ModeCopy> = {
  zh: {
    title: '应该选择哪种 Milo 模式？',
    summary: 'Standard 和 Max 协助编写提示词、脚本和剪辑时使用 Milo 积分。Lite 的回复已包含在内。',
    action: '对比三种模式',
    headings: ['创作工具', '脚本与分镜', '深度分析'],
    studio: [
      { description: 'Milo 帮您从 Keyvo 的创作工具中做选择、撰写提示词，并在生成视频、图片或音频前核对价格。', request: '让这张照片动起来，保持标签清晰。' },
      { description: '包含 Lite 的全部功能，并支持联网搜索和视频分析。把参考素材变成分镜，再在对话中剪辑镜头。', request: '看看这个 YouTube 视频的开头，为我的产品策划一个类似的片头。' },
      { description: 'Max 使用与 Standard 相同的工具，并在复杂剪辑、节奏和场景连贯性上投入更多时间。', request: '给我两个六秒的结尾，都让起跳卡在最后一个词上。' },
    ],
    composer: [
      { description: '明确画面主体以及您希望图片呈现的运动。', request: '让这个运镜看起来更自然。' },
      { description: 'Milo 把想法转化为适合所选模型的动作、构图和运动描述。', request: '用我的照片写一个展示产品动态的镜头。' },
      { description: '在一条提示词中兼顾多项导演要求。', request: '保留第一个镜头的光线，让角色从右侧入画。' },
    ],
    purpose: ['使用 AI 工具创作', '在对话中导演视频', '精修复杂剪辑'],
    scope: ['适合日常需求', 'Lite 的全部功能，另加', 'Standard 的全部功能，分析更深入'],
    checklists: [
      ['选择视频、图片或音频工具', '规划如何让照片动起来或修改片段', '获得提示词和价格预估', '从产品页面链接开始'],
      ['联网搜索并查看公开的 YouTube 片段', '分析您的视频和音频参考素材', '为脚本做分镜并预估镜头费用', '在对话中拼接片段并修改'],
      ['比较两种开场方式', '跨章节跟踪角色和场景', '让剪辑点配合对白与音乐', '在限定时长内修改结尾'],
    ],
    funding: ['Lite 回复不消耗 Milo 积分。', '回复先使用赠送的 Milo 积分，再使用您启用的积分包。', 'Max 与 Standard 共用余额，单条回复可能消耗更多 Milo 积分。'],
    assistantTitle: 'Milo 助手服务',
    generationTitle: '素材生成',
    media: '三种模式下，生成视频、图片或音频均另行计费。从您的 Keyvo 余额扣款前，需先确认价格。',
    creditPurpose: 'Milo 积分用于支付助手服务。所有模式下，视频、图片和音频生成均另行计费。',
    paidAnalysis: '任何付费素材分析开始前，同样需要您确认价格。',
    usage: 'Standard 和 Max 在各生成器与 Studio 中共用同一余额。',
  },
  fr: {
    title: 'Quel mode de Milo choisir ?',
    summary: 'Les crédits Milo couvrent l’aide au prompt, au scénario et au montage avec Standard et Max. Les réponses de Lite sont incluses.',
    action: 'Comparer les trois modes',
    headings: ['Outils de création', 'Réalisation', 'Analyse avancée'],
    studio: [
      { description: 'Milo vous aide à choisir un outil vidéo, image ou audio, à rédiger votre prompt et à vérifier le prix avant de générer.', request: 'Anime cette photo en gardant l’étiquette bien nette.' },
      { description: 'En plus de Lite, Milo cherche sur le Web et analyse des vidéos. Partez d’une référence, créez un storyboard et montez vos plans dans le chat.', request: 'Regarde le début de cette vidéo YouTube et propose une intro du même style pour mon produit.' },
      { description: 'Max reprend les outils de Standard et prend plus de temps pour analyser les raccords, le rythme et la continuité entre les scènes.', request: 'Je veux deux fins de six secondes. Dans les deux, raccorde le saut au dernier mot.' },
    ],
    composer: [
      { description: 'Précisez le sujet et le mouvement à donner à votre image.', request: 'Rends ce mouvement de caméra plus naturel.' },
      { description: 'Milo traduit une idée en actions, cadrage et mouvement pour le modèle choisi.', request: 'Utilise ma photo pour écrire un plan qui révèle le produit en mouvement.' },
      { description: 'Travaillez plusieurs contraintes de mise en scène dans le même prompt.', request: 'Garde la lumière du premier plan et fais entrer le personnage par la droite.' },
    ],
    purpose: ['Créer avec les outils IA', 'Réaliser une vidéo par le chat', 'Affiner un montage complexe'],
    scope: ['Pour les demandes courantes', 'Tout Lite, avec en plus', 'Tout Standard, avec une analyse plus poussée'],
    checklists: [
      ['Choisir un outil vidéo, image ou audio', 'Préparer l’animation d’une photo ou la modification d’un clip', 'Préparer un prompt et estimer le coût', 'Partir du lien d’une fiche produit'],
      ['Faire une recherche Web et étudier un extrait YouTube public', 'Analyser vos références vidéo et audio', 'Préparer un storyboard et chiffrer les plans', 'Monter les clips et les corriger dans le chat'],
      ['Comparer deux façons d’ouvrir une scène', 'Suivre les personnages et les décors d’un chapitre à l’autre', 'Travailler les coupes avec la voix et la musique', 'Retravailler la fin sans dépasser la durée prévue'],
    ],
    funding: ['Les réponses de Lite ne consomment aucun crédit Milo.', 'Les réponses utilisent les crédits Milo inclus, puis les packs activés.', 'Même solde Milo que Standard. Une réponse peut utiliser plus de crédits.'],
    assistantTitle: 'Assistance Milo',
    generationTitle: 'Génération de médias',
    media: 'Dans les trois modes, générer une vidéo, une image ou du son est payant. Vous validez le prix avant le débit de votre solde Keyvo.',
    creditPurpose: 'Les crédits Milo paient l’assistance. La génération de vidéos, d’images et de son est facturée séparément dans tous les modes.',
    paidAnalysis: 'Vous validez aussi le prix de toute analyse payante avant de la lancer.',
    usage: 'Standard et Max partagent un solde entre les générateurs et Studio.',
  },
  en: {
    title: 'Which Milo mode should I choose?',
    summary: 'Milo credits pay for help with prompts, scripts and edits in Standard and Max. Lite replies are included.',
    action: 'Compare the three modes',
    headings: ['Creation tools', 'Script and shots', 'Deeper analysis'],
    studio: [
      { description: 'Milo helps you choose from Keyvo’s creation tools, write a prompt and check the price before generating video, images or audio.', request: 'Animate this photo and keep the label sharp.' },
      { description: 'Everything in Lite, plus web search and video analysis. Turn a reference into a storyboard, then edit your shots in chat.', request: 'Watch the opening of this YouTube video and plan a similar intro for my product.' },
      { description: 'Max uses the same tools as Standard and spends more time on complex edits, timing and continuity across scenes.', request: 'Give me two six-second endings. In both, time the jump to the last word.' },
    ],
    composer: [
      { description: 'Clarify the subject and the motion you want in your image.', request: 'Make this camera move feel more natural.' },
      { description: 'Milo turns an idea into action, framing and movement for your chosen model.', request: 'Use my photo to write a shot that shows the product in motion.' },
      { description: 'Work several directing constraints into a single prompt.', request: 'Keep the light from the first shot and bring the character in from the right.' },
    ],
    purpose: ['Create with AI tools', 'Direct a video in chat', 'Fine-tune a complex edit'],
    scope: ['For everyday requests', 'Everything in Lite, plus', 'Everything in Standard, with deeper analysis'],
    checklists: [
      ['Choose a video, image or audio tool', 'Plan how to animate a photo or change a clip', 'Get a prompt and a price estimate', 'Start from a product page link'],
      ['Search the web and review public YouTube clips', 'Analyze your video and audio references', 'Storyboard a script and budget the shots', 'Build a sequence and edit it in chat'],
      ['Weigh two ways to open a scene', 'Track characters and settings across chapters', 'Time cuts to dialogue and music', 'Revise the ending to fit a time limit'],
    ],
    funding: ['Lite replies use no Milo credits.', 'Replies use included Milo credits first, then any packs you enable.', 'Max shares your Standard balance. A reply can use more Milo credits.'],
    assistantTitle: 'Milo assistance',
    generationTitle: 'Media generation',
    media: 'In all three modes, generating video, images or audio costs extra. You approve the price before we charge your Keyvo balance.',
    creditPurpose: 'Milo credits pay for assistance. Video, image and audio generation costs extra in every mode.',
    paidAnalysis: 'You also approve the price before starting any paid media analysis.',
    usage: 'Standard and Max share one balance across the generators and Studio.',
  },
  es: {
    title: '¿Qué modo de Milo elegir?',
    summary: 'Los créditos de Milo cubren la ayuda con prompts, guiones y montaje en Standard y Max. Las respuestas de Lite están incluidas.',
    action: 'Comparar los tres modos',
    headings: ['Herramientas', 'Guion y montaje', 'Análisis avanzado'],
    studio: [
      { description: 'Milo te ayuda a elegir una herramienta, escribir tu prompt y consultar el precio antes de generar videos, imágenes o audio.', request: 'Anima esta foto y mantén la etiqueta bien definida.' },
      { description: 'Todo lo de Lite, además de búsqueda web y análisis de video. Crea un storyboard a partir de una referencia y edita los planos en el chat.', request: 'Mira el inicio de este video de YouTube y propón una introducción similar para mi producto.' },
      { description: 'Max usa las herramientas de Standard y dedica más tiempo a analizar el ritmo, los cortes y la continuidad entre escenas.', request: 'Dame dos finales de seis segundos. Haz que el salto coincida con la última palabra en ambos.' },
    ],
    composer: [
      { description: 'Define el sujeto y el movimiento que quieres dar a la imagen.', request: 'Haz que este movimiento de cámara sea más natural.' },
      { description: 'Milo convierte una idea en acciones, encuadre y movimiento para el modelo elegido.', request: 'Usa mi foto para escribir un plano que muestre el producto en movimiento.' },
      { description: 'Combina varios requisitos de dirección en un mismo prompt.', request: 'Conserva la luz del primer plano y haz que el personaje entre por la derecha.' },
    ],
    purpose: ['Crear con las herramientas de IA', 'Dirigir un video en el chat', 'Afinar un montaje complejo'],
    scope: ['Para el día a día', 'Todo lo de Lite, más', 'Todo lo de Standard, con un análisis más profundo'],
    checklists: [
      ['Elegir una herramienta de video, imagen o audio', 'Planear cómo animar una foto o modificar un clip', 'Preparar un prompt y estimar el costo', 'Partir del enlace de un producto'],
      ['Buscar en la web y estudiar clips públicos de YouTube', 'Analizar referencias de video y audio', 'Preparar el storyboard y estimar el costo de los planos', 'Montar clips y pedir cambios en el chat'],
      ['Comparar dos formas de abrir una escena', 'Cuidar la continuidad entre capítulos', 'Ajustar cortes al diálogo y a la música', 'Reescribir el final sin superar la duración prevista'],
    ],
    funding: ['Las respuestas de Lite no consumen créditos de Milo.', 'Las respuestas usan primero los créditos incluidos y luego los paquetes que actives.', 'Max comparte el saldo de Standard. Una respuesta puede consumir más créditos de Milo.'],
    assistantTitle: 'Asistencia de Milo',
    generationTitle: 'Generación de contenido',
    media: 'En los tres modos, generar videos, imágenes o audio se cobra por separado. Apruebas el precio antes de que se descuente de tu saldo Keyvo.',
    creditPurpose: 'Los créditos de Milo cubren la asistencia. Generar videos, imágenes o audio se cobra aparte en todos los modos.',
    paidAnalysis: 'También apruebas el precio de los análisis de pago antes de iniciarlos.',
    usage: 'Standard y Max comparten saldo en los generadores y en Studio.',
  },
};
