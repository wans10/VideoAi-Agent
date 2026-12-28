const en = {
  source: 'Choose a video', range: '3–10 s', effects: 'Synced effects', sourceSound: 'Replaces the original sound.',
  voice: 'Voice-over', music: 'Music', track: 'Separate audio file', layers: 'Tracks', optional: 'Effects (optional)',
  prompt: 'Sound effects', promptHint: 'Describe what you want to hear. For example, footsteps on gravel, then the click of a lock.',
  scriptHint: 'Write the words to hear during this shot.', settings: 'Mix settings', duration: 'Choose a video lasting 3 to 10 seconds.',
  write: 'Write the sounds', ask: 'Ask me what happens in the shot, then write a short prompt for synchronized effects. Exclude dialogue, singing and music.',
  timing: 'Fit to video', fit: 'Shorten my voice-over to fit the video length. Keep only the words to say. Ask for the duration if you need it.',
  slow: 'Quiet', balanced: 'Balanced', strong: 'Intense', layerIntensity: 'Intensity',
};
const fr: typeof en = {
  source: 'Choisir une vidéo', range: '3 à 10 s', effects: 'Bruitages synchronisés', sourceSound: 'Le son d’origine sera remplacé.',
  voice: 'Voix off', music: 'Musique', track: 'Fichier audio séparé', layers: 'Pistes', optional: 'Bruitages (facultatif)',
  prompt: 'Bruitages', promptHint: 'Quels sons veux-tu entendre ? Par exemple, des pas sur le gravier puis le déclic d’une serrure.',
  scriptHint: 'Écris les mots à prononcer pendant le plan.', settings: 'Réglages du mix', duration: 'Choisis une vidéo de 3 à 10 secondes.',
  write: 'Décrire les sons', ask: 'Demande-moi ce qui se passe à l’image, puis écris un prompt court pour des bruitages synchronisés. Exclus les dialogues, le chant et la musique.',
  timing: 'Adapter au plan', fit: 'Raccourcis ma voix off pour qu’elle tienne dans la durée du plan. Garde uniquement les mots à dire. Demande-moi la durée si tu en as besoin.',
  slow: 'Discrète', balanced: 'Équilibrée', strong: 'Intense', layerIntensity: 'Intensité',
};
const es: typeof en = {
  source: 'Elegir un video', range: '3 a 10 s', effects: 'Efectos sincronizados', sourceSound: 'Se sustituirá el sonido original.',
  voice: 'Voz en off', music: 'Música', track: 'Archivo de audio aparte', layers: 'Pistas', optional: 'Efectos (opcional)',
  prompt: 'Efectos de sonido', promptHint: '¿Qué quieres escuchar? Por ejemplo, pasos sobre la grava y después el clic de una cerradura.',
  scriptHint: 'Escribe las palabras que se dirán durante el plano.', settings: 'Ajustes de mezcla', duration: 'Elige un video de 3 a 10 segundos.',
  write: 'Describir sonidos', ask: 'Pregúntame qué ocurre en el plano y escribe una descripción breve para crear efectos sincronizados. Excluye el diálogo, el canto y la música.',
  timing: 'Ajustar al plano', fit: 'Acorta mi voz en off para ajustarla a la duración del plano. Deja solo el texto hablado. Pregúntame la duración si es necesario.',
  slow: 'Sutil', balanced: 'Equilibrada', strong: 'Intensa', layerIntensity: 'Intensidad',
};
const zh: typeof en = {
  source: '选择视频', range: '3–10 秒', effects: '同步音效', sourceSound: '将替换原声。',
  voice: '旁白', music: '音乐', track: '独立音频文件', layers: '音轨', optional: '音效（可选）',
  prompt: '音效', promptHint: '描述您想听到的声音。例如：踩在碎石上的脚步声，随后是门锁的咔嗒声。',
  scriptHint: '写下这个镜头中要念出的文字。', settings: '混音设置', duration: '请选择时长 3 到 10 秒的视频。',
  write: '撰写声音描述', ask: '请先问我画面中发生了什么，再写一条简短的同步音效提示词。不要包含对白、歌唱或音乐。',
  timing: '适配视频', fit: '请缩短我的旁白，使其适合视频时长。只保留需要念出的文字。如需时长请向我询问。',
  slow: '轻柔', balanced: '均衡', strong: '强烈', layerIntensity: '强度',
};
export function audioSoundtrackCopy(locale: string) {
  return locale.startsWith('fr') ? fr : locale.startsWith('es') ? es : locale.startsWith('zh') ? zh : en;
}
