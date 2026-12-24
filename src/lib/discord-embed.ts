import { getLocalizedPath, type SiteLocale } from './i18n';

const DISCORD_EMBED_MAX_BYTES = 3000;
const GITHUB_REPO_URL = 'https://github.com/The-LoomStudio/LoomStudio';

interface DiscordLinkButton {
  type: 2;
  style: 5;
  label: string;
  url: string;
}

interface DiscordActionRow {
  type: 1;
  components: DiscordLinkButton[];
}

interface DiscordTextDisplay {
  type: 10;
  content: string;
}

interface DiscordThumbnail {
  type: 11;
  media: { url: string };
  description?: string;
}

interface DiscordSection {
  type: 9;
  components: DiscordTextDisplay[];
  accessory: DiscordThumbnail;
}

interface DiscordMediaGallery {
  type: 12;
  items: Array<{
    media: { url: string };
    description?: string;
  }>;
}

interface DiscordSeparator {
  type: 14;
  divider: boolean;
  spacing: 1 | 2;
}

type DiscordChildComponent =
  | DiscordActionRow
  | DiscordTextDisplay
  | DiscordSection
  | DiscordMediaGallery
  | DiscordSeparator;

interface DiscordComponentPayload {
  component: {
    type: 17;
    accent_color?: number;
    components: DiscordChildComponent[];
  };
}

export interface ExtensionEmbedMeta {
  name: string;
  headline: string;
  tags: string[];
  repository: string;
  sky?: boolean;
  iconUrl?: string;
}

export interface StickerEmbedItem {
  url: string;
  alt: string;
}

export interface BuildDiscordEmbedInput {
  siteOrigin: string;
  canonicalUrl: string;
  unlocalizedPath: string;
  locale: SiteLocale;
  title: string;
  pageTitle: string;
  description: string;
  bannerUrl: string;
  docsPortraitUrl?: string;
  docMdHref?: string;
  extensionMeta?: ExtensionEmbedMeta;
  stickerItems?: StickerEmbedItem[];
}

export interface BuiltDiscordEmbed {
  accentHex: string;
  json: string;
  byteLength: number;
}

const ACCENTS = {
  home: { hex: '#96aebf', int: 0x96aebf, divider: false },
  download: { hex: '#e5b96e', int: 0xe5b96e, divider: false },
  docs: { hex: '#b8956a', int: 0xb8956a, divider: true },
  world: { hex: '#7ab0d6', int: 0x7ab0d6, divider: true },
  marketplace: { hex: '#8ba9ba', int: 0x8ba9ba, divider: true },
  stickers: { hex: '#e5a4b4', int: 0xe5a4b4, divider: false },
} as const;

const HOME_COPY: Record<
  SiteLocale,
  {
    heading: string;
    bullets: Array<[string, string]>;
    footnote: string;
    downloadLabel: string;
    docsLabel: string;
    marketLabel: string;
  }
