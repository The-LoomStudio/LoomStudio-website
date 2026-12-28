import { getCollection, type CollectionEntry } from 'astro:content';
import { type SiteLocale } from './i18n';

export type DocEntry = CollectionEntry<'docs'>;
export type DocGroupId = DocEntry['data']['group'];
export type DocAudience = DocEntry['data']['audience'][number];

export interface DocNavLink {
  id: string;
  href: string;
  mdHref?: string;
  label: string;
  description: string;
  group: DocGroupId;
  status: 'ready' | 'draft';
  aiReady: boolean;
  interactive?: boolean;
  external?: boolean;
}

export interface DocNavGroup {
  id: DocGroupId;
  label: string;
  description: string;
  defaultOpen: boolean;
  links: DocNavLink[];
}

export const INTERACTIVE_DOC_IDS = new Set([
  'creator/mental-model',
  'creator/cards',
  'creator/presets',
  'creator/plugins',
  'troubleshooting',
  'architecture',
]);

export const DOC_GROUP_ORDER: readonly DocGroupId[] = [
  'guide',
  'creator',
  'ai',
  'architecture',
] as const;

const GROUP_META: Record<
  DocGroupId,
  Record<SiteLocale, { label: string; description: string }>
> = {
  guide: {
    'zh-CN': {
      label: '上手与排错',
      description: '从零把 Loom 跑起来，遇到界面玩崩、连不上模型或设定不生效时直接救急',
    },
    en: {
      label: 'Getting Started & Help',
      description: 'Get Loom running quickly and fix broken UI, model connection, or trigger issues',
    },
    ja: {
      label: 'はじめにとトラブル対処',
      description: 'Loom の起動から、表示崩れやモデル接続エラーの対処まで',
    },
    ko: {
      label: '시작하기 및 문제 해결',
      description: 'Loom 실행부터 화면 오류, 모델 연결 문제 해결까지',
    },
  },
  creator: {
    'zh-CN': {
      label: '创作者指南',
      description: '先看懂 Loom 能帮你做到什么，再决定角色卡、世界书、预设和插件该怎么拆',
    },
    en: {
      label: 'Creator Guide',
      description: 'See what Loom makes possible before designing characters, lorebooks, presets, and plugins',
    },
    ja: {
      label: 'クリエイターガイド',
      description: 'Loom で何ができるかを掴み、カード・世界書・プリセット・拡張を組み立てる',
    },
    ko: {
      label: '크리에이터 가이드',
      description: 'Loom으로 무엇을 만들 수 있는지 이해하고 카드·세계서·프리셋·확장을 설계하기',
    },
  },
  ai: {
    'zh-CN': {
      label: '给 AI 看的规格书（.md）',
      description: '字段、参数、脚本写法和避坑清单都在这——不用人背，直接丢给 AI 照着写',
    },
    en: {
      label: 'AI Reference (.md)',
      description: 'Exact schemas, parameters, and migration rules — hand these straight to your AI assistant',
    },
    ja: {
      label: 'AI 向け仕様（.md）',
      description: 'スキーマやパラメータ仕様はこちら。人が覚えずに AI へ直接渡せます',
    },
    ko: {
      label: 'AI 전용 명세 (.md)',
      description: '스키마와 파라미터 규칙 모음 — 직접 외우지 말고 AI에게 그대로 전달하세요',
    },
  },
  architecture: {
    'zh-CN': {
      label: '底层架构',
      description: '想知道 Loom 背后怎么装配上下文、怎么管扩展和本地数据，从这里翻源码脉络',
    },
    en: {
      label: 'Architecture',
      description: 'How Loom assembles context, runs extensions, and manages local data under the hood',
    },
    ja: {
      label: '内部アーキテクチャ',
      description: 'コンテキスト構築、拡張実行、ローカルデータ管理の裏側を辿る',
    },
    ko: {
      label: '내부 아키텍처',
      description: '컨텍스트 조립, 확장 실행, 로컬 데이터 관리의 내부 동작 흐름',
    },
  },
};

const ARCHITECTURE_MAP_LINK: Record<SiteLocale, { label: string; description: string }> = {
  'zh-CN': {
    label: '开发者架构地图',
    description: '一张可点击的全局图，看清导入、剧情、AI 主动检索和本地数据是怎么串起来的',
  },
  en: {
    label: 'Architecture Map',
    description: 'Interactive trace of imports, narrative timelines, agents, models, and local storage',
  },
  ja: {
    label: 'アーキテクチャマップ',
    description: 'ファイル取り込み、物語タイムライン、Agent、モデル、ローカルデータの経路を俯瞰',
  },
  ko: {
    label: '아키텍처 맵',
    description: '파일 가져오기, 서사 타임라인, Agent, 모델, 로컬 데이터 경로를 인터랙티브하게 확인',
  },
};

const AUDIENCE_LABELS: Record<DocAudience, string> = {
  player: '普通玩家',
  creator: '创作者',
  ai: 'AI 执行者',
  contributor: '源码贡献者',
};

