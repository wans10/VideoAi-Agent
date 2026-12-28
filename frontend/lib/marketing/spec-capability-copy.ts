import type { AppLocale } from '@/i18n/locales';

// Exact capability phrases only: unknown values keep their original meaning.
// fr/es are optional: entries added for zh only return null for those locales,
// exactly as an unknown phrase did before.
const CAPABILITY_COPY: Record<string, { fr?: string; es?: string; zh?: string }> = {
  'up to 10 image references': { fr: 'Jusqu’à 10 images de référence', es: 'Hasta 10 imágenes de referencia', zh: '最多 10 张参考图片' },
  'up to 5 video references': { fr: 'Jusqu’à 5 vidéos de référence', es: 'Hasta 5 videos de referencia', zh: '最多 5 个参考视频' },
  'up to 5 audio references; visual input required': { fr: 'Jusqu’à 5 références audio ; entrée visuelle nécessaire', es: 'Hasta 5 referencias de audio; se requiere una entrada visual', zh: '最多 5 个参考音频；需要视觉输入' },
  "up to 10 images total, including the opening image": { fr: "Jusqu’à 10 images au total, image de départ comprise", es: "Hasta 10 imágenes en total, incluida la imagen inicial", zh: '最多 10 张图片，含首帧' },
  "up to 5 reference videos; 30s combined with video elements": { fr: "Jusqu’à 5 vidéos de référence ; 30 s au total avec les éléments vidéo", es: "Hasta 5 videos de referencia; 30 s en total con los elementos de video", zh: '最多 5 个参考视频；含视频元素时合计 30 秒' },
  "provider-set; no fps selector": { fr: "Cadence définie par le fournisseur ; aucun sélecteur FPS", es: "Cadencia definida por el proveedor; sin selector de FPS", zh: '由服务商设定；无 FPS 选项' },
  "native audio directed by prompt; no audio switch": { fr: "Audio natif guidé par le prompt ; aucun interrupteur audio", es: "Audio nativo guiado por el prompt; sin interruptor de audio", zh: '原生音频由提示词引导；无音频开关' },
  "provider-selected image format": { fr: "Format d’image choisi par le fournisseur", es: "Formato de imagen elegido por el proveedor", zh: '图片格式由服务商选择' },
  "video editing": { fr: "modification vidéo", es: "edición de video", zh: '视频编辑' },
  "optional generated audio": { fr: "Audio généré facultatif", es: "Audio generado opcional", zh: '可选生成音频' },
  "optional": { fr: "Facultatif", es: "Opcional", zh: '可选' },
  'no separate lip-sync control': { fr: 'Aucun réglage distinct de synchronisation labiale', es: 'Sin ajuste independiente de sincronización labial', zh: '无单独的口型同步控制' },
  'recast / relight; specialized source tools': { fr: 'Recast / Relight ; outils spécialisés sur vidéo source', es: 'Recast / Relight; herramientas especializadas sobre video de origen', zh: 'Recast / Relight；专用源视频工具' },
  'fast edit; source timing and framing': { fr: 'FAST Edit ; durée et cadrage de la source', es: 'FAST Edit; duración y encuadre del origen', zh: 'FAST Edit；沿用源视频时长与构图' },
  'enhance draft; owned paired draft cache': { fr: 'Enhance Draft ; cache apparié d’un Draft de votre compte', es: 'Enhance Draft; caché emparejada de un Draft de tu cuenta', zh: 'Enhance Draft；需要账户自有的配对 Draft 缓存' },
  'reference / edit; source timing and framing for edit': { fr: 'Reference / Edit ; durée et cadrage hérités pour Edit', es: 'Reference / Edit; duración y encuadre heredados para Edit', zh: 'Reference / Edit；Edit 沿用源视频时长与构图' },
  'modify / reframe / owned-generation extend': { fr: 'Modify / Reframe / Extend depuis une génération de votre compte', es: 'Modify / Reframe / Extend desde una generación propia', zh: 'Modify / Reframe / 基于自有生成内容的 Extend' },
  'generate 5s/10s; modify source up to 18s; reframe source up to 10s; extend five new seconds': { fr: 'Génération 5s/10s ; source Modify jusqu’à 18s ; source Reframe jusqu’à 10s ; Extend : cinq nouvelles secondes', es: 'Generación 5s/10s; origen Modify hasta 18s; origen Reframe hasta 10s; Extend: cinco segundos nuevos', zh: '生成 5 秒 / 10 秒；Modify 源视频最长 18 秒；Reframe 源视频最长 10 秒；Extend 新增 5 秒' },
  'start image, first/last frames, or 1–10 indexed keyframe images': { fr: 'Image de départ, première/dernière image ou 1–10 images clés indexées', es: 'Imagen inicial, primera/última imagen o 1–10 fotogramas clave indexados', zh: '首帧图、首尾帧或 1–10 张带序号的关键帧图' },
  'native extend; fast edit': { fr: 'Extend natif ; FAST Edit', es: 'Extend nativo; FAST Edit', zh: '原生 Extend；FAST Edit' },
  'native draft extend; enhance requires an owned paired draft cache': { fr: 'Extend natif de Draft ; Enhance exige un cache Draft apparié de votre compte', es: 'Extend nativo de Draft; Enhance exige una caché Draft emparejada propia', zh: '原生 Draft Extend；Enhance 需要账户自有的配对 Draft 缓存' },
  '720p native draft; 1080p paired-cache enhance': { fr: 'Draft natif 720p ; Enhance avec cache apparié 1080p', es: 'Draft nativo 720p; Enhance con caché emparejada 1080p', zh: '原生 720p Draft；1080p 配对缓存增强' },
  'extend / retake / reframe': { fr: 'Extend / Retake / Reframe', es: 'Extend / Retake / Reframe', zh: 'Extend / Retake / Reframe' },
  'generate 6–10s; audio/extend/retake up to 20s; reframe source up to 60s': { fr: 'Génération 6–10s ; Audio/Extend/Retake jusqu’à 20s ; source Reframe jusqu’à 60s', es: 'Generación 6–10s; Audio/Extend/Retake hasta 20s; origen Reframe hasta 60s', zh: '生成 6–10 秒；音频 / 延长 / 重拍最长 20 秒；Reframe 源视频最长 60 秒' },
  '4k on t2v/i2v generate; reframe 720p/1080p; other workflow-specific limits': { fr: '4K en génération texte/image ; Reframe 720p/1080p ; autres limites selon le workflow', es: '4K en generación de texto/imagen; Reframe 720p/1080p; otros límites según el flujo', zh: '文生视频 / 图生视频支持 4K；Reframe 支持 720p/1080p；其他限制因流程而异' },
  'edit, extend, and conversational refine': { fr: 'modification, extension et retouches par conversation', es: 'edición, extensión y refinamiento mediante conversación', zh: '编辑、延长与对话式精修' },
  'extend from one source video': { fr: 'extension à partir d’une vidéo source', es: 'extensión a partir de un video de origen', zh: '从一个源视频延长' },
  'short source video for edit; previous interaction id for refine': { fr: 'courte vidéo source pour la modification ; interaction précédente pour les retouches par conversation', es: 'video de origen corto para editar; interacción anterior para refinar mediante conversación', zh: '编辑需短源视频；精修需上一次交互 ID' },
  'one source clip for extend': { fr: 'un clip source pour l’extension', es: 'un clip de origen para la extensión', zh: '延长需 1 个源片段' },
  'image-to-video: 1 start image; reference-to-video: 1-3 stills': { fr: 'Image vers vidéo : 1 image de départ ; génération avec références : 1 à 3 images', es: 'Imagen a video: 1 imagen inicial; generación con referencias: de 1 a 3 imágenes', zh: '图生视频：1 张首帧；参考生视频：1–3 张静态参考图' },
  'supported in current omni 1.2 route': { fr: 'Pris en charge avec Omni 1.2 dans Keyvo', es: 'Compatible con Omni 1.2 en Keyvo', zh: 'Omni 1.2 当前路线支持' },
  'supported through native dialogue and audio generation': { fr: 'Pris en charge via le dialogue et l’audio natifs', es: 'Compatible mediante diálogo y audio nativos', zh: '通过原生对白与音频生成支持' },
  'prompt-based sound, camera and edit directions': { fr: 'Son, caméra et modifications guidés par le prompt', es: 'Sonido, cámara y edición guiados por el prompt', zh: '基于提示词的声音、运镜与编辑指令' },
  'no visible maxvideoai watermark; provider/model provenance markers may apply': { fr: 'Aucun filigrane Keyvo visible ; des marqueurs de provenance du fournisseur ou du modèle peuvent être présents', es: 'Sin marca de agua visible de Keyvo; puede haber marcadores de procedencia del proveedor o del modelo', zh: '无可见 Keyvo 水印；可能保留提供商或模型标注' },
  'optional end frame': { fr: 'image de fin facultative', es: 'imagen final opcional', zh: '可选尾帧' },
  'single start image plus optional end frame': { fr: 'Une image de départ et une image de fin facultative', es: 'Una imagen inicial y una imagen final opcional', zh: '单张起始图加可选尾帧' },
  'supported through synchronized audio and audio-to-video workflows': { fr: 'Via l’audio synchronisé et la génération audio-vers-vidéo', es: 'Mediante audio sincronizado y generación de audio a video', zh: '通过同步音频和音频生视频工作流支持' },
  'dolly, jib, static and focus-shift presets': { fr: 'Préréglages : travelling, grue, plan fixe et changement de mise au point', es: 'Preajustes: travelling, grúa, plano fijo y cambio de enfoque', zh: '推拉、摇臂、定格与变焦预设' },
  'no visible maxvideoai watermark': { fr: 'Aucun filigrane Keyvo visible', es: 'Sin marca de agua visible de Keyvo', zh: '无可见 Keyvo 水印' },
  'no visible maxvideoai watermark; provider provenance markers may apply': { fr: 'Aucun filigrane Keyvo visible ; des marqueurs de provenance du fournisseur peuvent être présents', es: 'Sin marca de agua visible de Keyvo; puede haber marcadores de procedencia del proveedor', zh: '无可见 Keyvo 水印；可能保留提供商标注' },
  'prompt-directed native dialogue': { fr: 'Dialogue natif guidé par le prompt', es: 'Diálogo nativo guiado por el prompt', zh: '提示词控制的原生对白' },
  'prompt-based; native multi-shot storyboard support': { fr: 'Guidage par prompt et storyboard de plusieurs plans', es: 'Guía por prompt y storyboard de varias tomas', zh: '基于提示词；支持原生多镜头分镜' },
  'supported by provider for editing and extension through reference video': { fr: 'Le fournisseur permet la modification et l’extension à partir d’une vidéo de référence', es: 'El proveedor permite editar y extender a partir de un video de referencia', zh: '提供商支持通过参考视频进行编辑和延长' },
  'native stereo audio': { fr: 'Audio stéréo natif', es: 'Audio estéreo nativo', zh: '原生立体声音频' },
  'native audio': { fr: 'Audio natif', es: 'Audio nativo', zh: '原生音频' },
  'optional native audio': { fr: 'Audio natif en option', es: 'Audio nativo opcional', zh: '可选原生音频' },
  'supported as a reference-to-video input': { fr: 'Vidéo acceptée comme référence pour la génération', es: 'Video aceptado como referencia para la generación', zh: '支持作为参考视频输入' },
  'start image + optional end image': { fr: 'image de départ et image de fin facultative', es: 'imagen inicial e imagen final opcional', zh: '起始图 + 可选尾帧图' },
  'start image, end image, or both': { fr: 'image de début, image de fin ou les deux', es: 'imagen inicial, imagen final o ambas', zh: '首帧、尾帧或两者' },
  'video editing and extension': { fr: 'modification et extension vidéo', es: 'edición y extensión de video', zh: '视频编辑与延长' },
  'prompt-based camera and multi-shot control': { fr: 'Caméra et séquence de plans guidées par le prompt', es: 'Cámara y secuencia de tomas guiadas por el prompt', zh: '基于提示词的相机运镜与多镜头控制' },
  'prompt-based camera control': { fr: 'Caméra guidée par le prompt', es: 'Cámara guiada por el prompt', zh: '基于提示词的相机运镜控制' },
  'no visible keyvo watermark': { zh: '无可见 Keyvo 水印' },
  'no visible videoai watermark': { zh: '无可见 Keyvo 水印' },
  'no visible videoai watermark; provider provenance markers may apply': { zh: '无可见 Keyvo 水印；可能保留提供商标注' },
  'related image-start workflow': { fr: 'Mode associé à une image de départ', es: 'Modo relacionado con una imagen inicial', zh: '关联的图生视频工作流' },
  'camera_fixed + prompt-based controls': { fr: 'camera_fixed et réglages par prompt', es: 'camera_fixed y ajustes por prompt', zh: 'camera_fixed 与基于提示词的控制' },
  'shot type + multi-shot prompt structure + prompt-based camera control': { fr: 'Type de plan, découpage et caméra dirigés dans le prompt', es: 'Tipo de plano, secuencia de tomas y cámara dirigidos en el prompt', zh: '镜头类型 + 多镜头提示词结构 + 基于提示词的运镜控制' },
  'single start image; optional end frame in i2v': { fr: 'Une image de départ et une image de fin facultative en I2V', es: 'Una imagen inicial y una imagen final opcional en I2V', zh: '单张起始图；图生视频可选尾帧' },
  'i2v start image + optional end frame; optional start/end frames in reference mode': { fr: 'Image de départ et image de fin facultative en I2V, images de début et de fin facultatives en mode Référence', es: 'Imagen inicial e imagen final opcional en I2V, imágenes inicial y final opcionales en modo Referencia', zh: '图生视频首帧 + 可选尾帧；参考模式可选首尾帧' },
  'image-to-video: 1 source image; optional end frame': { fr: 'Une image source et une image de fin facultative en mode image vers vidéo', es: 'Una imagen de origen y una imagen final opcional al animar una imagen', zh: '图生视频：1 张源图；可选尾帧' },
  'image-to-video: 1 start image; reference mode: 1-3 stills': { fr: 'Une image de départ pour animer une image, une à trois images en mode Référence', es: 'Una imagen inicial para animar una imagen, de una a tres imágenes en modo Referencia', zh: '图生视频：1 张首帧；参考模式：1–3 张静态图' },
  'reference-to-video: @image references plus kling elements; i2v: one start image': { fr: 'Références @Image et Kling Elements en mode Référence, une image de départ en I2V', es: 'Referencias @Image y Kling Elements en modo Referencia, una imagen inicial en I2V', zh: '参考生视频：@图片参考 + Kling 元素；图生视频：1 张首帧' },
  'reference-to-video and v2v: @image references plus kling elements; i2v: one start image': { fr: 'Références @Image et Kling Elements en modes Référence et V2V, une image de départ en I2V', es: 'Referencias @Image y Kling Elements en los modos Referencia y V2V, una imagen inicial en I2V', zh: '参考生视频与视频生视频：@图片参考 + Kling 元素；图生视频：1 张首帧' },
  'one start image in image-to-video mode': { fr: 'une image de départ en mode image vers vidéo', es: 'una imagen inicial en el modo de imagen a video', zh: '图生视频模式下支持单张首帧图' },
  '1-9 reference stills': { fr: '1 à 9 images de référence', es: 'De 1 a 9 imágenes de referencia', zh: '1–9 张参考静态图' },
  'single start image; no style-reference stack': { fr: 'une seule image de départ, sans combinaison de références de style', es: 'una sola imagen inicial, sin combinar referencias de estilo', zh: '单张起始图；无风格参考图堆栈' },
  'single start image; no separate style-reference stack': { fr: 'une seule image de départ, sans références de style distinctes', es: 'una sola imagen inicial, sin referencias de estilo independientes', zh: '单张起始图；无独立风格参考图堆栈' },
  '4k on the standard dreamina seedance 2.0 route': { fr: '4K avec la version standard de Dreamina Seedance 2.0', es: '4K con la versión estándar de Dreamina Seedance 2.0', zh: '标准 Dreamina Seedance 2.0 路线支持 4K' },
  'prompt-based camera direction': { fr: 'Caméra dirigée par le prompt', es: 'Cámara dirigida por el prompt', zh: '基于提示词的运镜指导' },
  'up to 3 audio references; 2-15s each and 15s combined; audio-only supported': { zh: '最多 3 个音频参考；每个 2–15 秒，总计 15 秒；支持纯音频参考' },
  'up to 12 unique references': { zh: '最多 12 个不重复的参考素材' },
  'optional supplied soundtrack in text-to-video and image-to-video': { zh: '文生视频与图生视频可选上传配乐' },
  'text-to-video': { zh: '文生视频' },
  'image-to-video': { zh: '图生视频' },
  'reference-to-video': { zh: '参考生视频' },
  'video extension': { zh: '视频延长' },
  'image-to-video: 1 source image; optional end frame; kling elements in prompt': { fr: 'Une image source, une image de fin facultative et des éléments Kling dans le prompt en mode image vers vidéo', es: 'Una imagen de origen, una imagen final opcional y elementos de Kling en el prompt al animar una imagen', zh: '图生视频：1 张源图；可选尾帧；提示词中可用 Kling 元素' },
  'native audio/dialogue supported; element voice control not exposed yet': { fr: 'Son et dialogues natifs, sans réglage de la voix par élément pour le moment', es: 'Audio y diálogos nativos, aún sin control de voz por elemento', zh: '支持原生音频与对白；元素音色控制暂未开放' },
  'not supported in the current happy horse 1.1 route': { fr: 'Non pris en charge actuellement avec Happy Horse 1.1', es: 'No compatible actualmente con Happy Horse 1.1', zh: '当前 Happy Horse 1.1 路线不支持' },
  'first frame supported via image-to-video; last frame not supported': { fr: 'Image de départ acceptée en mode image vers vidéo, sans image de fin', es: 'Se admite una imagen inicial al animar una imagen, sin imagen final', zh: '可通过图生视频指定首帧；不支持尾帧' },
  'up to 50 combined references': { zh: '最多 50 个参考素材（合计）' },
  'up to 10 audio references': { zh: '最多 10 个音频参考' },
  'up to 10 references for edit workflows': { zh: '编辑工作流最多 10 张参考图' },
  'up to 5 audio references; 15s combined; audio-only supported': { zh: '最多 5 个音频参考；总计 15 秒；支持纯音频参考' },
  'document or public webpage url; mutually exclusive': { zh: '文档或公开网页链接；二者只能选其一' },
  'opening image only; no end frame': { fr: 'Image de départ uniquement', es: 'Solo imagen inicial', zh: '仅支持首帧图；不支持尾帧' },
  'up to 5 reference videos; 20s combined with video subjects': { fr: 'Jusqu’à 5 vidéos de référence, 20 s au total avec les sujets vidéo', es: 'Hasta 5 videos de referencia, 20 s en total con los sujetos de video', zh: '最多 5 个参考视频；与视频主体合计 20 秒' },
  'prompt-based camera and cuts; no structured shot fields': { fr: 'Caméra et coupes guidées par le prompt', es: 'Cámara y cortes guiados por el prompt', zh: '基于提示词控制运镜与剪辑；无结构化镜头字段' },
  'supported in current omni 1.1 route': { fr: 'Pris en charge avec Omni 1.1 sur Keyvo', es: 'Compatible con Omni 1.1 en Keyvo', zh: 'Omni 1.1 当前路线支持' },
  'optional ending image in image-to-video': { fr: 'image de fin facultative pour animer une image', es: 'imagen final opcional al animar una imagen', zh: '图生视频可选尾帧图' },
  'optional (enabled by default)': { fr: 'Facultatif (activé par défaut)', es: 'Opcional (activado de forma predeterminada)', zh: '可选（默认开启）' },
  'prompted dialogue; no dedicated lip-sync control': { fr: 'Dialogue indiqué dans le prompt, sans réglage distinct de synchronisation labiale', es: 'Diálogo indicado en el prompt, sin ajuste independiente de sincronización labial', zh: '通过提示词编写对白；无单独的口型同步控制' },
  'prompt-based; no dedicated camera-motion control': { fr: 'Mouvements de caméra décrits dans le prompt, sans réglage distinct', es: 'Movimientos de cámara descritos en el prompt, sin ajuste independiente', zh: '运镜由提示词描述；无单独的运镜控制' },
  'provider watermark policy not specified in endpoint documentation': { fr: 'La documentation du fournisseur ne précise pas si un filigrane est ajouté', es: 'La documentación del proveedor no indica si se agrega una marca de agua', zh: '提供商接口文档未说明是否添加水印' },
  'native sound on every clip': { fr: 'Son natif sur chaque vidéo', es: 'Audio nativo en cada video', zh: '每个片段均带原生声音' },
  'frame rate set by the model': { fr: 'Cadence fixée par le modèle', es: 'El modelo define los fotogramas por segundo', zh: '帧率由模型决定' },
  'describe camera moves and cuts in one prompt': { fr: 'Décrivez les mouvements de caméra et les coupes dans un seul prompt', es: 'Describe los movimientos de cámara y los cortes en un solo prompt', zh: '在一条提示词中描述运镜与剪辑' },
  'single still only; no reference-style stack': { fr: 'Une seule image, sans combinaison de références de style', es: 'Una sola imagen, sin combinar referencias de estilo', zh: '仅支持单张静态图；无风格参考图组合' },
  'basic': { fr: 'Simple', es: 'Básico', zh: '基础' },
  'one start image + one last frame': { fr: 'une image de départ et une image de fin', es: 'una imagen inicial y una final', zh: '1 张首帧图 + 1 张尾帧图' },
  'start image only; no multi-reference stills': { fr: 'Image de départ uniquement, sans références multiples', es: 'Solo imagen inicial, sin referencias múltiples', zh: '仅支持首帧图；不支持多张参考图' },
  'i2v end frame plus modify guide/keyframes up to 64 anchors': { fr: 'Image de fin en I2V et jusqu’à 64 repères pour les images guides ou clés de Modify', es: 'Imagen final en I2V y hasta 64 puntos para imágenes guía o fotogramas clave de Modify', zh: '图生视频支持尾帧；Modify 引导图 / 关键帧最多 64 个锚点' },
  'supported through guide frames and indexed modify keyframes': { fr: 'Via les images guides et les images clés indexées de Modify', es: 'Mediante imágenes guía y fotogramas clave indexados de Modify', zh: '通过引导帧与带序号的 Modify 关键帧支持' },
  'prompt, source-video preservation, guide frames and modify keyframes': { fr: 'Prompt, conservation de la vidéo source, images guides et images clés de Modify', es: 'Prompt, conservación del video de origen, imágenes guía y fotogramas clave de Modify', zh: '提示词、源视频保留、引导帧与 Modify 关键帧' },
  '720p (1280×720 landscape; 720×1280 portrait)': { fr: '720p (1280×720 en paysage, 720×1280 en portrait)', es: '720p (1280×720 en horizontal, 720×1280 en vertical)', zh: '720p（横屏 1280×720；竖屏 720×1280）' },
  'advanced': { fr: 'Avancé', es: 'Avanzado', zh: '进阶' },
  'no video input on this maxvideoai route': { fr: 'aucune entrée vidéo pour ce mode sur Keyvo', es: 'sin entrada de video en este modo de Keyvo', zh: 'Keyvo 当前路线不支持视频输入' },
  'video edit': { fr: 'modification vidéo', es: 'edición de video', zh: '视频编辑' },
  'source clip for video edit': { fr: 'clip source à modifier', es: 'clip de origen para editar', zh: '用于视频编辑的源片段' },
  'i2v start image + optional end frame': { fr: 'image de départ et image de fin facultative en I2V', es: 'imagen inicial e imagen final opcional en I2V', zh: '图生视频首帧 + 可选尾帧' },
  'video edit and extend': { fr: 'modification et prolongation de vidéo', es: 'edición y extensión de video', zh: '视频编辑与延长' },
  '1 start image + optional end image in i2v': { fr: 'une image de départ et une image de fin facultative en I2V', es: 'una imagen inicial y una imagen final opcional en I2V', zh: '图生视频：1 张首帧图 + 可选尾帧图' },
  'ref2v: up to 9 image references; i2v: 1 start image': { fr: 'Jusqu’à 9 images de référence en Ref2V, une image de départ en I2V', es: 'Hasta 9 imágenes de referencia en Ref2V, una imagen inicial en I2V', zh: '参考生视频：最多 9 张参考图片；图生视频：1 张首帧' },
  'up to 3 video references, video edit, or extension clips': { fr: 'jusqu’à 3 vidéos de référence, clips à modifier ou à prolonger', es: 'hasta 3 videos de referencia o clips para editar o extender', zh: '最多 3 个参考视频、待编辑或待延长的片段' },
  'reference-video guidance': { fr: 'Guidage par vidéo de référence', es: 'Guía mediante video de referencia', zh: '参考视频引导' },
  'text/image modes only; off in reference mode': { fr: 'Modes Texte et Image uniquement, désactivé en mode Référence', es: 'Solo en los modos Texto e Imagen, desactivado en el modo Referencia', zh: '仅文生与图生模式；参考模式下关闭' },
  '4k on 6-10s generate modes; workflow-specific limits for audio/extend/retake': { fr: '4K en génération de 6 à 10 s, limites propres aux modes Audio, Extend et Retake', es: '4K al generar de 6 a 10 s, con límites propios de los modos Audio, Extend y Retake', zh: '6–10 秒生成模式支持 4K；音频 / 延长 / 重拍另有限制' },
  '4k (6–10s); 1080p for >10s routing': { fr: '4K de 6 à 10 s, 1080p au-delà de 10 s', es: '4K de 6 a 10 s, 1080p para más de 10 s', zh: '6–10 秒支持 4K；超过 10 秒为 1080p' },
  '24 fps generate / 25 fps generate / 48 fps generate / 50 fps generate': { fr: 'Génération à 24, 25, 48 ou 50 fps', es: 'Generación a 24, 25, 48 o 50 fps', zh: '生成帧率 24 / 25 / 48 / 50 fps' },
  'supported by xai for video editing; not exposed in current maxvideoai route': { fr: 'Modification vidéo proposée par xAI, actuellement absente de Keyvo', es: 'xAI ofrece edición de video, actualmente sin acceso en Keyvo', zh: 'xAI 支持视频编辑；Keyvo 当前路线未开放' },
  '1-7 reference images': { fr: '1 à 7 images de référence', es: 'De 1 a 7 imágenes de referencia', zh: '1–7 张参考图片' },
  'provider video-edit input is not exposed in current maxvideoai route': { fr: 'La vidéo source pour la modification chez le fournisseur n’est pas proposée dans ce mode de Keyvo', es: 'Este modo de Keyvo no admite la entrada de video para edición del proveedor', zh: 'Keyvo 当前路线未开放提供商的视频编辑输入' },
  '1080p (720p for reference-to-video)': { fr: '1080p (720p en mode Référence)', es: '1080p (720p en modo Referencia)', zh: '1080p（参考生视频为 720p）' },
  'provider-managed': { fr: 'Géré par le fournisseur', es: 'Gestionado por el proveedor', zh: '由服务商管理' },
  'supported through generated and preset-voice workflows': { fr: 'Avec les voix générées ou prédéfinies', es: 'Con voces generadas o predefinidas', zh: '通过生成语音与预设音色工作流支持' },
  'prompt-based': { fr: 'Par prompt', es: 'Mediante el prompt', zh: '基于提示词' },
  'supported for multilingual dialogue': { fr: 'Dialogues multilingues pris en charge', es: 'Diálogos multilingües compatibles', zh: '支持多语言对白' },
  'prompt-based; native multi-shot support': { fr: 'Par prompt, avec prise en charge native de plusieurs plans', es: 'Mediante el prompt, con soporte nativo para varias tomas', zh: '基于提示词；支持原生多镜头' },
  'opening image and optional ending image, or 1-10 keyframes at specified frame positions': { fr: 'Image de départ et image de fin facultative, ou 1 à 10 images clés à des positions précises', es: 'Imagen inicial e imagen final opcional, o de 1 a 10 fotogramas clave en posiciones específicas', zh: '首帧图与可选尾帧图，或在指定帧位置放置 1–10 个关键帧' },
  '1080p (upscaled from 720p)': { fr: '1080p (mise à l’échelle depuis le 720p)', es: '1080p (reescalado desde 720p)', zh: '1080p（由 720p 放大）' },
  '24 fps keyframe timeline; no fps control': { fr: 'Images clés à 24 fps, sans réglage de cadence', es: 'Fotogramas clave a 24 fps, sin ajuste de velocidad de fotogramas', zh: '24 fps 关键帧时间轴；无帧率选项' },
  'prompt-directed dialogue in the flux 3 draft endpoint family': { fr: 'Dialogue dirigé par le prompt avec la famille FLUX 3 Draft', es: 'Diálogo dirigido por el prompt con la familia FLUX 3 Draft', zh: 'FLUX 3 Draft 系列接口由提示词指导对白' },
};