> = {
  'zh-CN': {
    heading: 'Loom Studio · 长篇 AI 互动叙事工作台',
    bullets: [
      ['正文与幕后分离', '沉浸阅读多分支故事线，按需展开 Agent 运行与上下文构建观察'],
      ['本地优先 · 生态互联', '原生世界书三色灯编排 · 动态世界状态 · SillyTavern 数据无痛搬家'],
    ],
    footnote: '服务与数据保存在你自己的电脑上 · 支持 Windows / macOS / Linux',
    downloadLabel: '下载与启动',
    docsLabel: '快速开始文档',
    marketLabel: '生态市场',
  },
  en: {
    heading: 'Loom Studio · Local Long-Form AI Narrative Workspace',
    bullets: [
      ['Story First, Studio on Demand', 'Read branching timelines cleanly; inspect Agent runs & prompt builds anytime'],
      ['Local-First & Extensible', 'Native worldbooks · Stateful worlds · Seamless SillyTavern migration'],
    ],
    footnote: 'Runs locally on your machine · Windows / macOS / Linux',
    downloadLabel: 'Download & Start',
    docsLabel: 'Documentation',
    marketLabel: 'Marketplace',
  },
  ja: {
    heading: 'Loom Studio · 長編AI物語のためのローカル工房',
    bullets: [
      ['本文と舞台裏を分離', '分岐する物語に没入しながら、必要な時だけAgent記録や構築詳細を展開'],
      ['ローカル完結・拡張エコシステム', 'ネイティブ世界書 · 世界状態管理 · SillyTavernからのデータ移行'],
    ],
    footnote: 'データはすべて自分のPCに保存 · Windows / macOS / Linux 対応',
    downloadLabel: 'ダウンロード',
    docsLabel: 'ドキュメント',
    marketLabel: 'マーケット',
  },
  ko: {
    heading: 'Loom Studio · 장편 AI 인터랙티브 서사 워크스페이스',
    bullets: [
      ['본문과 작업 기록의 분리', '분기형 스토리 타임라인에 몰입하고 필요할 때만 Agent 빌드 기록 확인'],
      ['로컬 우선 · 확장 생태계', '네이티브 월드북 · 세계 상태 유지 · SillyTavern 데이터 마이그레이션'],
    ],
    footnote: '내 컴퓨터에서 안전하게 로컬 실행 · Windows / macOS / Linux',
    downloadLabel: '다운로드 및 시작',
    docsLabel: '문서 보기',
    marketLabel: '마켓플레이스',
  },
};

const DOWNLOAD_COPY: Record<
  SiteLocale,
  {
    heading: string;
    bullets: Array<[string, string]>;
    footnote: string;
    openLabel: string;
    migrateLabel: string;
    repoLabel: string;
  }
> = {
  'zh-CN': {
    heading: '下载与启动 · 把 Loom 带回本地',
    bullets: [
      ['准备环境', '需安装 Git 与 Node.js 24.22.0+，首次启动自动拉取依赖并在本地完成构建'],
      ['安心本地运行', '服务仅运行在本地 127.0.0.1:18010，程序与用户创作数据目录独立保存'],
    ],
    footnote: '下次启动运行 start.command / start.bat / npm start 即可',
    openLabel: '查看启动步骤',
    migrateLabel: '从酒馆无痛搬家',
    repoLabel: 'GitHub 源码',
  },
  en: {
    heading: 'Download & Start · Bring Loom Home Locally',
    bullets: [
      ['Requirements', 'Git and Node.js 24.22.0+; first launch installs dependencies and builds automatically'],
      ['Local Privacy', 'Runs locally on 127.0.0.1:18010 with program files and user data stored separately'],
    ],
    footnote: 'Relaunch anytime via start.command / start.bat / npm start',
    openLabel: 'Launch Guide',
    migrateLabel: 'Migrate from ST',
    repoLabel: 'GitHub Source',
  },
  ja: {
    heading: 'ダウンロードと起動 · Loom をローカル環境へ',
    bullets: [
      ['動作要件', 'Git と Node.js 24.22.0 以降が必要。初回起動時に依存導入とビルドを自動実行します'],
      ['ローカル実行', '127.0.0.1:18010 で動作し、本体とユーザーデータは分離して保存されます'],
    ],
    footnote: '次回からは start.command / start.bat / npm start で起動',
    openLabel: '起動手順を見る',
    migrateLabel: 'ST からデータ移行',
    repoLabel: 'GitHub ソース',
  },
  ko: {
    heading: '다운로드 및 시작 · Loom을 내 컴퓨터로',
    bullets: [
      ['실행 환경', 'Git 및 Node.js 24.22.0+ 필요. 첫 실행 시 의존성 설치와 로컬 빌드를 자동 수행합니다'],
      ['로컬 프라이버시', '로컬 127.0.0.1:18010에서 실행되며 프로그램과 사용자 데이터 폴더가 분리 저장됩니다'],
    ],
    footnote: '다음 실행부터는 start.command / start.bat / npm start 사용',
    openLabel: '실행 가이드 보기',
    migrateLabel: 'ST 데이터 이전',
    repoLabel: 'GitHub 소스',
  },
};

