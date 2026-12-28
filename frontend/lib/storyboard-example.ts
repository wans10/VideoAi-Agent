// Original editorial stills, shared by the public walkthrough and the empty editor.
// An explicit export can send this public reference to Create. The sample
// has no private job identity and never appears in the owner's board history.
import { storyboardSampleSheet } from './storyboard-sample-sheet';
export { HIGH_TIDE_SHEET } from './storyboard-sample-sheet';

const SCENE = {
  en: {
    title: 'High Tide',
    subject: 'A courier in a yellow raincoat races for the last train through a flooded station. A giant manta ray glides above her.',
    notes: 'Art Deco station, teal skylight and amber lamps. Keep her red backpack and wet, cropped hair consistent.',
    shots: [
      ['Low angle', 'She looks up. Something huge blocks the light.'],
      ['Wide shot', 'The courier runs across the flooded station.'],
      ['Tracking', 'Keep pace with her as the last train pulls away.'],
      ['Close-up', 'Her eyes lock on an open door.'],
      ['Insert', 'Her boots hit the water, sending spray up the platform.'],
      ['Insert', 'She grabs the brass rail with one hand.'],
      ['Side view', 'She swings aboard just as the doors close.'],
      ['Through glass', 'Inside the carriage, she watches the manta glide past.'],
    ],
  },
  fr: {
    title: 'Marée haute',
    subject: 'Une coursière en ciré jaune traverse une gare inondée pour attraper le dernier train. Une raie manta géante plane au-dessus d’elle.',
    notes: 'Gare Art déco, verrière turquoise et lampes ambrées. Garder son sac à dos rouge et ses cheveux courts trempés.',
    shots: [
      ['Contre-plongée', 'Elle lève les yeux. Une ombre immense masque la lumière.'],
      ['Plan large', 'La coursière traverse la gare inondée en courant.'],
      ['Travelling', 'On la suit de profil le long du train qui démarre.'],
      ['Gros plan', 'Son regard accroche une porte ouverte.'],
      ['Insert', 'Ses bottes soulèvent des gerbes d’eau sur le quai.'],
      ['Insert', 'Sa main se referme sur la barre en laiton.'],
      ['De profil', 'Elle saute dans le train juste avant la fermeture des portes.'],
      ['À travers la vitre', 'À bord, elle suit des yeux la raie manta qui passe.'],
    ],
  },
  es: {
    title: 'Marea alta',
    subject: 'Una mensajera con un impermeable amarillo cruza una estación inundada para alcanzar el último tren. Una mantarraya gigante planea sobre ella.',
    notes: 'Estación art déco, tragaluz turquesa y lámparas ámbar. Mantener la mochila roja y el pelo corto y mojado.',
    shots: [
      ['Contrapicado', 'Ella mira hacia arriba. Una sombra inmensa tapa la luz.'],
      ['Plano general', 'La mensajera corre por la estación inundada.'],
      ['Travelling', 'La seguimos de perfil mientras arranca el tren.'],
      ['Primer plano', 'Su mirada se fija en una puerta abierta.'],
      ['Detalle', 'Sus botas levantan agua al golpear el andén.'],
      ['Detalle', 'Su mano se aferra a la barra de latón.'],
      ['De perfil', 'Sube de un salto justo antes de que se cierren las puertas.'],
      ['Tras el cristal', 'Ya en el tren, ve pasar la mantarraya.'],
    ],
  },
  zh: {
    title: '涨潮',
    subject: '一名身穿黄色雨衣的快递员冲过积水的车站，去赶末班列车。一条巨大的蝠鲼从她头顶滑过。',
    notes: '装饰艺术风格车站，青绿色天窗与琥珀色灯光。保持她的红色背包和打湿的短发一致。',
    shots: [
      ['低角度', '她抬头看去，一个庞然大物挡住了光。'],
      ['全景', '快递员跑过积水的车站。'],
      ['跟拍', '末班车启动时，镜头紧跟着她。'],
      ['近景', '她的目光锁定一扇敞开的车门。'],
      ['插入特写', '靴子踏进水里，水花溅向站台深处。'],
      ['插入特写', '她一手抓住黄铜扶杆。'],
      ['侧面', '车门关闭的瞬间，她纵身跃上车。'],
      ['透过车窗', '车厢内，她看着蝠鲼从窗外滑过。'],
    ],
  },
} as const;

