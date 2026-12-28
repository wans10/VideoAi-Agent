import type { AUDIO_ELEVEN_VOICES } from '@/lib/audio-eleven-voices';

// Localized listening cues are derived from the reviewed stock voice descriptions.
const cues: Record<typeof AUDIO_ELEVEN_VOICES[number]['name'], [string, string, string, string]> = {
  Alice: ['Clear, engaging', 'Claire et vivante', 'Clara y expresiva', '清晰动人'],
  Bill: ['Friendly storyteller', 'Récit chaleureux', 'Narración cercana', '亲切的讲述者'],
  Brian: ['Resonant narration', 'Narration posée', 'Narración resonante', '浑厚的叙述'],
  Callum: ['Gravelly, unsettling', 'Rocailleuse, inquiétante', 'Áspera, inquietante', '沙哑、令人不安'],
  Charlie: ['Confident energy', 'Énergique et sûre', 'Enérgica y segura', '自信有活力'],
  Chris: ['Natural, direct', 'Naturelle et directe', 'Natural y directa', '自然直接'],
  Daniel: ['Broadcast news', 'Journal parlé', 'Informativos', '新闻播报'],
  Eric: ['Smooth tenor', 'Ténor fluide', 'Tenor suave', '流畅的男高音'],
  George: ['Warm resonance', 'Timbre chaleureux', 'Timbre cálido', '温暖浑厚'],
  Jessica: ['Playful', 'Enjouée', 'Juguetona', '俏皮'],
  Laura: ['Upbeat, quirky', 'Vive et décalée', 'Alegre y original', '轻快、古灵精怪'],
  Liam: ['Warm, short-form', 'Chaleureuse et rythmée', 'Cálida y dinámica', '温暖、适合短视频'],
  Lily: ['Velvety narration', 'Narration veloutée', 'Narración aterciopelada', '丝绒般的叙述'],
  Matilda: ['Professional alto', 'Alto professionnel', 'Contralto profesional', '专业女低音'],
  River: ['Relaxed, conversational', 'Conversation détendue', 'Conversación relajada', '松弛的交谈感'],
  Roger: ['Casual conversation', 'Conversation spontanée', 'Conversación informal', '随性的对话'],
  Sarah: ['Reassuring, confident', 'Assurée et rassurante', 'Segura y tranquilizadora', '沉稳让人安心'],
  Will: ['Laid-back', 'Décontractée', 'Desenfadada', '慵懒随和'],
};

const tone: typeof cues = {
  Alice: ['Clear', 'Claire', 'Clara', '清晰'], Bill: ['Warm', 'Chaleureuse', 'Cálida', '温暖'], Brian: ['Steady', 'Posée', 'Serena', '沉稳'],
  Callum: ['Gravelly', 'Rocailleuse', 'Áspera', '沙哑'], Charlie: ['Confident', 'Assurée', 'Segura', '自信'], Chris: ['Natural', 'Naturelle', 'Natural', '自然'],
  Daniel: ['Broadcast', 'Journal', 'Informativa', '播报'], Eric: ['Tenor', 'Ténor', 'Tenor', '男高音'], George: ['Resonant', 'Sonore', 'Sonora', '浑厚'],
  Jessica: ['Playful', 'Enjouée', 'Juguetona', '俏皮'], Laura: ['Upbeat', 'Vive', 'Alegre', '轻快'], Liam: ['Warm', 'Chaleureuse', 'Cálida', '温暖'],
  Lily: ['Velvety', 'Veloutée', 'Suave', '丝滑'], Matilda: ['Alto', 'Alto', 'Contralto', '女低音'], River: ['Relaxed', 'Détendue', 'Relajada', '松弛'],
  Roger: ['Casual', 'Spontanée', 'Espontánea', '随性'], Sarah: ['Reassuring', 'Rassurante', 'Tranquila', '安心'], Will: ['Laid-back', 'Décontractée', 'Desenfadada', '慵懒'],
};

export function voiceCue(name:typeof AUDIO_ELEVEN_VOICES[number]['name'],locale:string, compact = false) {
  return (compact ? tone : cues)[name][locale.startsWith('fr') ? 1 : locale.startsWith('es') ? 2 : locale.startsWith('zh') ? 3 : 0];
}