/** Shared exact capability translation for model and comparison pages. */
export function localizeCapabilityDetail(value: string, locale: AppLocale): string | null {
  const normalized = value.trim();
  const lower = normalized.toLowerCase();
  if (locale !== 'en') {
    const exact = CAPABILITY_COPY[lower];
    if (exact) return exact[locale] ?? null;
    const unavailable = normalized.match(/^Not exposed in current (.+) endpoint set$/i);
    if (unavailable) return locale === 'fr' ? `Non disponible actuellement avec ${unavailable[1]}` : locale === 'es' ? `No disponible actualmente con ${unavailable[1]}` : `当前 ${unavailable[1]} 接口集中未开放`;
    const clips = lower.match(/^up to (\d+) clips, (\d+)s total$/);
    if (clips) return locale === 'fr' ? `Jusqu’à ${clips[1]} clips, ${clips[2]} s au total` : locale === 'es' ? `Hasta ${clips[1]} clips, ${clips[2]} s en total` : `最多 ${clips[1]} 个片段，总计 ${clips[2]} 秒`;
    const images = lower.match(/^up to (\d+) (?:image references|reference images)$/);
    if (images) return locale === 'fr' ? `Jusqu’à ${images[1]} images de référence` : locale === 'es' ? `Hasta ${images[1]} imágenes de referencia` : `最多 ${images[1]} 张参考图像`;
    const videoReferences = lower.match(/^up to (\d+) (?:video references|reference videos)$/);
    if (videoReferences) return locale === 'fr' ? `Jusqu’à ${videoReferences[1]} vidéos de référence` : locale === 'es' ? `Hasta ${videoReferences[1]} videos de referencia` : `最多 ${videoReferences[1]} 个参考视频`;
    const videos = lower.match(/^up to (\d+) video references; (\d+)-(\d+)s each and (\d+)s combined$/);
    if (videos) return locale === 'fr'
      ? `Jusqu’à ${videos[1]} vidéos de référence ; ${videos[2]}–${videos[3]} s chacune, ${videos[4]} s au total`
      : locale === 'es'
        ? `Hasta ${videos[1]} videos de referencia; ${videos[2]}–${videos[3]} s cada uno, ${videos[4]} s en total`
        : `最多 ${videos[1]} 个参考视频；每个 ${videos[2]}–${videos[3]} 秒，总计 ${videos[4]} 秒`;
    if (locale === 'zh') return localizeZhTemplate(normalized);
  }
  return null;
}

// zh-only templates. Numeric values and model/feature names are copied verbatim.
function localizeZhTemplate(value: string): string | null {
  const route = value.match(/^Not exposed in current (.+) route$/i);
  if (route) return `当前 ${route[1].replace(/\b(?:max)?videoai\b/gi, 'Keyvo')} 路线暂未开放`;
  const perGeneration = value.match(/^Up to (\d+)s \(per generation\)$/i);
  if (perGeneration) return `单次生成最长 ${perGeneration[1]} 秒`;
  const maxResolution = value.match(/^Up to (\d+p|4K)$/i);
  if (maxResolution) return `最高 ${maxResolution[1].replace(/k$/i, 'K')}`;
  const canonical = value.match(/^Up to (4K) canonical sizes$/i);
  if (canonical) return `最高 ${canonical[1]} 标准尺寸`;
  const duration = value.match(/^Generate (\d+)–(\d+)s; Audio\/Extend\/Retake up to (\d+)s$/i);
  if (duration) return `生成 ${duration[1]}–${duration[2]} 秒；音频 / 延长 / 重拍最长 ${duration[3]} 秒`;
  return null;
}
