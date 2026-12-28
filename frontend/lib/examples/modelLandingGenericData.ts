import type { AppLocale } from '@/i18n/locales';
import type { LocalizedModelDescriptor } from '@/lib/examples/modelLandingTypes';

export function buildGenericLocalizedModelData(
  locale: AppLocale,
  label: string,
  variantsSentence: string
): LocalizedModelDescriptor {
  if (locale === 'fr') return {
    subtitle: `Exemples de vidéos ${label}, prompts, réglages et estimations de prix.`,
    intro: `${variantsSentence} Comparez le mouvement de caméra, la durée du plan et les détails qui restent nets. Ouvrez la fiche d’une vidéo ${label} pour retrouver le prompt, les réglages et le tarif actuel estimé, lorsqu’ils sont disponibles.`,
    promptPatterns: `Pour reprendre une scène ${label}, commencez par décrire une action et un mouvement de caméra. Gardez le même sujet et testez ensuite le même plan avec la caméra fixe.`,
    strengthsLimits: 'Regardez le début et la fin du plan. Le sujet garde-t-il sa forme ? Le mouvement correspond-il au prompt ? La fiche du modèle précise les fichiers acceptés, les résolutions et les durées possibles.',
    pricingNotes: `Le tarif actuel estimé dépend du modèle ${label}, du mode, de la durée et de la résolution. Comparez le même plan à réglages identiques, puis vérifiez le prix dans l’application avant de lancer la génération.`,
    faq: [
      {
        question: `Où trouver un exemple de prompt pour ${label} ?`,
        answer: 'Ouvrez une vidéo proche du plan recherché. Si le créateur a partagé son prompt, reprenez-le en changeant uniquement le sujet ou le mouvement de caméra.',
      },
      {
        question: `Les modèles ${label} acceptent-ils tous les mêmes fichiers ?`,
        answer: 'Les entrées varient selon la version et le mode. Vérifiez si le modèle accepte du texte, une image de départ ou une vidéo de référence avant de préparer vos fichiers.',
      },
      {
        question: `Comment choisir un modèle ${label} ?`,
        answer: 'Choisissez des exemples qui partent du même type de contenu que le vôtre. Vérifiez les durées et les résolutions sur la fiche du modèle, puis comparez les prix pour ces réglages.',
      },
    ],
  };

  if (locale === 'es') return {
    subtitle: `Ejemplos de videos de ${label} con prompts, ajustes y precios estimados.`,
    intro: `${variantsSentence} Compara el movimiento de la cámara, la duración de la toma y los detalles que se mantienen en foco. Abre un video de ${label} para ver el prompt, los ajustes y el precio actual estimado cuando estén disponibles.`,
    promptPatterns: `Para adaptar un prompt de ${label}, empieza con una acción y un movimiento de cámara. Mantén al mismo sujeto y repite la toma con la cámara fija.`,
    strengthsLimits: 'Compara el inicio y el final de la toma. ¿El sujeto conserva su forma? ¿Se mueve como indica el prompt? Consulta la ficha del modelo para ver los archivos compatibles, las resoluciones y las duraciones.',
    pricingNotes: `El precio actual estimado depende del modelo de ${label}, el modo, la duración y la resolución. Compara la misma toma con los mismos ajustes y revisa el precio en la app antes de generar.`,
    faq: [
      {
        question: `¿Dónde encuentro un prompt para probar ${label}?`,
        answer: 'Abre un video parecido a la toma que buscas. Si el creador compartió el prompt, úsalo como punto de partida y cambia solo el sujeto o el movimiento de cámara.',
      },
      {
        question: `¿Todos los modelos de ${label} admiten los mismos archivos?`,
        answer: 'Los tipos de entrada varían según la versión y el modo. Antes de preparar tus archivos, revisa si el modelo admite texto, una imagen inicial o un video de referencia.',
      },
      {
        question: `¿Cómo elijo un modelo de ${label}?`,
        answer: 'Busca ejemplos que usen el mismo tipo de entrada que tú. Consulta las duraciones y resoluciones en la ficha del modelo y compara los precios con esos ajustes.',
      },
    ],
  };

  if (locale === 'zh') return {
    subtitle: `${label} 视频案例，包含提示词、参数设置与价格参考。`,
    intro: `${variantsSentence} 对比镜头如何运动、镜头时长以及哪些细节保持清晰。打开 ${label} 视频即可查看提示词、参数设置，以及可用时的当前预估价格。`,
    promptPatterns: `编写 ${label} 提示词时，先从一个动作和一种运镜开始。保持主体不变，再固定镜头拍一版对比。`,
    strengthsLimits: '观察镜头的开头和结尾。主体是否保持形状？运动是否符合提示词描述？支持的输入、分辨率和时长请查看模型页面。',
    pricingNotes: `当前预估价格取决于 ${label} 的具体模型、模式、时长和分辨率。请用相同设置对比同一镜头，并在生成前到应用中确认价格。`,
    faq: [
      {
        question: `哪里可以找到可尝试的 ${label} 提示词？`,
        answer: '打开与你想要的镜头相近的视频。如果创作者分享了提示词，可从原文开始，只修改主体或运镜。',
      },
      {
        question: `所有 ${label} 模型都接受相同的输入吗？`,
        answer: '输入类型因版本和模式而异。准备素材前，请确认模型是否接受文本、起始图片或参考视频。',
      },
      {
        question: `如何选择 ${label} 模型？`,
        answer: '先看与你使用同类输入的案例，在模型页面确认时长和分辨率，再按这些设置对比价格。',
      },
    ],
  };

  return {
    subtitle: `${label} video examples with prompts, settings and price estimates.`,
    intro: `${variantsSentence} Compare how the camera moves, how long the shot lasts and which details stay in focus. Open a ${label} video to see its prompt, settings and current price estimate when available.`,
    promptPatterns: `Start your ${label} prompt with one action and one camera move. Keep the subject the same and try a second take with the camera locked off.`,
    strengthsLimits: 'Watch the start and end of a shot. Does the subject keep its shape? Does it move as the prompt describes? Check the model page for supported inputs, resolutions and durations.',
    pricingNotes: `The current price estimate depends on the ${label} model, mode, duration and resolution. Compare the same shot with the same settings, then check the price in the app before generating.`,
    faq: [
      {
        question: `Where can I find a ${label} prompt to try?`,
        answer: 'Open a video that matches the shot you want. If the creator shared a prompt, start with their wording and change just the subject or camera move.',
      },
      {
        question: `Do all ${label} models accept the same inputs?`,
        answer: 'Input types vary by version and mode. Check whether the model accepts text, a starting image or a reference clip before preparing your files.',
      },
      {
        question: `How do I choose a ${label} model?`,
        answer: 'Start with examples that use the same type of input as yours. Check the duration and resolution on the model page, then compare prices for those settings.',
      },
    ],
  };
}
