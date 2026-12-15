import { useState } from 'react';
import { BookOpen, Check, Copy, Plug, SlidersHorizontal, Sparkles } from 'lucide-react';
import './docs-visuals.css';

function useCopyState() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // ignore clipboard errors
    }
  };
  return { copiedKey, copy };
}

/* -------------------------------------------------------------------------- */
/* 1. 写卡与世界书：任务切页 + 一键复制给 AI 的制卡提示词                        */
/* -------------------------------------------------------------------------- */

type CardTaskId = 'new-card' | 'split-lore' | 'migrate-st';

const CARD_TASKS: Record<
  CardTaskId,
  {
    pill: string;
    eyebrow: string;
    title: string;
    checklist: Array<{ label: string; detail: string }>;
    prompt: string;
  }
> = {
  'new-card': {
    pill: '从零写一张角色卡',
    eyebrow: '写卡便签 · 新建角色',
    title: '分清角色简介、世界书与多开场白，让 AI 按 Loom 结构出稿',
    checklist: [
      { label: '角色简介（给玩家看）', detail: '用几句话交代世界观舞台、玩家身份、核心看点与游玩提示，让玩家一眼看懂背景。' },
      { label: '绑定世界书（给 AI 读）', detail: '绝大部分角色与世界设定放进世界书，按蓝 / 绿 / 白三色灯分层并挂到 @char.description 或 @lore.stable。' },
      { label: '多开场白设计', detail: '剧情首楼只留画面与钩子，不硬塞设定表；进阶可以把默认开场做成纯介绍页（可配插图/渲染组件），其余备选开场放剧情。' },
    ],
    prompt: `请按 Loom Studio 的角色卡与世界书结构，帮我基于下面的设定大纲生成一套可直接使用的素材：
1. 角色简介（写给玩家看，200 字以内）：简明交代世界背景、玩家起点身份、故事基调与看点。
2. 开场白方案：给出 1 个「纯介绍导览开场」（方便配合插图或渲染组件做开屏展示）+ 2 个不同切入点的「剧情备选开场」（不堆设定表，直接进入场景与互动钩子）。
3. 绑定世界书（严格按三色灯分层，注明目标锚点 @char.description 或 @lore.stable）：
   - 蓝灯（常驻，1–2 条）：角色核心底色、世界观硬规则与全局禁忌。
   - 绿灯（关键词触发，4–6 条）：具体场景、配角、道具与势力，配 2–4 个精准专有名词关键词。
   - 白灯（仅 AI 检索，2–3 条）：长篇历史、幕后真相与支线伏笔，标题写成清晰目录索引方便 read_context 检索。
以下是我的设定大纲：`,
  },
  'split-lore': {
    pill: '把长设定拆成三色灯',
    eyebrow: '写卡便签 · 世界书分层',
    title: '把一整篇世界观草稿压榨成低 Token 的蓝绿白词条',
    checklist: [
      { label: '蓝灯控制在 15% 内', detail: '删掉非每轮必需的背景铺垫，只留最底层的世界规则。' },
      { label: '绿灯关键词宁准勿滥', detail: '每个词条只绑定专有名词或地点名，防止日常对话误唤醒。' },
      { label: '长档案全部降白灯', detail: '平时 0 Token 占用，靠清晰标题让助手按需检索。' },
    ],
    prompt: `请帮我把下面这份长篇世界观设定，拆分成适合 Loom Studio 的三色灯世界书条目表：
- 严格区分：蓝灯（常驻，总量不超过 15%）、绿灯（关键词触发，附精准触发词）、白灯（仅 AI 检索，标题要像档案索引）。
- 每条给出：条目标题、灯位、目标锚点（@lore.stable 或 @char.description）、触发词（仅绿灯）与精炼正文。
- 顺手标出原文中容易让模型复读或互相冲突的废话，帮我删减。
以下是原始设定：`,
  },
  'migrate-st': {
    pill: 'SillyTavern 旧卡改造',
    eyebrow: '写卡便签 · 旧卡瘦身',
    title: '清掉历史遗留的深度数字和臃肿常驻词条',
    checklist: [
      { label: '深度换锚点', detail: '删掉为了防插队堆砌的全局深度值，统一归入 @lore.stable 或 @char.description。' },
      { label: '常驻降白灯', detail: '把原本被迫常驻的长背景档案改为「仅 AI 检索」，立刻省下每轮 Token。' },
      { label: '核对停用继承', detail: '检查旧目录导入后是否有上级文件夹被停用，避免子条目静默失效。' },
    ],
    prompt: `下面是我从 SillyTavern 导出的旧角色卡 / 世界书内容。请帮我做 Loom Studio 适配瘦身：
1. 去掉依赖旧版数字深度的写法，为每条内容规划 Loom 的语义锚点（@lore.stable / @char.description）。
2. 识别哪些常驻条目可以降级为绿灯（关键词）或白灯（仅 AI 检索），并说明能省下多少冗余上下文。
3. 清理重复指令与 AI 味浓重的抽象形容词，输出整理后的分层清单。
以下是旧卡内容：`,
  },
};

