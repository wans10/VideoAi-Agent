import { text, type LocalizedText } from './best-for-editorial-copy';

export { BEST_FOR_REVIEWED as SELECTION_REVIEWED_AT, bestForReviewDay as selectionReviewDay } from '@/config/review-days';
export const SELECTION_RATIONALE: Record<string, LocalizedText> = {
  'image-to-video': text(
    'We checked whether you can supply the opening frame, specify the last frame and control the time between them.',
    'Nous avons vérifié si l’on peut fournir les images de début et de fin et choisir la durée du mouvement.',
    'Revisamos si se pueden definir la primera imagen, la última y la duración del movimiento.',
    '我们核查了能否提供首帧、指定尾帧，并控制两者之间的时间。'
  ),
  'cinematic-realism': text(
    'We looked for control over camera movement, lighting references and how long a shot can last.',
    'Nous avons privilégié les mouvements de caméra, les références de lumière et la durée disponible pour chaque plan.',
    'Revisamos el control de cámara, las referencias de luz y la duración disponible para cada toma.',
    '我们关注运镜控制、光线参考以及单个镜头可持续的时长。'
  ),
  'character-reference': text(
    'We checked which models take portraits, support additional views and let you change a subject in existing footage.',
    'Nous avons examiné les portraits acceptés, la possibilité de fournir plusieurs angles et le remplacement d’un sujet déjà filmé.',
    'Revisamos el uso de retratos, la posibilidad de agregar otros ángulos y el cambio de un sujeto en un video.',
    '我们核查了哪些模型支持肖像输入、补充视角，以及替换已有素材中的主体。'
  ),
  'reference-to-video': text(
    'We considered which files you can combine and whether each can guide a different element of the scene.',
    'Nous avons comparé les combinaisons de fichiers possibles et le rôle de chacun dans la scène.',
    'Comparamos los tipos de archivo que puedes combinar y el papel de cada uno en la escena.',
    '我们考察了可组合哪些文件，以及每个文件能否引导场景中的不同元素。'
  ),
  'multi-shot-video': text(
    'We gave priority to separate shot instructions, control over timing and enough room for a reaction after the action.',
    'Nous avons privilégié les consignes par plan, la maîtrise du rythme et le temps disponible pour une réaction après l’action.',
    'Priorizamos las instrucciones por toma, el control del ritmo y el tiempo para mostrar una reacción.',
    '我们优先考虑分镜头指令、节奏控制，以及在动作之后为反应留出足够时长。'
  ),
  '4k-video': text(
    'Each selection has a 4K output option. We checked which modes support it and whether you can approve a draft first.',
    'Chaque modèle retenu propose une sortie 4K. Nous avons vérifié les modes compatibles et la possibilité de valider un brouillon.',
    'Cada modelo ofrece salida en 4K. Verificamos los modos compatibles y la opción de aprobar un borrador antes del resultado final.',
    '每个入选模型都提供 4K 输出选项。我们核查了哪些模式支持，以及能否先确认 Draft。'
  ),
  'ads': text(
    'We looked for control over the opening, how the product enters the frame and where the viewer looks at the end.',
    'Nous avons évalué les réglages de l’accroche, l’entrée du produit dans le cadre et la composition du dernier plan.',
    'Revisamos cómo controlar el inicio, la entrada del producto en cuadro y la composición final.',
    '我们关注对开场、产品入画方式以及结尾视觉焦点的控制。'
  ),
  'ugc-ads': text(
    'We considered vertical framing, speech and the time a presenter needs to show a product in use.',
    'Nous avons retenu le cadrage vertical, la parole et le temps nécessaire pour présenter un produit en situation.',
    'Consideramos el encuadre vertical, el habla y el tiempo necesario para mostrar cómo se usa el producto.',
    '我们考虑了竖屏构图、口播，以及出镜者演示产品使用所需的时长。'
  ),
  'product-videos': text(
    'We checked how to supply a packshot, guide a reveal and set the closing frame.',
    'Nous avons vérifié comment intégrer une photo produit, guider son apparition et définir la dernière image.',
    'Revisamos cómo usar una foto del producto, guiar su aparición y definir la imagen final.',
    '我们核查了如何提供产品图、引导揭示效果并设定收尾画面。'
  ),
  'lipsync-dialogue': text(
    'We distinguish generated speech from audio you supply. Always review the speaker, voice and timing together.',
    'Nous distinguons les voix générées des enregistrements que vous fournissez. Vérifiez ensemble le visage, la voix et le rythme.',
    'Distinguimos las voces generadas del audio que aportas. Revisa el rostro, la voz y el ritmo al mismo tiempo.',
    '我们区分模型生成的语音与你提供的音频。请务必同时核对说话人、声音与时间点。'
  ),
  'fast-drafts': text(
    'We looked at the shortest tests, available resolutions and options for reusing a take. Actual render times vary.',
    'Nous avons regardé la durée minimale, les résolutions et la possibilité de reprendre un essai. Les temps de calcul varient.',
    'Revisamos la duración mínima, las resoluciones y las opciones para reutilizar una toma. El tiempo de generación puede variar.',
    '我们考察了最短测试时长、可用分辨率以及复用镜头的方式。实际渲染时间会有差异。'
  ),
  'stylized-anime': text(
    'We looked for ways to anchor the style in a drawing and direct how it moves between poses.',
    'Nous avons privilégié les modèles qui acceptent un dessin et permettent de guider le passage d’une pose à l’autre.',
    'Buscamos opciones para definir el estilo con un dibujo y guiar el movimiento entre poses.',
    '我们寻找以画稿锁定风格、并指导其在姿势之间如何运动的方法。'
  ),
};
