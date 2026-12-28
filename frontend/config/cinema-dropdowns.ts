import type { AppLocale } from '@/i18n/locales';
import { getMcpClientActionConfig } from '@/lib/mcp-integration-registry';
import { getToolArtwork } from '@/src/components/tools/toolbox-art';
import { CALIFORNIA_CURSOR_FILM } from './california-cursor-film';
import demos from './home-cinema-demos.json';
import proofs from './model-cinematic-public-proofs.json';
import type { MarketingNavDropdown, MarketingNavItem } from './navigation';

type Dropdowns = Partial<Record<string, MarketingNavDropdown>>;
type Item = MarketingNavItem;
type Column = { title: string; items: Item[] };
export type CinemaPanel = {
  columns: Column[];
  shortcuts: Item[];
  feature: Item & { caption: string };
  install?: { label: string; href: string };
};

const column = (title: string, items: Item[]): Column => ({ title, items });
// A deployment may hide every entry of a group; never render its bare title.
const filled = (columns: Column[]) => columns.filter(({ items }) => items.length);
const section = (menu: MarketingNavDropdown, key: string) =>
  menu.sections?.find(group => group.key === key)?.items ?? [];

// Sort the published roster, never a second catalogue. A new entry always
// has a home in the remainder even before it gets an editorial position.
function take(items: Item[], keys: string[]) {
  const selected = keys.flatMap(key => items.filter(item => item.key === key));
  return [selected, items.filter(item => !keys.includes(item.key))] as const;
}

function toolWithArtwork(item: Item): Item {
  const logo = getToolArtwork(item.key);
  return logo ? { ...item, logo } : item;
}

const cursorPoster = proofs.find(shot => shot.jobId === CALIFORNIA_CURSOR_FILM.jobId)?.display.url
  ?? CALIFORNIA_CURSOR_FILM.poster;