const STICKERS_COPY: Record<
  SiteLocale,
  {
    heading: string;
    bulletKey: string;
    bulletVal: string;
    footnote: string;
    openLabel: string;
    zipLabel: string;
  }
> = {
  'zh-CN': {
    heading: 'Nom 官方贴纸包 · 33 枚表情全收录',
    bulletKey: '高清透明底 PNG',
    bulletVal: '收录 8 枚全身陪伴插画与 25 枚半身日常表情（512×512），适配聊天群与文档旁注',
    footnote: '点击上方预览图可唤起多图灯箱翻页 · 支持一键打包下载',
    openLabel: '浏览全部 33 枚表情',
    zipLabel: '直接下载贴纸包 (.zip)',
  },
  en: {
    heading: 'Official Nom Sticker Pack · All 33 Expressions',
    bulletKey: '512×512 Transparent PNGs',
    bulletVal: 'Includes 8 full-body illustrations and 25 bust reaction stickers for chats & notes',
    footnote: 'Click any sticker above to browse in lightbox or download the full ZIP pack',
    openLabel: 'Browse All 33 Stickers',
    zipLabel: 'Download Sticker Pack (.zip)',
  },
  ja: {
    heading: 'Nom 公式ステッカーパック · 全33種収録',
    bulletKey: '透過 PNG (512×512)',
    bulletVal: '全身イラスト8種と日常リアクション25種を収録。チャットやノート装飾にそのまま使えます',
    footnote: '上のプレビューをクリックして拡大表示 · 一括 ZIP ダウンロード対応',
    openLabel: '全33種を見る',
    zipLabel: 'ステッカーを一括保存 (.zip)',
  },
  ko: {
    heading: 'Nom 공식 스티커 팩 · 33종 전체 수록',
    bulletKey: '투명 배경 PNG (512×512)',
    bulletVal: '전신 일러스트 8종과 반신 일상 표정 25종 수록. 채팅방과 문서 메모에 바로 활용하세요',
    footnote: '위 이미지를 클릭해 크게 보거나 전체 ZIP 팩을 바로 내려받을 수 있습니다',
    openLabel: '33종 전체 보기',
    zipLabel: '스티커 팩 다운로드 (.zip)',
  },
};

const PORTAL_BUTTONS: Record<
  SiteLocale,
  { open: string; download: string; docs: string; docsOverview: string; quickStart: string; aiDocs: string }
> = {
  'zh-CN': {
    open: '打开当前页',
    download: '下载与启动',
    docs: '阅读文档',
    docsOverview: '打开文档概览',
    quickStart: '快速开始',
    aiDocs: 'AI 全量规格包',
  },
  en: {
    open: 'Open Page',
    download: 'Download & Start',
    docs: 'Documentation',
    docsOverview: 'Docs Overview',
    quickStart: 'Quick Start',
    aiDocs: 'AI Docs Bundle',
  },
  ja: {
    open: 'ページを開く',
    download: 'ダウンロード',
    docs: 'ドキュメント',
    docsOverview: 'ドキュメント概要',
    quickStart: 'クイックスタート',
    aiDocs: 'AI 仕様パック',
  },
  ko: {
    open: '페이지 열기',
    download: '다운로드 및 시작',
    docs: '문서 보기',
    docsOverview: '문서 개요',
    quickStart: '빠른 시작',
    aiDocs: 'AI 문서 번들',
  },
};

