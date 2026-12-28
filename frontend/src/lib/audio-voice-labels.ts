import type { AudioLanguage, AudioMood, AudioVoiceDelivery, AudioVoiceGender, AudioVoiceProfile } from './audio-generation';

type VoiceLabels = {
  languageLabels: Record<AudioLanguage, string>;
  pronunciationHint: string;
  genderLabels: Record<AudioVoiceGender, string>;
  profileLabels: Record<AudioVoiceProfile, string>;
  deliveryLabels: Record<AudioVoiceDelivery, string>;
};

/** Voice controls and Studio quote summaries must use the same labels. */
export const voiceLabels: Record<'en' | 'fr' | 'es' | 'zh', VoiceLabels> = {
  en: {
    languageLabels: { auto: 'Auto-detect', chinese: 'Chinese', english: 'English', french: 'French', spanish: 'Spanish', german: 'German' },
    pronunciationHint: 'Guides pronunciation. Write the script in the language you want to hear.',
    deliveryLabels: { natural: 'Natural', cinematic: 'Cinematic', trailer: 'Trailer', intimate: 'Intimate' },
    profileLabels: { balanced: 'Balanced', warm: 'Warm', bright: 'Bright', deep: 'Deep' },
    genderLabels: { female: 'Feminine', male: 'Masculine', neutral: 'Neutral' },
  },
  fr: {
    languageLabels: { auto: 'Langue auto', chinese: 'Chinois', english: 'Anglais', french: 'Français', spanish: 'Espagnol', german: 'Allemand' },
    pronunciationHint: 'La langue guide la prononciation. Écrivez le texte dans la langue souhaitée.',
    deliveryLabels: { natural: 'Naturelle', cinematic: 'Cinéma', trailer: 'Bande-annonce', intimate: 'Intime' },
    profileLabels: { balanced: 'Équilibré', warm: 'Chaleureux', bright: 'Clair', deep: 'Profond' },
    genderLabels: { female: 'Féminine', male: 'Masculine', neutral: 'Neutre' },
  },
  es: {
    languageLabels: { auto: 'Idioma auto', chinese: 'Chino', english: 'Inglés', french: 'Francés', spanish: 'Español', german: 'Alemán' },
    pronunciationHint: 'El idioma guía la pronunciación. Escribe el texto en el idioma que quieres escuchar.',
    deliveryLabels: { natural: 'Natural', cinematic: 'Cine', trailer: 'Tráiler', intimate: 'Íntima' },
    profileLabels: { balanced: 'Equilibrado', warm: 'Cálido', bright: 'Brillante', deep: 'Profundo' },
    genderLabels: { female: 'Femenina', male: 'Masculina', neutral: 'Neutra' },
  },
  zh: {
    languageLabels: { auto: '自动识别', chinese: '中文', english: '英语', french: '法语', spanish: '西班牙语', german: '德语' },
    pronunciationHint: '用于引导发音。请用您想听到的语言撰写脚本。',
    deliveryLabels: { natural: '自然', cinematic: '电影感', trailer: '预告片', intimate: '亲切' },
    profileLabels: { balanced: '均衡', warm: '温暖', bright: '明亮', deep: '低沉' },
    genderLabels: { female: '女声', male: '男声', neutral: '中性' },
  },
};

export const audioMoodLabels: Record<'en' | 'fr' | 'es' | 'zh', Record<AudioMood, string>> = {
  fr: { epic: 'Épique', tense: 'Suspense', intimate: 'Intime', dark: 'Sombre', dreamy: 'Onirique', 'sci-fi': 'Science-fiction', documentary: 'Documentaire' },
  en: { epic: 'Epic', tense: 'Suspense', intimate: 'Intimate', dark: 'Dark', dreamy: 'Dreamy', 'sci-fi': 'Science fiction', documentary: 'Documentary' },
  es: { epic: 'Épico', tense: 'Suspense', intimate: 'Íntimo', dark: 'Oscuro', dreamy: 'De ensueño', 'sci-fi': 'Ciencia ficción', documentary: 'Documental' },
  zh: { epic: '史诗', tense: '悬疑', intimate: '温情', dark: '暗黑', dreamy: '梦幻', 'sci-fi': '科幻', documentary: '纪录片' },
};

export function presetVoiceName(id: string) {
  if (id === 'English_FriendlyPerson') return 'Friendly Person · EN';
  return id.split(/_(?:mixed|en|zh|es)(?:_|$)/)[0].split('_').map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
}