export function withCinemaPanels(menus: Dropdowns, locale: AppLocale, featured: string[]): Dropdowns {
  const t = (en: string, fr: string, es: string, zh: string) => ({ en, fr, es, zh })[locale];
  const result = { ...menus };
  const { models, examples, compare, tools, connect } = menus;
  const guides = models && section(models, 'useCaseGuides');
  const hub = guides?.find(item => item.key === 'all-use-case-guides');
  const shortcuts = guides?.filter(item => item !== hub) ?? [];

  if (models && hub) {
    const [top, other] = take(models.items, featured);
    const [images, video] = take(other, [
      'nano-banana-3', 'gpt-image-2-6-flare', 'gpt-image-2-6-sunburst', 'gpt-image-2-5-flare',
      'flux-3-max', 'flux-3', 'gemini-omni-flash',
    ]);
    result.models = { ...models, panel: {
      columns: [
        column(t('Featured video', 'Vidéo à la une', 'Video destacado', '精选视频模型'), top),
        column(t('More video models', 'Autres modèles vidéo', 'Más modelos de video', '更多视频模型'), video),
        column(t('Image & multimodal', 'Image et multimodal', 'Imagen y multimodal', '图片与多模态'), images),
      ],
      feature: {
        ...hub, logo: '/assets/navigation/one-hand-free-69e13c1b.webp',
        caption: t('Choose by use case', 'Selon votre projet', 'Según tu proyecto', '按用途选择'),
        label: t('Find a model for your shot', 'Quel modèle pour votre plan ?', 'Elige un modelo para tu toma', '为你的镜头找到合适的模型'),
      },
      shortcuts,
    }};
  }

  if (examples) {
    const [extra, more] = take(section(examples, 'moreExamples'), ['hailuo']);
    const [last, first] = take(examples.items.filter(item => item.key !== 'all-examples'), ['ltx']);
    result.examples = { ...examples, panel: {
      columns: filled([
        column(t('Video galleries', 'Galeries vidéo', 'Galerías de video', '视频作品'), [...first, ...extra, ...last]),
        column(t('More galleries', 'Autres galeries', 'Más galerías', '更多作品'), more),
        column(t('Start with a goal', 'Par objectif', 'Por objetivo', '从目标开始'), shortcuts),
      ]),
      feature: {
        key: 'california-pop', href: CALIFORNIA_CURSOR_FILM.watchHref, logo: cursorPoster,
        caption: `${CALIFORNIA_CURSOR_FILM.model} · ${CALIFORNIA_CURSOR_FILM.durationSeconds} s`,
        label: t('Put your product in the spotlight', 'Mettez votre produit en scène', 'Dale protagonismo a tu producto', '让产品成为主角'),
      },
      shortcuts: [],
    }};
  }

  if (compare) {
    const [versions, pairs] = take(compare.items, [
      'kling-v4-vs-kling-v4-5-preview',
      'seedance-2-5-vs-seedance-2-5-flash', 'kling-v4-vs-kling-v4-flash', 'wan-3-vs-wan-3-prime',
      'minimax-h3-vs-minimax-h3-max', 'seedance-2-0-vs-seedance-2-0-fast', 'ltx-2-5-fast-vs-ltx-2-5-pro',
    ]);
    const [best, cases] = take(section(compare, 'useCaseGuides'), ['best-for']);
    const scores = '/benchmarks#scorecards';
    result.compare = { ...compare, panel: {
      columns: filled([
        column(t('Featured comparisons', 'Comparatifs à la une', 'Comparativas destacadas', '热门对比'), pairs),
        column(t('Model versions', 'Versions d’un modèle', 'Versiones del modelo', '同系列版本'), versions),
        column(t('Guides', 'Guides', 'Guías', '指南'), [
          ...section(compare, 'platforms'), ...best,
          { key: 'scoring', href: scores, label: t('How we score models', 'Comment nous notons les modèles', 'Cómo calificamos los modelos', '我们如何为模型评分') },
        ]),
      ]),
      feature: {
        key: 'scores', href: scores, logo: demos.create.cover,
        caption: t('Motion, detail & prompt accuracy', 'Mouvement, détails et respect du prompt', 'Movimiento, detalle y fidelidad al prompt', '运动、细节与提示词还原'),
        label: t('See the video scorecards', 'Voir les notes des modèles vidéo', 'Ver las calificaciones de video', '查看视频模型评分'),
      },
      shortcuts: cases,
    }};
  }

  const character = tools?.items.find(item => item.key === 'character-builder');
  if (tools && character) {
    const [create, edit] = take(tools.items, [
      'video', 'image', 'audio', 'studio', 'character-builder', 'angle', 'motion-transfer',
    ]);
    result.tools = { ...tools, panel: {
      columns: filled([
        column(t('Create', 'Créer', 'Crear', '创作'), [
          ...create.map(toolWithArtwork),
          { key: 'milo', href: '/ai-video-prompt-generator', label: t('Milo prompt assistant', 'Milo, assistant de prompts', 'Milo, asistente de prompts', 'Milo 提示词助手') },
        ]),
        column(t('Edit & enhance', 'Modifier et améliorer', 'Editar y mejorar', '编辑与增强'), edit.map(toolWithArtwork)),
        column(t('Resources', 'Ressources', 'Recursos', '资源'), section(tools, 'resources')),
      ]),
      feature: {
        key: 'cast', href: character.href, caption: character.label, logo: '/assets/navigation/character-studio-aa8b6415.webp',
        label: t('Keep a character across scenes', 'Gardez le même personnage au fil des scènes', 'Usa el mismo personaje en varias escenas', '让同一角色贯穿多个场景'),
      },
      shortcuts: [],
    }};
  }

  const plugin = connect?.items.find(item => item.key === 'chatgpt');
  if (connect && plugin) {
    const [assistants, automation] = take(connect.items, ['chatgpt', 'claude', 'codex', 'openclaw']);
    const client = getMcpClientActionConfig('chatgpt');
    result.connect = { ...connect, panel: {
      columns: [
        column(t('Assistants', 'Assistants', 'Asistentes', 'AI 助手'), assistants),
        column(t('Automation & setup', 'Automatisation et configuration', 'Automatización y configuración', '自动化与设置'), [
          ...automation, ...section(connect, 'connectGuides'),
          { key: 'connections', href: '/account/connections', label: t('Manage connections', 'Gérer mes connexions', 'Administrar conexiones', '管理连接') },
        ]),
      ],
      feature: {
        key: 'plugin', href: plugin.href,
        caption: t('Keyvo for ChatGPT', 'Keyvo pour ChatGPT', 'Keyvo para ChatGPT', 'ChatGPT 版 Keyvo'),
        label: t('How the plugin works', 'Comment fonctionne le plugin ?', 'Cómo funciona el plugin', '插件如何使用'),
      },
      install: client.deepLinkEnabled && client.deepLink
        ? { href: client.deepLink, label: t('Install in ChatGPT', 'Installer dans ChatGPT', 'Instalar en ChatGPT', '在 ChatGPT 中安装') }
        : undefined,
      shortcuts: [],
    }};
  }
  return result;
}
