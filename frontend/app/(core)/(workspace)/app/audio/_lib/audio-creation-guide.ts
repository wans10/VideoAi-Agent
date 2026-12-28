import { audioMoodLabels } from '@/lib/audio-voice-labels';
import type { AudioCreationIntent } from '@/lib/audio-creation';
import type { AudioIntensity, AudioMood } from '@/lib/audio-generation';

type Example = { label: string; alternate?: string; text: string; lyrics?: string; bpm?: number; mood?: AudioMood; intensity?: AudioIntensity; durationSec?: number };
type Shortcut = { label: string; message: string };
type Guide = {
  examples: Record<AudioCreationIntent, readonly Example[]>;
  miloTarget: string;
  songStyle: string;
  actions: Record<AudioCreationIntent | 'newVoice' | 'lyrics', readonly Shortcut[]>;
  moods: Record<AudioMood, string>;
  hints: Record<AudioCreationIntent, string>;
};
const fr: Guide = {
  miloTarget: 'Écrire avec Milo', songStyle: 'Style',
  hints: {
    voice: 'Écrivez les mots à prononcer, dans la langue souhaitée.',
    music: 'Décrivez les instruments, le rythme et la progression. La piste sera instrumentale.',
    song: 'Décrivez le style, les instruments et la voix en 10 caractères ou plus.',
    sfx: 'Qu’entend-on au début, puis à la fin ? Précisez la matière et la distance.',
    ambience: 'Où sommes-nous ? Décrivez le fond sonore et les détails qui évoluent.',
  },
  moods: audioMoodLabels.fr,
  examples: {
    voice: [
      { label: 'Réplique', text: 'Tu vois la lumière au bout du quai ? Quand elle s’éteint, on court.' },
      { label: 'Narration', text: 'À l’aube, quand la ville dort encore, Lina enfile ses gants et s’élance sur la glace.' },
    ],
    music: [
      { label: 'Piano feutré', alternate: 'Piano feutré et basse très douce, motif discret et régulier. Fin délicate sur une note tenue.', text: 'Piano feutré et basse très douce, motif discret et régulier. Laisser de la place à la narration, sans chant. Fin délicate sur une note tenue.', bpm: 90, mood: 'documentary', intensity: 'subtle' },
      { label: 'Course-poursuite', alternate: 'Basse syncopée et percussions sèches, tension croissante, pause brève avant une dernière accélération. Arrêt net.', text: 'Basse syncopée et percussions sèches, tension croissante, pause brève avant une dernière accélération. Arrêt net. Sans voix.', bpm: 150, mood: 'tense', intensity: 'intense' },
    ],
    song: [
      { label: 'Pop nocturne', alternate: 'Pop électronique avec des synthés analogiques, une basse dansante et un refrain aérien.', text: 'Pop électronique, voix grave et proche, refrain aérien à deux voix. Synthés analogiques et basse dansante.', lyrics: 'On voit les toits défiler sous nos pieds\nLe jour peut attendre, on vient d’arriver\n\nCours, cours, jusqu’au matin\nLe ciel nous tient par la main' },
      { label: 'Folk acoustique', alternate: 'Folk acoustique intimiste. Guitare en arpèges, montée légère au refrain.', text: 'Folk acoustique intimiste. Guitare en arpèges, voix chaude et douce, chœurs légers au refrain.', lyrics: 'J’ai laissé la clé sur le vieux piano\nEt suivi le bruit des bateaux\n\nRamène-moi au port\nQue je te chante encore' },
    ],
    sfx: [
      { label: 'Impact métallique', text: 'Un verrou lourd claque au premier plan. Une brève vibration métallique résonne dans un couloir de pierre, puis silence. Sans musique, dialogue ni chant.', durationSec: 3 },
      { label: 'Transition rapide', text: 'Un objet fend l’air de gauche à droite, souffle très bref suivi d’un clic sec et précis, puis silence. Sans musique ni voix.', durationSec: 3 },
      { label: 'Pas dans la neige', text: 'Trois pas rapprochés dans la neige gelée, crissements précis sous les semelles, le dernier pas s’éloigne. Sans musique ni voix.', durationSec: 5 },
    ],
    ambience: [
      { label: 'Quai de nuit', text: 'Vent faible sur un quai de gare désert. Ronronnement électrique continu, train lointain qui approche puis s’éloigne. Sans voix ni musique.' },
      { label: 'Pluie en forêt', text: 'Pluie fine et régulière sur les feuilles, bruissement lent des branches, quelques gouttes proches. Fond continu sans voix ni musique.' },
    ],
  },
  actions: {
    newVoice: [
      { label: 'Écrire une intro', message: 'Aide-moi à écrire une accroche de voix off de 5 secondes. Demande-moi le sujet et le ton avant de proposer le texte.' },
      { label: 'Créer une réplique', message: 'Aide-moi à écrire une réplique courte et naturelle. Demande-moi qui parle, à qui et ce qui se joue dans la scène.' },
    ],
    voice: [
      { label: 'Raccourcir', message: 'Raccourcis mon texte de moitié en gardant son sens et son ton. Propose uniquement les mots à prononcer.' },
      { label: 'Plus naturel', message: 'Rends ma voix off plus naturelle à l’oral, sans changer le sens. Garde uniquement les mots à prononcer.' },
      { label: 'En anglais', message: 'Adapte cette réplique en anglais parlé naturel. Garde son intention et un rythme proche. Écris uniquement les mots à prononcer.' },
    ],
    music: [
      { label: 'Accompagner une voix', message: 'Prépare une direction musicale instrumentale pour accompagner une narration. Laisse la voix au premier plan, sans chant.' },
      { label: 'Créer une montée', message: 'Propose une progression instrumentale avec une montée de tension puis un arrêt net, sur la durée choisie.' },
    ],
    lyrics: [
      { label: 'Écrire les paroles', message: 'Aide-moi à écrire des paroles originales qui suivent la direction musicale. Demande-moi le thème et la langue si je ne les ai pas précisés. Garde mes vers déjà écrits.' },
      { label: 'Créer un refrain', message: 'Propose un refrain court et mémorable qui complète mes paroles sur cette musique. Conserve les couplets.' },
    ],
    song: [
      { label: 'Choisir un style', message: 'Aide-moi à définir le genre musical, les instruments et le timbre de la voix. Conserve les paroles.' },
      { label: 'Porter le refrain', message: 'Donne au refrain une couleur mémorable en jouant sur la voix, les harmonies et les instruments. Conserve les paroles.' },
    ],
    sfx: [
      { label: 'Préciser le son', message: 'Aide-moi à décrire un bruitage isolé. Précise la matière, la distance et la résonance, sans musique, dialogue ou chant.' },
      { label: 'Caler le rythme', message: 'Découpe le son en attaque, mouvement puis fin sur la durée choisie, sans musique ni voix.' },
    ],
    ambience: [
      { label: 'Planter le décor', message: 'Propose un fond sonore continu avec des détails au loin et au premier plan. Sans musique ni dialogue.' },
      { label: 'Rendre plus discret', message: 'Crée une ambiance subtile sous une voix off, avec peu de variations. Aucune voix ni musique dans le son généré.' },
    ],
  },
};
const en: Guide = {
  miloTarget: 'Write with Milo', songStyle: 'Style',
  hints: {
    voice: 'Write the exact words to speak in your chosen language.',
    music: 'Describe the instruments, rhythm and progression. This track is instrumental.',
    song: 'Describe the style, instruments and singing voice in at least 10 characters.',
    sfx: 'What happens first and last? Include the material and how close it sounds.',
    ambience: 'Where are we? Describe the background and how the little details change.',
  },
  moods: audioMoodLabels.en,
  examples: {
    voice: [
      { label: 'Dialogue', text: 'See that light at the end of the platform? When it goes out, we run.' },
      { label: 'Narration', text: 'At dawn, while the city is still asleep, Lina slips on her gloves and glides across the ice.' },
    ],
    music: [
      { label: 'Felt piano', alternate: 'Soft felt piano and muted bass, a subtle steady pulse. End on a delicate sustained note.', text: 'Soft felt piano and muted bass, a subtle steady pulse with space for narration. End on a delicate sustained note. No vocals.', bpm: 90, mood: 'documentary', intensity: 'subtle' },
      { label: 'Chase scene', alternate: 'Syncopated bass and tight drums, rising tension, a brief pause then a final burst of speed. Hard stop.', text: 'Syncopated bass and tight drums, rising tension, a brief pause then a final burst of speed. Hard stop. No vocals.', bpm: 150, mood: 'tense', intensity: 'intense' },
    ],
    song: [
      { label: 'Night pop', alternate: 'Electronic pop, airy chorus. Analog synths over a dancing bass line.', text: 'Electronic pop, intimate low voice, airy two-part chorus. Analog synths over a dancing bass line.', lyrics: 'Rooftops dancing under our feet\nDawn can wait for one more beat\n\nRun, run into the blue\nThe sky holds on to you' },
      { label: 'Acoustic folk', alternate: 'Intimate acoustic folk. Fingerpicked guitar, warm gentle build into the chorus.', text: 'Intimate acoustic folk. Fingerpicked guitar, warm gentle voice, soft backing vocals in the chorus.', lyrics: 'Left my key on the old piano\nFollowed the boats into the shallows\n\nTake me back to shore\nLet me sing once more' },
    ],
    sfx: [
      { label: 'Metal impact', text: 'A heavy latch slams shut in close-up. Brief metallic vibrations echo down a stone corridor, then silence. No music, dialogue or singing.', durationSec: 3 },
      { label: 'Quick transition', text: 'An object cuts through the air from left to right with a brief whoosh, then a sharp click and silence. No music or voices.', durationSec: 3 },
      { label: 'Steps in snow', text: 'Three close footsteps in frozen snow. Sharp crunches underfoot, the last step fading away. No music or voices.', durationSec: 5 },
    ],
    ambience: [
      { label: 'Night train', text: 'A light breeze on a deserted station platform. A steady electrical hum, a distant train approaches and recedes. No voices or music.' },
      { label: 'Forest rain', text: 'Steady rain on leaves, branches swaying and occasional drops close by. Continuous background with no voices or music.' },
    ],
  },
  actions: {
    newVoice: [
      { label: 'Write an intro', message: 'Help me open a voice-over in five seconds. Ask about my subject and tone before suggesting the words.' },
      { label: 'Write a line', message: 'Help me write a short, natural line. Ask who is speaking, who is listening and what is happening.' },
    ],
    voice: [
      { label: 'Shorten', message: 'Shorten my script by half while keeping its meaning and tone. Write only the spoken words.' },
      { label: 'More natural', message: 'Make this sound more natural when spoken without changing the meaning. Write only the spoken words.' },
      { label: 'In English', message: 'Adapt this line to natural spoken English with similar timing and intent. Include only spoken words.' },
    ],
    music: [
      { label: 'Under narration', message: 'Create a direction for an instrumental score that leaves space for a narrator. No vocals.' },
      { label: 'Build tension', message: 'Suggest an instrumental build with rising tension and a hard stop, timed to my selected duration.' },
    ],
    lyrics: [
      { label: 'Write lyrics', message: 'Help me write original lyrics that fit the musical direction. Ask for the subject and language if missing. Keep any lines I have written.' },
      { label: 'Add a chorus', message: 'Write a short memorable chorus that fits the music and my lyrics. Keep the verses.' },
    ],
    song: [
      { label: 'Find a style', message: 'Help me choose a genre, instruments and vocal tone. Leave my lyrics unchanged.' },
      { label: 'Lift the chorus', message: 'Make the chorus stand out with vocal texture, harmonies and instruments. Leave the lyrics unchanged.' },
    ],
    sfx: [
      { label: 'Define the sound', message: 'Describe a single sound effect, including its material, distance and resonance. No music, dialogue or singing.' },
      { label: 'Time the sound', message: 'Time the attack, movement and tail to my chosen duration. No music or voices.' },
    ],
    ambience: [
      { label: 'Set the scene', message: 'Describe a continuous background with distant and near details. No music or dialogue.' },
      { label: 'Make it subtle', message: 'Design subtle, steady room tone for use under narration. Generate no voices or music.' },
    ],
  },
};
const es: Guide = {
  miloTarget: 'Escribir con Milo', songStyle: 'Estilo',
  hints: {
    voice: 'Escribe las palabras exactas en el idioma que quieres escuchar.',
    music: 'Describe los instrumentos, el ritmo y la progresión. La pista será instrumental.',
    song: 'Describe el estilo, los instrumentos y la voz en 10 caracteres o más.',
    sfx: '¿Qué se oye al principio y al final? Indica el material y la distancia.',
    ambience: '¿Dónde estamos? Describe el sonido de fondo y los detalles que van cambiando.',
  },
  moods: audioMoodLabels.es,
  examples: {
    voice: [
      { label: 'Diálogo', text: '¿Ves la luz al final del andén? Cuando se apague, corremos.' },
      { label: 'Narración', text: 'Al amanecer, mientras la ciudad duerme, Lina se pone los guantes y se desliza sobre el hielo.' },
    ],
    music: [
      { label: 'Piano suave', alternate: 'Piano suave y bajo discreto, un pulso constante. Final delicado con una nota sostenida.', text: 'Piano suave y bajo discreto, un pulso constante que deja espacio para la narración. Final delicado con una nota sostenida. Sin voces.', bpm: 90, mood: 'documentary', intensity: 'subtle' },
      { label: 'Persecución', alternate: 'Bajo sincopado y percusión seca. Tensión creciente con una breve pausa antes de la aceleración final. Corte seco.', text: 'Bajo sincopado y percusión seca. Tensión creciente con una breve pausa antes de la aceleración final. Corte seco. Sin voces.', bpm: 150, mood: 'tense', intensity: 'intense' },
    ],
    song: [
      { label: 'Pop nocturno', alternate: 'Pop electrónico, estribillo aéreo. Sintetizadores analógicos y bajo bailable.', text: 'Pop electrónico, voz grave y cercana, estribillo aéreo a dos voces. Sintetizadores analógicos y bajo bailable.', lyrics: 'Los tejados vuelan bajo nuestros pies\nQue espere el día, empieza otra vez\n\nCorre, corre hasta el amanecer\nEl cielo nos vuelve a ver' },
      { label: 'Folk acústico', alternate: 'Folk acústico íntimo. Arpegios de guitarra, una ligera subida en el estribillo.', text: 'Folk acústico íntimo. Arpegios de guitarra, voz cálida y suave, coros ligeros en el estribillo.', lyrics: 'Dejé la llave en el piano\nSeguí los barcos del verano\n\nLlévame al mar\nQue quiero volver a cantar' },
    ],
    sfx: [
      { label: 'Impacto metálico', text: 'Un cerrojo pesado se cierra de golpe en primer plano. Una vibración metálica breve resuena por un pasillo de piedra. Silencio. Sin música, diálogo ni canto.', durationSec: 3 },
      { label: 'Transición rápida', text: 'Un objeto corta el aire de izquierda a derecha, un soplo breve seguido de un clic seco y silencio. Sin música ni voces.', durationSec: 3 },
      { label: 'Pasos en la nieve', text: 'Tres pasos cercanos en la nieve helada, crujidos bajo las botas, el último paso se aleja. Sin música ni voces.', durationSec: 5 },
    ],
    ambience: [
      { label: 'Andén nocturno', text: 'Brisa ligera en un andén desierto. Zumbido eléctrico continuo y un tren lejano que se acerca y se aleja. Sin voces ni música.' },
      { label: 'Lluvia en el bosque', text: 'Lluvia fina y regular sobre las hojas, ramas que se mueven y gotas cercanas. Fondo continuo sin voces ni música.' },
    ],
  },
  actions: {
    newVoice: [
      { label: 'Escribir una intro', message: 'Ayúdame a empezar una voz en off de cinco segundos. Pregúntame por el tema y el tono antes de proponer un texto.' },
      { label: 'Crear una frase', message: 'Ayúdame a escribir una frase corta y natural. Pregúntame quién habla, a quién y qué ocurre en la escena.' },
    ],
    voice: [
      { label: 'Acortar', message: 'Acorta el guion a la mitad sin cambiar el sentido ni el tono. Propón solo las palabras que se dirán.' },
      { label: 'Más natural', message: 'Haz que la voz en off suene más natural sin cambiar el sentido. Incluye solo las palabras que se dirán.' },
      { label: 'En inglés', message: 'Adapta la frase al inglés hablado natural. Conserva la intención y un ritmo similar. Solo las palabras que se dirán.' },
    ],
    music: [
      { label: 'Bajo una narración', message: 'Crea una dirección instrumental para acompañar una narración. Deja espacio para la voz, sin canto.' },
      { label: 'Crear tensión', message: 'Propón una progresión instrumental con tensión creciente y un corte seco, ajustada a la duración elegida.' },
    ],
    lyrics: [
      { label: 'Escribir la letra', message: 'Ayúdame a escribir una letra original que siga la dirección musical. Pregúntame por el tema y el idioma si faltan. Conserva los versos que ya he escrito.' },
      { label: 'Crear un estribillo', message: 'Escribe un estribillo breve y memorable que encaje con mi letra y la música. Conserva las estrofas.' },
    ],
    song: [
      { label: 'Elegir estilo', message: 'Ayúdame a definir el género, los instrumentos y el timbre vocal. Conserva la letra.' },
      { label: 'Realzar el estribillo', message: 'Dale carácter al estribillo con la voz, las armonías y los instrumentos. Conserva la letra.' },
    ],
    sfx: [
      { label: 'Precisar el sonido', message: 'Describe un efecto aislado con su material, distancia y resonancia. Sin música, diálogo ni canto.' },
      { label: 'Ajustar el ritmo', message: 'Divide el sonido en ataque, movimiento y final según la duración elegida. Sin música ni voces.' },
    ],
    ambience: [
      { label: 'Crear un ambiente', message: 'Propón un fondo continuo con detalles lejanos y cercanos. Sin música ni diálogo.' },
      { label: 'Más sutil', message: 'Crea un ambiente sutil y estable para acompañar una narración. Sin voces ni música en el sonido generado.' },
    ],
  },
};