const RESCUE = {
  en: [['Reverse angle', 'A conductor leans out of the train and reaches back for the courier.'],
    ['Wide shot', 'The conductor grips her wrist and pulls her up from the flooded platform.']],
  fr: [['Contrechamp', 'Le contrôleur se penche hors du train et tend la main à la coursière.'],
    ['Plan large', 'Le contrôleur la saisit par le poignet et la hisse à bord depuis le quai inondé.']],
  es: [['Contraplano', 'El revisor se asoma por la puerta del tren y le tiende la mano a la mensajera.'],
    ['Plano general', 'El revisor la sujeta por la muñeca y la ayuda a subir desde el andén inundado.']],
  zh: [['反打', '列车员从车门探出身，向快递员伸出手。'],
    ['全景', '列车员抓住她的手腕，把她从积水的站台拉上车。']],
} as const;

const SEQUEL = {
  en: {
    key: { title: 'The key', subject: 'On the last train, a conductor gives the courier a key shaped like the manta ray.',
      notes: 'Inside a vintage railway carriage. Keep the red seats, the amber overhead lights, the wet windows and the aisle between the two figures visible.', beats: [
      ['Two-shot', 'The soaked courier stops in the aisle. The conductor leans in.'],
      ['Over her shoulder', 'He holds up a brass key in the shape of the ray.'],
      ['Reverse angle', 'A flicker of recognition crosses her face. She nods.'],
      ['Insert', 'The conductor releases the key into her fingers.'],
      ['Tracking', 'She races down the aisle, leaving him behind.'],
      ['At the controls', 'She slides the brass key into the lock beside the controls.'],
    ] },
    gate: { title: 'Open water', subject: 'The courier throws the switch. The train and the manta ray escape through the floodgates.',
      notes: 'In the cab, then outside on the ocean viaduct. Keep the brass controls and the arc of the track as the storm gives way to sunlight.', beats: [
      ['In the cab', 'She grips the brass lever and pulls it back.'],
      ['Overhead', 'The points slide across the wet rails. The train changes course.'],
      ['Wide shot', 'The train crosses the viaduct. The ray soars beside it.'],
      ['Point of view', 'The gates swing apart to reveal the open sea.'],
      ['Reaction', 'Warm light washes over her face as she smiles at the ray.'],
      ['Aerial', 'The ray banks out over the ocean. The train follows the curve of the bridge.'],
    ] },
  },
  fr: {
    key: { title: 'La clé', subject: 'Dans le dernier train, le contrôleur remet à la coursière une clé en forme de raie manta.',
      notes: 'Dans une voiture ancienne, garder les sièges rouges, les plafonniers ambrés, la pluie aux vitres et l’allée entre les deux personnages.', beats: [
      ['Plan à deux', 'La coursière trempée s’arrête dans l’allée. Le contrôleur se penche vers elle.'],
      ['Par-dessus l’épaule', 'Il lève une clé de laiton qui a la forme de la raie.'],
      ['Contrechamp', 'Elle reconnaît la silhouette et acquiesce.'],
      ['Insert', 'Le contrôleur lâche la clé entre ses doigts.'],
      ['Travelling', 'Elle file le long du couloir en le laissant derrière elle.'],
      ['Aux commandes', 'Elle introduit la clé dans la serrure du poste de conduite.'],
    ] },
    gate: { title: 'Le large', subject: 'La coursière actionne le levier. Le train et la raie manta s’échappent par les portes du barrage.',
      notes: 'En cabine puis sur le viaduc en pleine mer. Conserver les commandes de laiton et la courbe des rails quand le soleil perce les nuages.', beats: [
      ['En cabine', 'Elle saisit le levier de laiton et le tire vers elle.'],
      ['Vue du dessus', 'L’aiguille glisse sur les rails mouillés. Le train change de voie.'],
      ['Plan large', 'Le train traverse le viaduc. La raie le survole.'],
      ['Plan subjectif', 'Les deux battants s’ouvrent sur le large.'],
      ['Réaction', 'La lumière dore son visage. Elle sourit à la raie.'],
      ['Vue aérienne', 'La raie vire vers le large. Le train suit la courbe du pont.'],
    ] },
  },
  es: {
    key: { title: 'La llave', subject: 'En el último tren, el revisor le da a la mensajera una llave en forma de mantarraya.',
      notes: 'Dentro de un vagón antiguo. Mantén los asientos rojos, las lámparas de luz ámbar, las ventanas mojadas y el pasillo que separa a los dos personajes.', beats: [
      ['Plano de dos', 'La mensajera se detiene empapada en el pasillo. El revisor se acerca.'],
      ['Sobre el hombro', 'Él levanta una llave de latón con la silueta de la mantarraya.'],
      ['Contraplano', 'Ella reconoce la silueta y asiente.'],
      ['Detalle', 'El revisor deja la llave entre sus dedos.'],
      ['Travelling', 'Ella corre por el pasillo y lo deja atrás.'],
      ['En los mandos', 'Mete la llave en la cerradura de la cabina.'],
    ] },
    gate: { title: 'Mar abierto', subject: 'La mensajera tira de la palanca. El tren y la mantarraya escapan por las compuertas.',
      notes: 'En la cabina y luego en el viaducto sobre el mar. Mantén los mandos de latón y la curva de los rieles al salir el sol tras la tormenta.', beats: [
      ['En la cabina', 'Agarra la palanca de latón y tira hacia ella.'],
      ['Plano cenital', 'La aguja se desliza sobre los rieles mojados. El tren cambia de vía.'],
      ['Plano general', 'El tren cruza el viaducto. La mantarraya vuela a su lado.'],
      ['Plano subjetivo', 'Las compuertas se abren al mar.'],
      ['Reacción', 'Una luz cálida ilumina su rostro. Le sonríe a la mantarraya.'],
      ['Plano aéreo', 'La mantarraya gira hacia el océano. El tren sigue la curva del puente.'],
    ] },
  },
  zh: {
    key: { title: '钥匙', subject: '末班列车上，列车员把一把蝠鲼形状的钥匙交给快递员。',
      notes: '复古火车车厢内。保留红色座椅、琥珀色顶灯、湿漉漉的车窗，以及两人之间的过道。', beats: [
      ['双人镜头', '浑身湿透的快递员停在过道里，列车员俯身靠近。'],
      ['过肩镜头', '他举起一把蝠鲼形状的黄铜钥匙。'],
      ['反打', '她神色一动，认出了什么，点了点头。'],
      ['插入特写', '列车员把钥匙放进她手中。'],
      ['跟拍', '她沿着过道奔跑，把他留在身后。'],
      ['操控台前', '她把黄铜钥匙插进操控台旁的锁孔。'],
    ] },
    gate: { title: '驶向大海', subject: '快递员扳动开关，列车与蝠鲼一起冲出闸门。',
      notes: '先在驾驶室，再到海上高架桥外景。风暴转晴时，保留黄铜操纵件和轨道的弧线。', beats: [
      ['驾驶室内', '她握住黄铜拉杆向后拉。'],
      ['俯视', '道岔在湿滑的轨道上移动，列车改变了方向。'],
      ['全景', '列车驶过高架桥，蝠鲼在一旁腾飞。'],
      ['主观视角', '闸门缓缓打开，露出开阔的大海。'],
      ['反应镜头', '暖光洒在她脸上，她对着蝠鲼微笑。'],
      ['航拍', '蝠鲼侧身飞向大洋，列车沿着桥的弧线前行。'],
    ] },
  },
} as const;