const RELATED_MD_MAP: Record<string, readonly string[]> = {
  'creator/mental-model': ['ai/st-pitfalls', 'ai/card-preset-schema'],
  'creator/cards': ['ai/card-preset-schema', 'ai/st-pitfalls', 'ai/loom-script'],
  'creator/presets': ['ai/card-preset-schema', 'ai/st-pitfalls', 'concepts/prompt-build'],
  'creator/plugins': ['ai/extension-package', 'ai/loom-script', 'ai/st-pitfalls'],
  'ai/loom-script': ['ai/st-pitfalls', 'ai/extension-package'],
  'ai/extension-package': ['ai/st-pitfalls', 'ai/loom-script', 'concepts/extension-system'],
  'ai/card-preset-schema': ['creator/cards', 'creator/presets', 'ai/st-pitfalls'],
  'ai/st-pitfalls': ['creator/mental-model', 'ai/card-preset-schema', 'ai/loom-script', 'ai/extension-package'],
};

export function normalizeDocId(id: string): string {
  return id.replace(/\.md$/i, '').replace(/^\/+|\/+$/g, '');
}

export function getDocHref(id: string): string {
  return `/docs/${normalizeDocId(id)}`;
}

export function getDocMdHref(id: string): string {
  return `/docs/${normalizeDocId(id)}.md`;
}

export async function getSortedDocs(options?: { includeDrafts?: boolean }): Promise<DocEntry[]> {
  const includeDrafts = options?.includeDrafts ?? false;
  const entries = await getCollection('docs');
  return [...entries]
    .filter((entry) => includeDrafts || entry.data.status === 'ready')
    .sort((a, b) => {
      const groupDiff =
        DOC_GROUP_ORDER.indexOf(a.data.group) - DOC_GROUP_ORDER.indexOf(b.data.group);
      if (groupDiff !== 0) return groupDiff;
      if (a.data.order !== b.data.order) return a.data.order - b.data.order;
      return normalizeDocId(a.id).localeCompare(normalizeDocId(b.id));
    });
}

export async function getDocsNavGroups(locale: SiteLocale = 'zh-CN'): Promise<DocNavGroup[]> {
  const entries = await getSortedDocs();
  return DOC_GROUP_ORDER.map((groupId) => {
    const meta = GROUP_META[groupId][locale] ?? GROUP_META[groupId]['zh-CN'];
    const links: DocNavLink[] = entries
      .filter((entry) => entry.data.group === groupId)
      .map((entry) => {
        const slug = normalizeDocId(entry.id);
        return {
          id: slug,
          href: getDocHref(slug),
          mdHref: getDocMdHref(slug),
          label: entry.data.title,
          description: entry.data.description,
          group: groupId,
          status: entry.data.status,
          aiReady: entry.data.aiReady,
          interactive: INTERACTIVE_DOC_IDS.has(slug),
        };
      });

    if (groupId === 'architecture') {
      const archMeta = ARCHITECTURE_MAP_LINK[locale] ?? ARCHITECTURE_MAP_LINK['zh-CN'];
      links.push({
        id: 'architecture',
        href: '/docs/architecture',
        label: archMeta.label,
        description: archMeta.description,
        group: 'architecture',
        status: 'ready',
        aiReady: false,
        interactive: true,
      });
    }

    return {
      id: groupId,
      label: meta.label,
      description: meta.description,
      defaultOpen: groupId !== 'architecture',
      links,
    };
  }).filter((group) => group.links.length > 0);
}

export async function getDocPagination(
  currentSlug: string,
  locale: SiteLocale = 'zh-CN',
): Promise<{
  prev: (DocNavLink & { groupLabel: string }) | null;
  next: (DocNavLink & { groupLabel: string }) | null;
}> {
  const groups = await getDocsNavGroups(locale);
  const flat = groups.flatMap((group) =>
    group.links
      .filter((link) => link.id !== 'architecture')
      .map((link) => ({ ...link, groupLabel: group.label })),
  );
  const target = normalizeDocId(currentSlug);
  const index = flat.findIndex((item) => item.id === target);
  if (index < 0) return { prev: null, next: null };
  return {
    prev: index > 0 ? flat[index - 1] : null,
    next: index < flat.length - 1 ? flat[index + 1] : null,
  };
}