const zh: Guide = {
  miloTarget: '让 Milo 帮写', songStyle: '风格',
  hints: {
    voice: '用您想要的语言写下需要念出的原话。',
    music: '描述乐器、节奏和起伏。此音轨为纯器乐。',
    song: '描述风格、乐器和演唱人声，至少 10 个字符。',
    sfx: '开头和结尾分别听到什么？请说明材质和远近。',
    ambience: '这是哪里？描述背景声以及细节如何变化。',
  },
  moods: audioMoodLabels.zh,
  examples: {
    voice: [
      { label: '对白', text: '看到站台尽头那盏灯了吗？它一灭，我们就跑。' },
      { label: '旁白', text: '天刚破晓，城市还在沉睡，林娜戴上手套，在冰面上滑了出去。' },
    ],
    music: [
      { label: '柔音钢琴', alternate: '柔和的毡锤钢琴配低沉贝斯，节奏轻缓而稳定。以一个细腻的长音收尾。', text: '柔和的毡锤钢琴配低沉贝斯，节奏轻缓而稳定，为旁白留出空间。以一个细腻的长音收尾。无人声。', bpm: 90, mood: 'documentary', intensity: 'subtle' },
      { label: '追逐戏', alternate: '切分贝斯与紧实鼓点，张力层层递增，短暂停顿后最后一次加速。戛然而止。', text: '切分贝斯与紧实鼓点，张力层层递增，短暂停顿后最后一次加速。戛然而止。无人声。', bpm: 150, mood: 'tense', intensity: 'intense' },
    ],
    song: [
      { label: '夜色流行', alternate: '电子流行，副歌空灵。模拟合成器叠加律动贝斯线。', text: '电子流行，低沉贴耳的人声，空灵的二声部副歌。模拟合成器叠加律动贝斯线。', lyrics: '屋顶在脚下轻轻起舞\n黎明再等一个节拍\n\n跑吧跑向那片蓝\n天空会把你托起来' },
      { label: '原声民谣', alternate: '私密感的原声民谣。指弹吉他，温暖而缓缓推向副歌。', text: '私密感的原声民谣。指弹吉他，温暖轻柔的人声，副歌加入轻声和声。', lyrics: '钥匙留在旧钢琴上\n跟着小船走向浅滩\n\n带我回到岸边\n让我再唱一遍' },
    ],
    sfx: [
      { label: '金属撞击', text: '近景中沉重的门闩砰然扣上。短促的金属震颤沿石廊回荡，随后归于寂静。无音乐、对白或歌唱。', durationSec: 3 },
      { label: '快速转场', text: '物体从左向右划破空气，发出短促的呼啸，接着一声清脆的咔嗒，然后安静。无音乐、无人声。', durationSec: 3 },
      { label: '雪地脚步', text: '冻雪上三步近距离的脚步声，鞋底踩出清脆的嘎吱声，最后一步渐渐远去。无音乐、无人声。', durationSec: 5 },
    ],
    ambience: [
      { label: '夜间站台', text: '空无一人的车站月台上微风轻拂。电流持续嗡鸣，远处列车驶近又远去。无人声、无音乐。' },
      { label: '林间雨声', text: '细雨稳定地落在树叶上，枝条轻摇，偶有水滴近在耳边。连续的背景声，无人声、无音乐。' },
    ],
  },
  actions: {
    newVoice: [
      { label: '写开场白', message: '帮我写一段五秒钟的旁白开场。先询问主题和语气，再给出文字。' },
      { label: '写一句台词', message: '帮我写一句简短自然的台词。先问清楚谁在说、对谁说、正在发生什么。' },
    ],
    voice: [
      { label: '缩短', message: '在保留意思和语气的前提下，把我的脚本缩短一半。只写需要念出的文字。' },
      { label: '更口语化', message: '在不改变意思的前提下，让这段旁白念起来更自然。只写需要念出的文字。' },
      { label: '改成英文', message: '把这句台词改写成自然的英语口语，时长和意图相近。只写需要念出的文字。' },
    ],
    music: [
      { label: '旁白配乐', message: '请写一份纯器乐配乐方向，为旁白留出空间。不要人声。' },
      { label: '营造张力', message: '请按我选择的时长，建议一段张力递增并戛然而止的器乐推进。' },
    ],
    lyrics: [
      { label: '写歌词', message: '帮我写符合音乐方向的原创歌词。如缺少主题和语言请向我询问。保留我已经写好的句子。' },
      { label: '加副歌', message: '写一段简短好记、契合音乐和现有歌词的副歌。保留主歌。' },
    ],
    song: [
      { label: '找风格', message: '帮我选择曲风、乐器和人声音色。不要改动歌词。' },
      { label: '突出副歌', message: '用人声质感、和声与乐器让副歌更出彩。不要改动歌词。' },
    ],
    sfx: [
      { label: '细化声音', message: '请描述一个单独的音效，包括材质、远近和共鸣。不要音乐、对白或歌唱。' },
      { label: '编排节奏', message: '请按我选择的时长安排起音、动作和尾音。不要音乐或人声。' },
    ],
    ambience: [
      { label: '铺设场景', message: '请描述一段连续的背景声，包含远处和近处的细节。不要音乐或对白。' },
      { label: '更低调', message: '请设计一段适合垫在旁白下的轻微而稳定的环境底噪。生成内容不含人声或音乐。' },
    ],
  },
};

export function audioCreationGuide(locale: string): Guide {
  return locale.startsWith('fr') ? fr : locale.startsWith('es') ? es : locale.startsWith('zh') ? zh : en;
}