export function CardCraftSheet() {
  const [taskId, setTaskId] = useState<CardTaskId>('new-card');
  const { copiedKey, copy } = useCopyState();
  const task = CARD_TASKS[taskId];

  return (
    <section aria-label="写卡与世界书协作便签">
      <div className="doc-pill-bar" role="tablist" aria-label="选择写卡任务">
        {(Object.keys(CARD_TASKS) as CardTaskId[]).map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={taskId === id}
            className={`doc-pill-btn${taskId === id ? ' is-active' : ''}`}
            onClick={() => setTaskId(id)}
          >
            <BookOpen size={14} /> {CARD_TASKS[id].pill}
          </button>
        ))}
      </div>

      <div className="doc-sheet doc-sheet--mint">
        <div className="doc-sheet__eyebrow">{task.eyebrow}</div>
        <h3 className="doc-sheet__title">{task.title}</h3>

        <ul className="creator-checklist">
          {task.checklist.map((item) => (
            <li key={item.label}>
              <strong>{item.label}</strong>
              <span>{item.detail}</span>
            </li>
          ))}
        </ul>

        <div className="doc-perforation" aria-hidden="true" />

        <div className="creator-prompt-head">
          <span>可直接复制给 AI 的协作指令</span>
          <button
            type="button"
            className="creator-copy-pill"
            onClick={() => copy(taskId, task.prompt)}
          >
            {copiedKey === taskId ? <Check size={13} /> : <Copy size={13} />}
            {copiedKey === taskId ? '已复制指令' : '复制给 AI'}
          </button>
        </div>
        <pre className="creator-prompt-pre">{task.prompt}</pre>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. 写预设与 Agent 化思维：观念转换对照 + 适配协作票据                         */
/* -------------------------------------------------------------------------- */

type PresetConceptId = 'active-retrieval' | 'tool-boundary' | 'anchor-skeleton' | 'trace-tuning';

const PRESET_CONCEPTS: Record<
  PresetConceptId,
  {
    pill: string;
    eyebrow: string;
    title: string;
    detail: string;
    promptTitle: string;
    prompt: string;
  }
