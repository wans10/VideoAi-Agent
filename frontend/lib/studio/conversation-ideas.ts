import { conversationZhCopy } from '@/lib/studio/conversation-copy';

export type IdeaLocale = 'en' | 'fr' | 'es' | 'zh';
export function ideaCopy(locale: IdeaLocale) {
  return (en: string, fr: string, es: string, zh: string = conversationZhCopy[en] ?? en) => locale === 'fr' ? fr : locale === 'es' ? es : locale === 'zh' ? zh : en;
}

// Stable, non-personal IDs so experiments can compare a prompt across positions and languages.
export function conversationIdeas(locale: IdeaLocale, web: boolean, media: boolean) {
  const t = ideaCopy(locale);
  const prompt = {id:'prompt' as const,label:t('Prompt','Prompt','Prompt', '提示词'),
    message:t('Help me write a prompt for ', 'Aide-moi à écrire un prompt pour ', 'Ayúdame a escribir un prompt para ', '帮我写一条提示词，内容是')};
  const image = {id:'image' as const,label:t('Image','Image','Imagen', '图片'),
    message:t('Create an image of ', 'Crée une image de ', 'Crea una imagen de ', '生成一张图片，内容是')};
  const storyboard = {id:'board' as const,label:t('Storyboard','Storyboard','Storyboard', '分镜'),
    message:t('Write a storyboard for my idea. ', 'Écris un storyboard pour mon idée. ', 'Escribe un storyboard para mi idea. ', '为我的想法写一份分镜。')};
  const references = {id:'references' as const,label:t('References','Références','Referencias', '参考图'),
    message:t('What photos should I share to get this look?', 'Quelles photos te donner pour obtenir ce rendu ?', '¿Qué fotos puedo darte para lograr este estilo?', '要做出这种风格，我该提供哪些照片？')};
  const retouch = {id:'retouch' as const,label:t('Retouch','Retouche','Retoque', '修图'),
    message:t('Change the background of this photo.', 'Change le décor de cette photo.', 'Cambia el fondo de esta foto.', '把这张照片的背景换掉。')};
  const concept = {id:'concept' as const,label:t('Idea','Idée','Idea', '创意'),
    message:t('Give me a visual idea for my campaign.', 'Donne-moi une idée visuelle pour ma campagne.', 'Dame una idea visual para mi campaña.', '给我的营销活动出一个视觉创意。')};
  if (!media) return [image, retouch, prompt, references, storyboard, concept] as const;
  return [
    {id:'animate',label:t('Animation','Animation','Animación', '动起来'),
      message:t('Animate this photo.', 'Anime cette photo.', 'Anima esta foto.', '让这张照片动起来。')},
    {id:'ugc',label:'UGC',message:t('Make a UGC ad with my product.', 'Fais-moi une pub UGC avec mon produit.', 'Haz un anuncio UGC con mi producto.', '用我的产品做一支 UGC 广告。')},
    {id:'photos',label:t('Film','Film','Película', '短片'),message:t('Make a film from my photos.', 'Crée un film à partir de mes photos.', 'Crea una película a partir de mis fotos.', '用我的照片做一部短片。')},
    {id:'modify',label:t('Video edit','Vidéo','Video', '改视频'),message:t('Change just one detail in this video.', 'Modifie un seul détail de cette vidéo.', 'Cambia solo un detalle de este video.', '只改这段视频里的一个细节。')},
    web ? {id:'site' as const,label:t('Website','Site web','Web', '网站'),message:t('Read my website and pitch a video idea. ', 'Consulte mon site et propose une idée de vidéo. ', 'Consulta mi web y propón una idea de video. ', '看看我的网站，出一个视频创意。')} : concept,
    {id:'sound',label:t('Audio','Son','Audio', '配乐'),message:t('Create a soundtrack for this scene.', 'Crée une bande-son pour cette scène.', 'Crea una banda sonora para esta escena.', '给这个场景做配乐。')},
    {id:'youtube',label:'YouTube',message:t('Plan a longer YouTube video.', 'Prépare une vidéo YouTube en plusieurs chapitres.', 'Prepara un video de YouTube por capítulos.', '规划一支分章节的 YouTube 长视频。')},
    {id:'music',label:t('Music video','Clip musical','Videoclip', '音乐 MV'),message:t('Make a music video for my song.', 'Crée un clip pour ma chanson.', 'Haz un videoclip para mi canción.', '给我的歌做一支 MV。')},
    {id:'series',label:t('Miniseries','Mini-série','Miniserie', '迷你剧'),message:t('Help me plan a miniseries.', 'Aide-moi à écrire une mini-série.', 'Ayúdame a escribir una miniserie.', '帮我策划一部迷你剧。')},
    prompt, references, {id:'estimate',label:t('Budget','Devis','Precio', '预算'),
      message:t('How much would a 3-minute video cost?', 'Combien coûterait une vidéo de 3 minutes ?', '¿Cuánto costaría un video de 3 minutos?', '做一支 3 分钟的视频要花多少钱？')},
    image, storyboard, {id:'idea',label:t('Direction','Réalisation','Dirección', '短片'),
      message:t('Give me an idea for a short film.', 'Donne-moi une idée de court métrage.', 'Dame una idea para un cortometraje.', '给我一个短片创意。')},
  ] as const;
}

export type IdeaId = ReturnType<typeof conversationIdeas>[number]['id'];