export function storyboardExample(locale: string, count = 6, retouched = false, number = 1) {
  const language = locale.split('-')[0];
  const key = language === 'fr' || language === 'es' || language === 'zh' ? language : 'en';
  const scene = SCENE[key];
  const part = number === 2 ? 'key' as const : number === 3 ? 'gate' as const : undefined;
  if (part && count === 6) {
    const continuation = SEQUEL[key][part];
    const { src } = storyboardSampleSheet(6, false, false, part);
    const shots = continuation.beats.map(([label, beat]) => ({
      label, beat, src, position: '50% 50%',
    }));
    return { ...scene, title: continuation.title, subject: continuation.subject, notes: continuation.notes, rescue: false, part,
      shots, directions: shots.map(shot => `${shot.label} — ${shot.beat}`) };
  }
  const rescue = retouched && count === 6;
  const order = count === 4 ? [2, 4, 7, 8] : count === 8 ? [1, 2, 3, 4, 5, 6, 7, 8] : [1, 2, 3, 5, 7, 8];
  const shots = order.map((n, i) => {
    if (rescue && (i === 2 || i === 4)) {
      const [label, beat] = RESCUE[key][i === 2 ? 0 : 1];
      return { src: storyboardSampleSheet(6, false, true).src, position: '50% 50%', label, beat };
    }
    return {
      src: `/assets/tools/atelier-v1/tide-0${n}.webp`,
      position: n === 5 || n === 6 ? '50% 56%' : '50% 18%',
      label: scene.shots[n - 1][0],
      beat: scene.shots[n - 1][1],
    };
  });
  return { ...scene, rescue, part: undefined, shots, directions: shots.map((shot) => `${shot.label} — ${shot.beat}`) };
}

export type StoryboardExample = ReturnType<typeof storyboardExample>;