> = {
  'active-retrieval': {
    pill: '被动喂饭 → 主动检索',
    eyebrow: '观念转换 · Agent 主动检索',
    title: '不再把所有设定硬塞进每轮上下文，把检索权交给 AI',
    detail:
      '旧式预设默认模型只是被动续写文本，只好把背景和规则全堆在常驻区；在 Loom Studio 里，AI 具备主动检索世界书与档案的能力（如 read_context）。预设只需约定「遇到陌生专有名词、历史伏笔或人物关系时先检索再落笔」，把大块资料留给白灯按需拉取。',
    promptTitle: '让 AI 协助把旧预设改造成「主动检索」思路',
    prompt: `我正在把一套旧对话预设适配到 Loom Studio 的 Agent 化运行环境（AI 支持通过 read_context 主动检索白灯世界书）。
下面附上我当前的预设结构。请你只做架构层面的适配建议，不要改写我原有的文风规则：
1. 标出哪些原本为了「防遗忘」而强行常驻的提醒，可以精简为「何时主动检索档案」的简短触发指引。
2. 检查预设里是否存在与主动工具调用冲突的硬约束（例如禁止思考或强制单轮直接输出）。`,
  },
  'tool-boundary': {
    pill: '工具挂载与正文边界',
    eyebrow: '观念转换 · 工具与叙事分离',
    title: '让扩展工具管状态，预设只管调用时机与正文表现',
    detail:
      '在支持原生工具挂载的环境里，数值变动、物品栏、场景切换应由扩展工具读写，而不是靠预设里的几百字文本状态栏硬撑。预设把精力收回到「什么剧情节点应该调用工具」以及「拿到工具结果后如何自然写进正文」。',
    promptTitle: '清理伪状态栏规则，划清工具与正文边界',
    prompt: `我正在将一套预设迁移到支持原生工具调用的 Loom Studio 环境。
下面附上我的预设条目。请你帮我：
1. 找出其中用纯文本模拟状态栏、数值结算或格式标签的旧规则，说明哪些适合交给扩展工具处理。
2. 保留我原有的叙事节奏和文风设定，补充 2–3 条清晰的「工具调用时机与结果融入正文」边界规则。`,
  },
  'anchor-skeleton': {
    pill: '语义锚点骨架',
    eyebrow: '结构设计 · 语义锚点',
    title: '用命名锚点承接角色卡与世界书，替代互相打架的数字深度',
    detail:
      '预设在 Loom Studio 中是有序结构树，负责开放 @char.description、@lore.stable、@chat.session 等命名语义槽位。角色卡和世界书只声明自己挂入哪个锚点，不再靠数字深度抢位置，换卡、换预设都不会互相踩踏。',
    promptTitle: '把扁平/深度值预设重排成 Loom 语义锚点树',
    prompt: `请帮我把下面这套按旧版深度值排列的预设，整理成 Loom Studio 的语义锚点有序树结构：
1. 规划顶部系统基调、@char.description、@lore.stable、@chat.session 与尾部临门约束的合理顺序。
2. 标出原本靠深度插队的条目应当归入哪个锚点或预设层级，不要擅自删改我的核心文风指令。
以下是当前预设清单：`,
  },
  'trace-tuning': {
    pill: '用 Trace 辅助自调优',
    eyebrow: '调试闭环 · Trace 观测',
    title: '微调文风靠作者直觉，排查失效靠 Trace 真实快照',
    detail:
      '文风、句式和叙事张力由预设作者自己微调；但一旦遇到「白灯没触发检索」「工具没按预期调用」或「某条规则莫名失效」，直接打开 Trace 看本轮真实装配顺序与工具轨迹，就能立刻区分是锚点没接上、条件写模糊了，还是位置被长历史冲淡。',
    promptTitle: '贴入 Trace 快照，做最小增量定位与修改',
    prompt: `我在 Loom Studio 测试预设时发现某条机制没有按预期工作（例如该主动检索未检索、锚点条目未挂载或指令被覆盖）。
下面附上【Trace 中的本轮真实消息顺序与工具调用记录】以及【相关预设片段】。
请你：
1. 根据 Trace 事实判断根因（未进入上下文 / 锚点不匹配 / 触发引导不明确 / 规则冲突）。
2. 只给出最小增量改动方案，不要改动其他无关的文风与叙事条目。`,
  },
};

export function PresetTuningSheet() {
  const [conceptId, setConceptId] = useState<PresetConceptId>('active-retrieval');
  const { copiedKey, copy } = useCopyState();
  const concept = PRESET_CONCEPTS[conceptId];

  return (
    <section aria-label="预设 Agent 化思维与适配票据">
      <div className="doc-pill-bar" role="tablist" aria-label="选择预设核心议题">
        {(Object.keys(PRESET_CONCEPTS) as PresetConceptId[]).map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={conceptId === id}
            className={`doc-pill-btn${conceptId === id ? ' is-active' : ''}`}
            onClick={() => setConceptId(id)}
          >
            <SlidersHorizontal size={14} /> {PRESET_CONCEPTS[id].pill}
          </button>
        ))}
      </div>

      <div className="doc-sheet doc-sheet--ticket">
        <div className="doc-sheet__eyebrow">{concept.eyebrow}</div>
        <h3 className="doc-sheet__title">{concept.title}</h3>
        <p className="doc-sheet__desc">{concept.detail}</p>

        <div className="doc-perforation" aria-hidden="true" />

        <div className="creator-prompt-head">
          <span>{concept.promptTitle}</span>
          <button
            type="button"
            className="creator-copy-pill"
            onClick={() => copy(conceptId, concept.prompt)}
          >
            {copiedKey === conceptId ? <Check size={13} /> : <Copy size={13} />}
            {copiedKey === conceptId ? '已复制指令' : '复制协作指令'}
          </button>
        </div>
        <pre className="creator-prompt-pre">{concept.prompt}</pre>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. 写插件与脚本：扩展形态选型器 + 给 Coding AI 的开发开局指令                */
/* -------------------------------------------------------------------------- */

type PluginKindId = 'script' | 'resource-pack' | 'full-ext';

const PLUGIN_KINDS: Record<
  PluginKindId,
  {
    pill: string;
    eyebrow: string;
    title: string;
    when: string;
    structure: string;
    prompt: string;
  }