function clampText(text: string, maxChars: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, Math.max(1, maxChars - 1)).trimEnd()}…`;
}

function getDocCategoryEyebrow(unlocalizedPath: string, locale: SiteLocale): string {
  if (unlocalizedPath === '/docs/ai') return 'Loom Studio · AI 检索与离线规格包';
  if (unlocalizedPath === '/docs/architecture') return 'Loom Studio · 交互式架构地图';
  if (unlocalizedPath === '/docs') {
    return {
      'zh-CN': 'Loom Studio · 官方文档门户',
      en: 'Loom Studio · Documentation Portal',
      ja: 'Loom Studio · 公式ドキュメント',
      ko: 'Loom Studio · 공식 문서 포털',
    }[locale];
  }
  if (unlocalizedPath.startsWith('/docs/creator/')) return 'Loom Studio 文档 · 创作者指南';
  if (unlocalizedPath.startsWith('/docs/ai/')) return 'Loom Studio 文档 · AI 开发规格';
  if (unlocalizedPath.startsWith('/docs/concepts/')) return 'Loom Studio 文档 · 架构与核心概念';
  return 'Loom Studio 文档 · 上手与排障指南';
}

function makeActionRow(buttons: Array<{ label: string; url: string }>): DiscordActionRow {
  return {
    type: 1,
    components: buttons.slice(0, 5).map((b) => ({
      type: 2,
      style: 5,
      label: clampText(b.label, 80),
      url: b.url,
    })),
  };
}

function serializePayload(payload: DiscordComponentPayload): { json: string; byteLength: number } {
  const json = JSON.stringify(payload).replace(/</g, '\\u003c');
  const byteLength = new TextEncoder().encode(json).length;
  return { json, byteLength };
}

export function resolveDiscordAccentHex(unlocalizedPath: string, extensionMeta?: ExtensionEmbedMeta): string {
  if (extensionMeta?.sky || unlocalizedPath === '/marketplace/the-world') return ACCENTS.world.hex;
  if (unlocalizedPath === '/download') return ACCENTS.download.hex;
  if (unlocalizedPath === '/docs' || unlocalizedPath.startsWith('/docs/')) return ACCENTS.docs.hex;
  if (unlocalizedPath === '/marketplace' || unlocalizedPath.startsWith('/marketplace/')) return ACCENTS.marketplace.hex;
  if (unlocalizedPath === '/stickers') return ACCENTS.stickers.hex;
  return ACCENTS.home.hex;
}

export function buildDiscordEmbed(input: BuildDiscordEmbedInput): BuiltDiscordEmbed {
  const {
    siteOrigin,
    canonicalUrl,
    unlocalizedPath,
    locale,
    title,
    pageTitle,
    description,
    bannerUrl,
    docsPortraitUrl,
    docMdHref,
    extensionMeta,
    stickerItems,
  } = input;

  const localizedUrl = (path: string) => `${siteOrigin}${getLocalizedPath(path, locale)}`;

  const buildWithDescLimit = (descMaxChars: number): { accentHex: string; payload: DiscordComponentPayload } => {
    const safeDesc = clampText(description, descMaxChars);

    // 1. 官网首页（支持四语种）
    if (unlocalizedPath === '/') {
      const copy = HOME_COPY[locale];
      const docsTarget =
        locale === 'zh-CN' ? `${siteOrigin}/docs/getting-started` : localizedUrl('/docs');
      return {
        accentHex: ACCENTS.home.hex,
        payload: {
          component: {
            type: 17,
            accent_color: ACCENTS.home.int,
            components: [
              {
                type: 12,
                items: [{ media: { url: bannerUrl }, description: clampText(pageTitle, 120) }],
              },
              { type: 10, content: `### ${copy.heading}` },
              ...copy.bullets.map(
                ([k, v]): DiscordTextDisplay => ({
                  type: 10,
                  content: `✦　**${k}**　${v}`,
                }),
              ),
              { type: 10, content: `-# ${copy.footnote}` },
              makeActionRow([
                { label: copy.downloadLabel, url: localizedUrl('/download') },
                { label: copy.docsLabel, url: docsTarget },
                { label: copy.marketLabel, url: localizedUrl('/marketplace') },
              ]),
            ],
          },
        },
      };
    }

    // 2. 下载与启动页（采用亲切暖阳横幅 nom-banner-004 + 暖阳杏金边线，支持四语种）
    if (unlocalizedPath === '/download') {
      const copy = DOWNLOAD_COPY[locale];
      return {
        accentHex: ACCENTS.download.hex,
        payload: {
          component: {
            type: 17,
            accent_color: ACCENTS.download.int,
            components: [
              {
                type: 12,
                items: [{ media: { url: bannerUrl }, description: clampText(copy.heading, 120) }],
              },
              { type: 10, content: `### ${copy.heading}` },
              ...copy.bullets.map(
                ([k, v]): DiscordTextDisplay => ({
                  type: 10,
                  content: `✦　**${k}**　${v}`,
                }),
              ),
              { type: 10, content: `-# ${copy.footnote}` },
              makeActionRow([
                { label: copy.openLabel, url: canonicalUrl },
                { label: copy.migrateLabel, url: `${siteOrigin}/marketplace/st-data-bridge` },
                { label: copy.repoLabel, url: GITHUB_REPO_URL },
              ]),
            ],
          },
        },
      };
    }

    // 3. 文档全系（单篇文档 / 文档概览 / 架构地图 / AI 文档总索引）：统一共用竖图右侧缩略框 + 古籍胡桃珀边线 + 内部细分割线
    if (unlocalizedPath === '/docs' || unlocalizedPath.startsWith('/docs/')) {
      const eyebrow = getDocCategoryEyebrow(unlocalizedPath, locale);
      const thumbUrl = docsPortraitUrl ?? bannerUrl;
      const btnCopy = PORTAL_BUTTONS[locale];

      let buttons: Array<{ label: string; url: string }>;
      let footnote: string | undefined;

      if (unlocalizedPath === '/docs/ai') {
        footnote = '支持在线按需读取单篇 .md，或一键下载全量单文件 .txt / 离线 .zip 投喂给 AI';
        buttons = [
          { label: '打开 AI 总索引', url: canonicalUrl },
          { label: '纯文本总索引 (.md)', url: `${siteOrigin}/docs/ai/index.md` },
          { label: '全套离线规格 (.zip)', url: `${siteOrigin}/docs/ai/loom-studio-ai-docs.zip` },
        ];
      } else if (docMdHref) {
        footnote = '点「纯文本 .md」可直接获取无网页噪音的原始 Markdown 喂给 AI';
        buttons = [
          { label: '阅读本文档', url: canonicalUrl },
          { label: '纯文本 .md (喂给 AI)', url: `${siteOrigin}${docMdHref}` },
          { label: 'AI 全量规格包', url: `${siteOrigin}/docs/ai` },
        ];
      } else if (unlocalizedPath === '/docs/architecture') {
        buttons = [
          { label: '打开架构地图', url: canonicalUrl },
          { label: '核心架构文档', url: `${siteOrigin}/docs/concepts/narrative-timeline` },
          { label: 'AI 全量规格包', url: `${siteOrigin}/docs/ai` },
        ];
      } else {
        buttons = [
          { label: btnCopy.docsOverview, url: canonicalUrl },
          { label: btnCopy.quickStart, url: `${siteOrigin}/docs/getting-started` },
          { label: btnCopy.aiDocs, url: `${siteOrigin}/docs/ai` },
        ];
      }

      const sectionTexts: DiscordTextDisplay[] = [
        { type: 10, content: `-# ${eyebrow}\n### ${clampText(title, 90)}` },
        { type: 10, content: safeDesc },
      ];
      if (footnote) {
        sectionTexts.push({ type: 10, content: `-# ${footnote}` });
      }

      return {
        accentHex: ACCENTS.docs.hex,
        payload: {
          component: {
            type: 17,
            accent_color: ACCENTS.docs.int,
            components: [
              {
                type: 9,
                components: sectionTexts,
                accessory: {
                  type: 11,
                  media: { url: thumbUrl },
                  description: clampText(title, 100),
                },
              },
              { type: 14, divider: true, spacing: 1 },
              makeActionRow(buttons),
            ],
          },
        },
      };
    }

    // 4. 官方扩展详情页（The World 晴空天青 / ST Data Bridge 雾港青石，开启内部细横分割线）
    if (extensionMeta) {
      const accent = extensionMeta.sky ? ACCENTS.world : ACCENTS.marketplace;
      const isBridge = unlocalizedPath.includes('st-data-bridge');
      const heading = `${extensionMeta.name} · ${extensionMeta.headline}`;
      const tagLine = extensionMeta.tags.length > 0 ? extensionMeta.tags.join(' · ') : 'Loom Studio 官方扩展';

      const buttons = [
        { label: isBridge ? '查看迁移介绍' : '查看扩展详情', url: canonicalUrl },
        { label: '下载 Loom Studio', url: `${siteOrigin}/download` },
        { label: '扩展源码', url: extensionMeta.repository },
      ];

      const bodyComponents: DiscordChildComponent[] = [
        {
          type: 12,
          items: [{ media: { url: bannerUrl }, description: clampText(heading, 120) }],
        },
      ];

      if (extensionMeta.iconUrl) {
        bodyComponents.push({
          type: 9,
          components: [
            { type: 10, content: `### ${clampText(heading, 100)}` },
            { type: 10, content: safeDesc },
          ],
          accessory: {
            type: 11,
            media: { url: extensionMeta.iconUrl },
            description: `${extensionMeta.name} 图标`,
          },
        });
      } else {
        bodyComponents.push(
          { type: 10, content: `### ${clampText(heading, 100)}` },
          { type: 10, content: safeDesc },
        );
      }

      bodyComponents.push(
        { type: 10, content: `-# ${tagLine}` },
        { type: 14, divider: true, spacing: 1 },
        makeActionRow(buttons),
      );

      return {
        accentHex: accent.hex,
        payload: {
          component: {
            type: 17,
            accent_color: accent.int,
            components: bodyComponents,
          },
        },
      };
    }

    // 5. Nom 贴纸页（2×2 四宫格半身表情 + 樱花雾粉边线 + 直连 .zip 下载，支持四语种）
    if (unlocalizedPath === '/stickers' && stickerItems && stickerItems.length > 0) {
      const copy = STICKERS_COPY[locale];
      return {
        accentHex: ACCENTS.stickers.hex,
        payload: {
          component: {
            type: 17,
            accent_color: ACCENTS.stickers.int,
            components: [
              {
                type: 12,
                items: stickerItems.slice(0, 4).map((item) => ({
                  media: { url: item.url },
                  description: clampText(item.alt, 100),
                })),
              },
              { type: 10, content: `### ${copy.heading}` },
              { type: 10, content: `✦　**${copy.bulletKey}**　${copy.bulletVal}` },
              { type: 10, content: `-# ${copy.footnote}` },
              makeActionRow([
                { label: copy.openLabel, url: canonicalUrl },
                { label: copy.zipLabel, url: `${siteOrigin}/downloads/nom-stickers-512.zip` },
              ]),
            ],
          },
        },
      };
    }

    // 6. 其余门户页面（生态市场总览 / 作品展厅 / News 动态，均支持四语种）
    const isMarketOverview = unlocalizedPath === '/marketplace';
    const accent = isMarketOverview ? ACCENTS.marketplace : ACCENTS.home;
    const btnCopy = PORTAL_BUTTONS[locale];
    const components: DiscordChildComponent[] = [
      {
        type: 12,
        items: [{ media: { url: bannerUrl }, description: clampText(pageTitle, 120) }],
      },
      { type: 10, content: `### ${clampText(pageTitle, 100)}` },
      { type: 10, content: safeDesc },
    ];
    if (accent.divider) {
      components.push({ type: 14, divider: true, spacing: 1 });
    }
    components.push(
      makeActionRow([
        { label: btnCopy.open, url: canonicalUrl },
        { label: btnCopy.download, url: localizedUrl('/download') },
        { label: btnCopy.docs, url: localizedUrl('/docs') },
      ]),
    );

    return {
      accentHex: accent.hex,
      payload: {
        component: {
          type: 17,
          accent_color: accent.int,
          components,
        },
      },
    };
  };

  for (const limit of [220, 140, 80]) {
    const { accentHex, payload } = buildWithDescLimit(limit);
    const { json, byteLength } = serializePayload(payload);
    if (byteLength <= DISCORD_EMBED_MAX_BYTES) {
      return { accentHex, json, byteLength };
    }
  }

  throw new Error(
    `Discord component embed exceeded ${DISCORD_EMBED_MAX_BYTES} bytes for ${canonicalUrl}`,
  );
}
