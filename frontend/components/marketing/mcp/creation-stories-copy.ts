import type { AppLocale } from '@/i18n/locales';

type Pair = readonly [string, string];

type StoryCopy = {
  title: string;
  end: string;
  body: string;
  choices: Pair;
  variants: string;
  play: string;
  make: string;
  copy: string;
  copied: string;
  close: string;
  promptLabel: string;
  prompt: Pair;
  sourceNote: string;
  foot: string;
  shot: string;
  refs: string;
  refNames: readonly [string, string, string];
  connect: string;
  go: string;
  bridge: string;
  bridgeLink: string;
};

const copy: Record<AppLocale, StoryCopy> = {
  en: {
    bridge: "See how the same three Keyvo clips became two edits in Codex. Editing tools depend on your assistant.",
    bridgeLink: "Compare the openings",
    copied: "Copied",
    close: "Close",
    title: "One film,",
    end: "two openings.",
    connect: "Codex guide",
    refNames: [
      "A scooter overtakes a sports car",
      "Skateboarder above the bowl",
      "A folded fox escapes a portrait"
    ],
    go: "Set up Codex",
    body: "Pick a direction to see how we edited the film in Codex. Both cuts use the same Keyvo footage, so the second edit used no extra generation credits.",
    choices: [
      "Show me the drivers first.",
      "Start in the middle of the race."
    ],
    variants: "Choose a direction to play that edit",
    make: "See the prompt",
    copy: "Copy prompt",
    foot: "Original films and prompts",
    refs: "references",
    play: "Play the edit",
    shot: "View film and prompt",
    sourceNote: "The clips were generated in Keyvo. We cut them locally in Codex using FFmpeg and the original audio.",
    promptLabel: "Try this with your own footage",
    prompt: [
      "Cut these three files into a 10-second film. Open on the rider’s glance. Match the bubble to the starting light, then the scooter wheel to the skateboard. Cut from the jump to the portrait and finish on the paper fox. Keep the original sound with short audio crossfades. Export a 16:9 MP4. Use only these files and do not generate new media.",
      "Cut an 8-second film from the three attached clips. Start in the middle of the race, low to the track. Match the scooter wheel to the skateboard, then the red board to the paper fox. Keep the original sound with short audio crossfades. Export a 16:9 MP4. Use only these files and do not generate new media."
    ]
  },
  fr: {
    bridge: "Comparez deux montages réalisés dans Codex à partir des mêmes prises Keyvo. Les outils de montage dépendent de votre assistant.",
    bridgeLink: "Comparer les deux débuts",
    copied: "Consigne copiée",
    close: "Fermer",
    title: "Un film,",
    end: "deux départs.",
    connect: "Guide Codex",
    refNames: [
      "Un scooter double une voiture de course",
      "Le skateur au-dessus du bowl",
      "Un renard de papier sort du portrait"
    ],
    go: "Configurer Codex",
    body: "Choisissez une consigne pour voir le montage réalisé dans Codex. Les deux versions réutilisent les mêmes prises Keyvo, sans frais de génération supplémentaires.",
    choices: [
      "Montre-moi les pilotes d’abord.",
      "Commence en pleine course."
    ],
    variants: "Choisissez la consigne pour lire le montage correspondant",
    make: "Voir la consigne",
    copy: "Copier la consigne",
    foot: "Films et prompts d’origine",
    refs: "références",
    play: "Lire le montage",
    shot: "Voir le film et le prompt",
    sourceNote: "Les clips ont été générés dans Keyvo. Nous les avons montés localement dans Codex avec FFmpeg et le son des prises.",
    promptLabel: "À essayer avec vos propres fichiers",
    prompt: [
      "Monte les trois fichiers joints en un film de 10 secondes. Commence par le regard de la pilote. Raccorde la bulle au feu de départ, puis la roue du scooter aux roues du skate. Coupe en plein saut vers le portrait et termine sur le renard de papier. Conserve les sons des prises et atténue les transitions. Exporte un MP4 en 16:9. Utilise uniquement ces fichiers, sans nouvelle génération.",
      "Avec les trois vidéos jointes, fais un montage de 8 secondes. Ouvre en pleine course, au ras de la piste. Raccorde la roue du scooter au skate et la planche rouge au renard de papier. Conserve les sons des prises et atténue les transitions. Exporte un MP4 en 16:9. Utilise uniquement ces fichiers, sans nouvelle génération."
    ]
  },
  es: {
    bridge: "Compara dos montajes realizados en Codex con los mismos clips de Keyvo. Las herramientas de edición dependen de tu asistente.",
    bridgeLink: "Comparar los dos inicios",
    copied: "Instrucción copiada",
    close: "Cerrar",
    title: "Una película,",
    end: "dos inicios.",
    connect: "Guía de Codex",
    refNames: [
      "Una moto adelanta a un auto deportivo",
      "El monopatín en el aire",
      "Un zorro de papel sale del retrato"
    ],
    go: "Configurar Codex",
    body: "Elige una instrucción para ver el montaje realizado en Codex. Las dos versiones reutilizan las mismas tomas de Keyvo, sin gastar más créditos de generación.",
    choices: [
      "Enséñame primero a los pilotos.",
      "Empieza en plena carrera."
    ],
    variants: "Elige una instrucción para reproducir el montaje",
    make: "Ver la instrucción",
    copy: "Copiar instrucción",
    foot: "Videos y prompts originales",
    refs: "referencias",
    play: "Reproducir el montaje",
    shot: "Ver el video y el prompt",
    sourceNote: "Los clips se generaron en Keyvo. Los montamos localmente en Codex con FFmpeg y el sonido original.",
    promptLabel: "Pruébalo con tus archivos",
    prompt: [
      "Monta los tres archivos adjuntos en un video de 10 segundos. Abre con la mirada de la piloto. Pasa de la burbuja al semáforo de salida y luego de la rueda de la moto al monopatín. Corta en pleno salto hacia el retrato y termina con el zorro de papel. Mantén el sonido original con fundidos breves. Exporta un MP4 en 16:9. Usa solo estos archivos y no generes nada nuevo.",
      "Monta un video de 8 segundos con los tres clips adjuntos. Empieza en plena carrera a ras de pista. Pasa de la rueda de la moto al monopatín y de la tabla roja al zorro de papel. Mantén el sonido original con fundidos breves. Exporta un MP4 en 16:9. Usa solo estos archivos y no generes nada nuevo."
    ]
  },
  zh: {
    bridge: "看看同样的三段 Keyvo 素材如何在 Codex 中剪成两个版本。剪辑工具取决于你使用的助手。",
    bridgeLink: "对比两种开场",
    copied: "已复制",
    close: "关闭",
    title: "一部影片，",
    end: "两种开场。",
    connect: "Codex 指南",
    refNames: [
      "摩托车超过跑车",
      "滑手腾空越过碗池",
      "纸狐狸从肖像中跃出"
    ],
    go: "配置 Codex",
    body: "选择一个方向，查看我们如何在 Codex 中剪辑这部影片。两个版本使用同一批 Keyvo 素材，第二次剪辑没有消耗额外的生成积分。",
    choices: [
      "先让我看到车手。",
      "从比赛中段开始。"
    ],
    variants: "选择一个方向，播放对应的剪辑",
    make: "查看提示词",
    copy: "复制提示词",
    foot: "原始影片与提示词",
    refs: "个参考素材",
    play: "播放剪辑",
    shot: "查看影片与提示词",
    sourceNote: "这些片段在 Keyvo 中生成。我们在 Codex 里用 FFmpeg 在本地剪辑，并保留原始声音。",
    promptLabel: "用你自己的素材试试",
    prompt: [
      "把这三个文件剪成一支 10 秒的影片。从车手的眼神开场。用气泡匹配发车灯，再用摩托车车轮匹配滑板。从腾空瞬间切到肖像，最后以纸狐狸收尾。保留原始声音，音频做短暂的交叉淡化。导出 16:9 的 MP4。只使用这些文件，不要生成新素材。",
      "用附件中的三段视频剪一支 8 秒的影片。从比赛中段贴着赛道开场。用摩托车车轮匹配滑板，再用红色板面匹配纸狐狸。保留原始声音，音频做短暂的交叉淡化。导出 16:9 的 MP4。只使用这些文件，不要生成新素材。"
    ]
  }
};

export function getCreationStoriesCopy(locale: AppLocale) {
  return copy[locale];
}

export type { StoryCopy };