> = {
  script: {
    pill: '只要正则清洗 / 随卡小脚本',
    eyebrow: '推荐形态 · 单文件 .loom.js',
    title: '写单文件角色脚本，随角色卡一起打包分发',
    when: '适合给单张角色卡做文本清洗、格式提取或轻量交互，不需要独立仓库和后端服务。导入后默认停用，由玩家手动确认启用。',
    structure: '单个 .loom.js 文件（随角色卡保存，支持正则规则、文本提取器或轻量运行入口）',
    prompt: `请按 Loom Studio 的单文件 .loom.js 脚本规范，帮我写一个轻量角色脚本。
不要使用 SillyTavern 的旧版全局 API。先根据我的需求说明需要用到的运行环境与最小权限，再给出完整单文件代码和导入验证步骤。
我的需求是：`,
  },
  'resource-pack': {
    pill: '打包分享预设 / 世界书 / 主题',
    eyebrow: '推荐形态 · 纯资源扩展包',
    title: '只写 manifest.json 声明静态资源，零可执行代码',
    when: '适合打包发布一整套主题、样式增强、背景、预设、世界书或角色库。支持 Git 仓库或 ZIP 一键安装与在线检查更新，且无代码安全门槛。',
    structure: 'manifest.json (manifestVersion: 2) + resources/（promptResources、主题、背景与设置声明）',
    prompt: `请帮我创建一个 Loom Studio 纯资源扩展包（不含可执行代码模块）：
1. 使用 manifestVersion: 2 的 manifest.json，在顶层 contributes 中声明我需要的 promptResources / 主题 / 设置项。
2. 给出完整的目录结构与最小可运行示例，方便我直接推到 GitHub 供玩家远程安装和检查更新。
我要打包的资源是：`,
  },
  'full-ext': {
    pill: '读写故事状态 / 自定义面板 / 工具',
    eyebrow: '推荐形态 · 完整双端扩展包',
    title: '拆成 server + client 双模块，按最小权限声明',
    when: '适合像 The World 这样需要持久化结构化状态、给 AI 注册工具（agentTools）或挂载自定义界面渲染器（renderers）的完整扩展。',
    structure: 'manifest.json (manifestVersion: 2) + server 模块 (capabilities/rpc/agentToolHandlers) + client 模块 (commands/actions/renderers)',
    prompt: `请严格按照 Loom Studio 的扩展体系（manifestVersion: 2）帮我设计并实现一个完整扩展包：
1. 服务端模块（runtime: "server"）只声明最小必需的 capabilities（如 state.read / state.write），并在 contributes 中注册 rpc 或 agentToolHandlers。
2. 前端模块（runtime: "client"）在 contributes 中声明 commands / actions / renderers（优先使用 shadow 适配）。
3. 严禁虚构 SillyTavern API；停用钩子中必须清理自行创建的定时器或外部连接。
先输出目录结构与完整 manifest.json 供我确认，再写核心模块代码。
我的插件功能需求是：`,
  },
};

export function PluginDeciderSheet() {
  const [kindId, setKindId] = useState<PluginKindId>('full-ext');
  const { copiedKey, copy } = useCopyState();
  const kind = PLUGIN_KINDS[kindId];

  return (
    <section aria-label="插件形态选型器">
      <div className="doc-pill-bar" role="tablist" aria-label="选择你想做的扩展能力">
        {(Object.keys(PLUGIN_KINDS) as PluginKindId[]).map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={kindId === id}
            className={`doc-pill-btn${kindId === id ? ' is-active' : ''}`}
            onClick={() => setKindId(id)}
          >
            {id === 'script' ? <Sparkles size={14} /> : <Plug size={14} />}
            {PLUGIN_KINDS[id].pill}
          </button>
        ))}
      </div>

      <div className="doc-sheet doc-sheet--lilac">
        <div className="doc-sheet__eyebrow">{kind.eyebrow}</div>
        <h3 className="doc-sheet__title">{kind.title}</h3>
        <p className="doc-sheet__desc">{kind.when}</p>

        <div className="creator-structure-line">
          <strong>推荐目录结构：</strong>
          <span>{kind.structure}</span>
        </div>

        <div className="doc-perforation" aria-hidden="true" />

        <div className="creator-prompt-head">
          <span>复制给 Cursor / Claude Code / Codex 的开局指令</span>
          <button
            type="button"
            className="creator-copy-pill"
            onClick={() => copy(kindId, kind.prompt)}
          >
            {copiedKey === kindId ? <Check size={13} /> : <Copy size={13} />}
            {copiedKey === kindId ? '已复制指令' : '复制开发指令'}
          </button>
        </div>
        <pre className="creator-prompt-pre">{kind.prompt}</pre>
      </div>
    </section>
  );
}