export function formatRawMarkdown(entry: DocEntry, siteOrigin = 'https://loomstudio.pages.dev'): string {
  const base = siteOrigin.replace(/\/$/, '');
  const slug = normalizeDocId(entry.id);
  const canonicalUrl = `${base}${getDocHref(slug)}`;
  const mdUrl = `${base}${getDocMdHref(slug)}`;
  const audiences = entry.data.audience.map((item) => AUDIENCE_LABELS[item]).join(' / ');
  const metaLines = [
    `# ${entry.data.title}`,
    '',
    `> 简介：${entry.data.description}`,
    `> 适用对象：${audiences}`,
    `> 网页版：${canonicalUrl} | 纯文本：${mdUrl}`,
    `> AI 总索引：${base}/docs/ai/index.md`,
    ...(entry.data.updatedAt ? [`> 更新日期：${entry.data.updatedAt}`] : []),
    '',
  ];
  const body = (entry.body ?? '').trim();
  const relatedSlugs = RELATED_MD_MAP[slug] ?? [];
  const relatedBlock =
    relatedSlugs.length > 0
      ? [
          '',
          '## 相关必读（.md）',
          '',
          ...relatedSlugs.map((rel) => `- ${base}${getDocMdHref(rel)}`),
          '',
        ].join('\n')
      : '';
  return `${metaLines.join('\n')}\n${body}${relatedBlock ? `\n${relatedBlock}` : '\n'}`;
}

export function buildAiIndexMarkdown(
  entries: DocEntry[],
  siteOrigin = 'https://loomstudio.pages.dev',
): string {
  const base = siteOrigin.replace(/\/$/, '');
  const aiEntries = entries.filter((entry) => entry.data.aiReady);
  const groupLabels: Record<DocGroupId, string> = {
    ai: '核心 AI 硬规格与反模式表（优先阅读）',
    creator: '创作者心智与方法论',
    guide: '玩家上手与排错参考',
    architecture: '底层运行时与架构参考',
  };
  const order: DocGroupId[] = ['ai', 'creator', 'guide', 'architecture'];

  const sections: string[] = [
    '# Loom Studio AI 文档总索引',
    '',
    '> 用途：供网页 AI（ChatGPT / Claude / Gemini）与本地编程助手（Cursor / Claude Code / Codex）按需检索 Loom Studio 的核心机制、数据结构、脚本与扩展规格。',
    `> 入口地址：${base}/docs/ai/index.md`,
    '> 提示：全站任意文档 URL 后直接加 `.md` 即可读取无噪音纯文本；无需一次抓取全部文档，请先按下方任务路由表精准读取 1–2 篇。',
    '',
    '## 执行前必守的 5 条红线',
    '',
    '1. **以 Agent 化思维理解 Loom Studio**：AI 具备通过 `read_context` 主动检索白灯世界书的能力，也能调用扩展挂载的原生工具，不要套用「把所有设定硬塞进常驻」的旧思路。',
    '2. **严禁套用 SillyTavern 旧写法**：不要使用全局数字深度、正文手写伪状态栏、`SillyTavern.getContext()`、`eventSource` 或 jQuery 直接改宿主 DOM。',
    '3. **角色卡分工明确**：「角色简介」写给玩家看，绝大部分设定进「绑定世界书」，剧情「首楼开场白」只留画面与钩子（也可把默认开场做成纯介绍页、其余备选开场放剧情）。',
    '4. **严禁编造接口与权限**：写 `.md` 正则规则、`.loom.js` 脚本或 `manifestVersion: 2` 扩展包前，必须先读取对应的规格文档，严格使用源码存在的 `runtime`、`capabilities`、`surface` 与锚点名。',
    '5. **用 Trace 做最小增量调优**：排查设定未生效或预设机制异常时，以 Trace 实际装配顺序和工具记录为唯一依据，不要擅自大改用户原有文风。',
    '',
    '## 按任务精准路由（推荐先读 1–2 篇）',
    '',
    '| 用户任务 | 必读 `.md` | 补充参考 |',
    '| --- | --- | --- |',
    `| 写角色卡 / 拆蓝绿白世界书 / 做多开场白 | ${base}/docs/creator/cards.md | ${base}/docs/ai/card-preset-schema.md |`,
    `| 写预设 / 适配 Agent 主动检索与工具边界 | ${base}/docs/creator/presets.md | ${base}/docs/ai/card-preset-schema.md |`,
    `| 写单文件正则规则（.md）或沙箱渲染脚本（.loom.js） | ${base}/docs/ai/loom-script.md | ${base}/docs/ai/st-pitfalls.md |`,
    `| 开发双端扩展包 / Renderer / Agent 工具 | ${base}/docs/ai/extension-package.md | ${base}/docs/creator/plugins.md |`,
    `| 迁移 SillyTavern 旧卡、旧预设或旧脚本 | ${base}/docs/ai/st-pitfalls.md | ${base}/docs/creator/mental-model.md |`,
    `| 排查报错、代理超时、CSS 玩崩或世界书不触发 | ${base}/docs/troubleshooting.md | ${base}/docs/concepts/trace-and-audit.md |`,
    '',
  ];

  for (const groupId of order) {
    const groupItems = aiEntries.filter((entry) => entry.data.group === groupId);
    if (groupItems.length === 0) continue;
    sections.push(`## ${groupLabels[groupId]}`, '');
    for (const entry of groupItems) {
      const slug = normalizeDocId(entry.id);
      sections.push(
        `- [${entry.data.title}](${base}${getDocMdHref(slug)}) — ${entry.data.description}`,
      );
    }
    sections.push('');
  }

  return `${sections.join('\n').trim()}\n`;
}
