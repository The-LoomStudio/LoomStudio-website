import type { DiceCheckSpec } from '../../lib/dice-check';

export type HubId = 'client' | 'runtime' | 'vault' | 'extensions' | 'external';
export type SubIconKey =
  | 'view'
  | 'codec'
  | 'story'
  | 'lore'
  | 'work'
  | 'compose'
  | 'loop'
  | 'gate'
  | 'sqlite'
  | 'bytes'
  | 'secret'
  | 'host'
  | 'script'
  | 'adapter'
  | 'cloud';

export type SocketSide = 'left' | 'right' | 'top' | 'bottom';

export interface DocLinkSpec {
  title: string;
  href: string;
}

export interface BanterSpec {
  id: string;
  choice: string;
  playerLine: string;
  skillCheck: string;
  reply: string;
  check?: DiceCheckSpec;
}

export interface SubNodeSpec {
  id: string;
  parentId: HubId;
  icon: SubIconKey;
  variant: 'primary' | 'standard' | 'gate';
  title: string;
  mech: string;
  brief: string;
  tags: [string, 'hl--lore' | 'hl--trigger' | 'hl--thought' | 'hl--reply'][];
  wx: number;
  wy: number;
  w: number;
  lead: string;
  skillTitle: string;
  skillText: string;
  docLink: DocLinkSpec;
  contract: Record<string, string>;
  sourceUrl: string;
}

export interface ChildEdgeSpec {
  source: string;
  target: string;
  sSide: SocketSide;
  tSide: SocketSide;
  sOff?: number;
  tOff?: number;
  proto?: string;
  protoTone?: 'lore' | 'gold' | 'mint' | 'lilac';
  label: string;
  dir?: string;
  dashed?: boolean;
  labelSide?: 1 | -1;
  labelOff?: number;
}

export interface AmbientWritingSpec {
  x: number;
  y: number;
  align?: 'left' | 'right';
  kicker: string;
  lines: string[];
  accentFork?: boolean;
}

export interface HubSpec {
  id: HubId;
  variant: 'portrait' | 'hero' | 'foundation' | 'sticker' | 'gate';
  order: string;
  title: string;
  subtitle: string;
  brief: string;
  accent: string;
  hlClass: 'hl--lore' | 'hl--trigger' | 'hl--thought' | 'hl--reply';
  img: string;
  x: number;
  y: number;
  w: number;
  h: number;
  ambient: AmbientWritingSpec;
  focusX: number;
  focusY: number;
  focusK: number;
  lead: string;
  skillTitle: string;
  skillText: string;
  docLink: DocLinkSpec;
  stCompare: BanterSpec;
  banter: BanterSpec;
  children: SubNodeSpec[];
  childEdges: ChildEdgeSpec[];
}

export interface MacroEdgeSpec {
  id: string;
  source: HubId;
  target: HubId;
  sSide: SocketSide;
  tSide: SocketSide;
  sOff?: number;
  tOff?: number;
  proto?: string;
  protoTone?: 'lore' | 'gold' | 'mint' | 'lilac';
  label: string;
  dir?: string;
  dashed?: boolean;
  labelSide?: 1 | -1;
  labelOff?: number;
}

export interface QuestStep {
  hub: HubId;
  node: string;
  beat: string;
}

export interface QuestSpec {
  id: 'turn' | 'lore';
  num: string;
  title: string;
  shortTitle: string;
  steps: QuestStep[];
}

export interface SwarmAgentSpec {
  id: string;
  name: string;
  color: string;
  waypoints: { x: number; y: number; action: string; hub: HubId }[];
}

const REPO = 'https://github.com/The-LoomStudio/LoomStudio/blob/main/';

export const HUBS: HubSpec[] = [
  {
    id: 'client',
    variant: 'portrait',
    order: '01',
    title: '工作台界面',
    subtitle: '阅读流与角色包入口',
    brief: '你每天直接面对的阅读与创作界面，杂乱开关全收进幕后。',
    accent: 'var(--am-sky)',
    hlClass: 'hl--lore',
    img: '/images/nom/banners/nom-banner-001.webp',
    x: -1025,
    y: -300,
    w: 224,
    h: 262,
    ambient: {
      x: -1430,
      y: -85,
      kicker: '发送现场 · 先存后想',
      lines: ['你发出：「诺姆，打开那本书。」', '✓ 已存入本地，分配楼层 #482', '→ 唤醒幕后 Agent，界面保持安静'],
    },
    focusX: -1205,
    focusY: -175,
    focusK: 0.96,
    lead: '欢迎来逛架构图呀！这里就是你每天写故事、读剧情的工作台。如果你刚从 SillyTavern 转过来，第一眼应该会觉得清净很多——日常只要配好模型、选好预设、导入角色卡就能开聊，那些让人头大的调试开关我们都藏到幕后啦。',
    skillTitle: '诺姆划重点 · 为什么不把按钮全堆在屏幕上',
    skillText: '因为界面只管好好把故事呈现在你面前，不自己偷偷拼提示词，也不把聊天记录塞在浏览器缓存里。就算你突然刷新页面或者断网，刚写下的字也早就稳稳躺在你电脑本地了。',
    docLink: { title: '《快速开始》', href: '/docs/getting-started' },
    stCompare: {
      id: 'st-client',
      choice: '“我刚从 SillyTavern 过来，界面思路和 ST 有什么不同？”',
      playerLine: '“我平时一直用 SillyTavern，Loom 的工作台界面和 ST 的思路主要差在哪？”',
      skillCheck: '【跨界观察 · ST 迁移笔记】',
      reply: 'ST 把丰富的参数直接摊在手边，熟悉之后调起来非常顺手；Loom 选了另一种节奏——日常先只把故事留给你，复杂开关安静收在幕后，需要细调时再拉开工作区。另外你手头已有的 ST 角色卡也能直接导入，不用从零搬家。',
    },
    banter: {
      id: 'banter-client',
      choice: '“界面这么干净，是不是你们还没来得及塞按钮？”',
      playerLine: '“说实话，界面看着这么清净，是不是还没来得及把两百个开关塞上去？”',
      skillCheck: '【吐槽直觉】',
      reply: '喂！那是刻意把杂物扫进幕后好不好！真想看后台忙活的话，点底下那个小条就能随时拉出来看个够。',
      check: {
        trait: '吐槽直觉',
        difficultyLabel: '中等',
        target: 8,
        modifiers: [
          { label: '老用户看惯了满屏滑块', value: 2 },
          { label: '诺姆刚把桌面收拾干净', value: -1 },
        ],
        failReply: '诺姆眨了眨眼，顺手把你刚想点的设置面板又合上了：「才不是懒得写，真把两百个按钮摊出来，你第一眼就关网页了对吧？」',
      },
    },
    children: [
      {
        id: 'workspace',
        parentId: 'client',
        icon: 'view',
        variant: 'primary',
        title: '剧情工作区',
        mech: '先存本地再思考 · 断网不丢字',
        brief: '按下发送时先把你的话稳稳存进本地，再交棒给幕后 Agent 生成回应。',
        tags: [
          ['tRPC', 'hl--lore'],
          ['断网不丢字', 'hl--reply'],
        ],
        wx: -1305,
        wy: -320,
        w: 232,
        lead: '每次你按下发送，我都会先把你写的话存进本地数据库、领一个确定编号，然后再叫后台的 AI 开始思考。哪怕下一秒网络抽风、模型报错或者手滑关了网页，你辛苦打的一长段字也绝不会白丢！',
        skillTitle: '诺姆划重点 · 界面卡顿也不影响存档',
        skillText: '前端只管把你当前看到的分支画出来，真正的故事真相永远以本地数据库为准，不会再遇到“网页一卡聊天记录就乱掉”的惨案。',
        docLink: { title: '《一页纸心智模型》', href: '/docs/creator/mental-model' },
        contract: { 通信协议: 'tRPC (POST /trpc/<procedure>)', 并发保护: 'Expected Branch Head CAS', 源码: 'apps/studio-client/.../use-narrative-runtime.ts' },
        sourceUrl: `${REPO}apps/studio-client`,
      },
      {
        id: 'package',
        parentId: 'client',
        icon: 'codec',
        variant: 'standard',
        title: '统一角色包 v3',
        mech: '角色卡与资源打包 · 兼容 ST 导入',
        brief: '角色卡、世界书、预设与配图打进同一个包，导入前自动体检，兼容旧版 ST 角色卡。',
        tags: [
          ['v3 角色包', 'hl--trigger'],
          ['兼容 ST 卡', 'hl--lore'],
        ],
        wx: -1120,
        wy: -10,
        w: 232,
        lead: '以前想给朋友发一张复杂角色卡，是不是得 PNG、世界书 JSON、正则、插件说明分四五个文件发？在这里它们全都打包进同一个角色包里，而且你手头原有的 ST 角色卡也能直接拖进来自动转换。',
        skillTitle: '诺姆划重点 · 先体检再收进仓库',
        skillText: '导入前会自动检查文件完整度，先把头像和插画存进媒体仓，再统一登记绑定，绝不会导到一半卡死留下一堆残缺垃圾。',
        docLink: { title: '《ST → Loom 避坑对照表》', href: '/docs/ai/st-pitfalls' },
        contract: { 容器规格: 'loom.package (manifestVersion: 3)', 导入校验: '路径 / CRC / 体积预算预检', 源码: 'apps/studio-server/src/codecs/card-transfer-service.ts' },
        sourceUrl: `${REPO}apps/studio-server`,
      },
    ],
    childEdges: [
      {
        source: 'workspace',
        target: 'package',
        sSide: 'bottom',
        tSide: 'left',
        proto: 'v3',
        protoTone: 'gold',
        label: '导入与分享角色包',
        dir: '↘',
        labelSide: 1,
        labelOff: 22,
      },
    ],
  },
  {
    id: 'runtime',
    variant: 'hero',
    order: '02',
    title: '叙事与 Agent 中枢',
    subtitle: '双轨运行编排核心',
    brief: '让故事正文和 AI 的幕后思考彻底分家，每轮发给模型什么全都清晰可查。',
    accent: 'var(--am-gold)',
    hlClass: 'hl--trigger',
    img: '/images/nom/banners/nom-banner-015.webp',
    x: -310,
    y: 25,
    w: 326,
    h: 262,
    ambient: {
      x: 345,
      y: 35,
      kicker: '正在推演 · 双轨协作',
      lines: ['「旧城钟楼的铜铃响了三声……」', '↳ 从当前楼层分出平行支线 #B2', '↳ AI 主动翻出白灯档案：旧城钟楼'],
      accentFork: true,
    },
    focusX: 40,
    focusY: -285,
    focusK: 0.84,
    lead: '这里是整个 Loom Studio 的心脏！我们做了一件和传统工具很不一样的事：把“你读到的故事正文”和“AI 幕后查设定、动脑筋、调工具的工作记录”拆成了两条轨道。故事永远像书页一样干净，AI 却能在幕后像真助手一样干重活。',
    skillTitle: '诺姆划重点 · 为什么长篇跑团不再容易失控',
    skillText: '点开里面的 6 个组件就能看到一轮剧情是怎么诞生的：世界书不再盲目硬塞，拼装顺序清清楚楚能回看，AI 想改世界状态也得先过审核。',
    docLink: { title: '《一页纸心智模型》', href: '/docs/creator/mental-model' },
    stCompare: {
      id: 'st-runtime',
      choice: '“和 ST 的单轮拼装流程比，这个双轨中枢有什么不同？”',
      playerLine: '“和 ST 经典的单轮提示词拼装比起来，这套双轨 Agent 中枢主要带来了什么变化？”',
      skillCheck: '【跨界观察 · ST 迁移笔记】',
      reply: 'ST 的强项是所有条目按顺序拼成一条提示词，结构直观、自由度很高；Loom 在这之外多拆了一条「幕后工作轨」，让模型可以在动笔前自己翻查白灯世界书、核对角色状态。这样长篇设定一多，既不用全塞进上下文，正文也能保持干净。',
    },
    banter: {
      id: 'banter-runtime',
      choice: '“能把 AI 关进小黑屋，不让它乱改我的设定吗？”',
      playerLine: '“能不能把 AI 关进小黑屋？我最怕它聊嗨了自己给自己加设定。”',
      skillCheck: '【防踩坑雷达】',
      reply: '已经帮你看牢啦！没经过「受控写入闸门」签字放行，它在正文里喊破喉咙“好感度 +999”，也改不动你数据库里的半个标点。',
      check: {
        trait: '防踩坑雷达',
        difficultyLabel: '轻松',
        target: 7,
        modifiers: [
          { label: '曾被 AI 偷改过世界观', value: 2 },
          { label: '写作闸门正在值班', value: 1 },
        ],
        failReply: '你试图把 AI 关进小黑屋，结果不小心把自己锁外面了——别急，闸门钥匙还在你手里，不签字放行它什么都改不了。',
      },
    },
    children: [
      {
        id: 'timeline',
        parentId: 'runtime',
        icon: 'story',
        variant: 'standard',
        title: '正文时间线',
        mech: '任意楼层秒开分支 · 不占重复空间',
        brief: '故事的权威正文树，想试不同剧情走向随时分叉，绝不会把旧分支弄乱。',
        tags: [
          ['秒开平行分支', 'hl--lore'],
          ['防并发写花', 'hl--trigger'],
        ],
        wx: -375,
        wy: -480,
        w: 228,
        lead: '你可以把整个故事想象成一棵树。不管聊到第 50 楼还是第 500 楼，只要你突然好奇“如果刚才选另一个选项会怎样”，随时都能秒劈一条平行支线，而且前面共享的内容不用重复复制，完全不占多余硬盘。',
        skillTitle: '诺姆划重点 · 随便试错也不怕弄乱',
        skillText: '因为正文和 AI 幕后工作轨是分开存的，你在各个分支之间来回跳、重 roll，都不会把后台状态搅乱。',
        docLink: { title: '《一页纸心智模型》', href: '/docs/creator/mental-model' },
        contract: { 内部名: 'Narrative Timeline', 分叉机制: 'Zero-Copy Fork + Copy-on-Write', 并发保护: 'Expected Branch Head CAS', 源码: 'packages/application-runtime/src/runtime/narrative-runtime.ts' },
        sourceUrl: `${REPO}packages/application-runtime`,
      },
      {
        id: 'lore',
        parentId: 'runtime',
        icon: 'lore',
        variant: 'standard',
        title: '世界书三色池',
        mech: '蓝常驻 · 绿触发 · 白灯由 AI 主动翻',
        brief: '全局设定与角色设定分层挂载；几百条背景资料放进白灯档案，AI 需要时自己查。',
        tags: [
          ['蓝绿白三色池', 'hl--lore'],
          ['AI 主动翻档案', 'hl--reply'],
        ],
        wx: -320,
        wy: -260,
        w: 228,
        lead: '在 ST 里写大世界观是不是经常头疼：关键词一多，上下文瞬间就爆了？所以我们把世界书分成三色灯：蓝灯核心设定常驻、绿灯按关键词轻触发，剩下几百条冷门细节全放进白灯档案——平时不占字数，剧情聊到了由 AI 自己去翻！',
        skillTitle: '诺姆划重点 · 终于不用为了省字数忍痛删设定',
        skillText: '你可以放心把整个世界观的百科全书都放进白灯池里，而且原始设定永远只读，不怕被模型改乱。',
        docLink: { title: '《写卡与世界书指南》', href: '/docs/creator/cards' },
        contract: { 挂载模型: 'Global Pool + Card LoreMount', 检索方式: 'Native Read-Only Archive Tool', 源码: 'packages/application-runtime/src/agents/agent-turn.ts' },
        sourceUrl: `${REPO}packages/application-runtime`,
      },
      {
        id: 'prompt',
        parentId: 'runtime',
        icon: 'compose',
        variant: 'primary',
        title: 'PromptBuild 装配',
        mech: '按骨架有序拼装 · 每轮留底可回查',
        brief: '把预设、命中的世界书与对话历史按清晰结构拼成一轮请求，模型吃设定时一眼查清原因。',
        tags: [
          ['清晰拼装骨架', 'hl--trigger'],
          ['Trace 全程回看', 'hl--reply'],
        ],
        wx: 35,
        wy: -390,
        w: 234,
        lead: '调预设最崩溃的就是“模型怎么突然失忆了，到底发了什么给它？”PromptBuild 会按你定好的骨架顺序，把人设、世界书、对话历史和工具清清楚楚拼好，并且每轮都自动留一份完整快照。',
        skillTitle: '诺姆划重点 · 模型吃设定，一眼抓现行',
        skillText: '只要翻开这一轮的回看快照，哪条世界书进去了、哪条没命中、字数花在了哪一块，全都一目了然，再也不用靠玄学瞎猜调预设啦。',
        docLink: { title: '《写预设与 Agent 化思维》', href: '/docs/creator/presets' },
        contract: { 拼装顺序: 'Declarative Skeleton (DFS)', 输出产物: 'messages[] + native tools[] + Trace Snapshot', 源码: 'packages/application-runtime/src/prompt/process-prompt.ts' },
        sourceUrl: `${REPO}packages/application-runtime`,
      },
      {
        id: 'loop',
        parentId: 'runtime',
        icon: 'loop',
        variant: 'standard',
        title: 'Agent 运行循环',
        mech: '思考与调工具 · 改动前自动留快照',
        brief: '驱动 AI 完成“看上下文 → 翻资料 → 写剧情”的多步协作，动手改数据前先留退路。',
        tags: [
          ['自动检查点', 'hl--thought'],
          ['支持一键回退', 'hl--trigger'],
        ],
        wx: 435,
        wy: -460,
        w: 228,
        lead: '传统聊天是一问一答“一锤子买卖”；在这里 AI 可以在幕后多想几步——先翻一条白灯世界书，再核对角色现在的状态，心里有底了再动笔写剧情。而且只要准备改动数据，系统都会提前自动拍一张快照。',
        skillTitle: '诺姆划重点 · 写歪了随时一键退回',
        skillText: '同一条故事线里同一时间只让一轮 Agent 跑，哪怕你手快多点了一下发送，也不会把剧情和状态同时写花。',
        docLink: { title: '《写预设与 Agent 化思维》', href: '/docs/creator/presets' },
        contract: { 循环模型: 'Step → Tool → Replay Loop', 回退机制: 'Before-Image Checkpoint + Diff', 并发锁: 'Per-Session Active-Run Mutex', 源码: 'packages/application-runtime/src/agents/tool-loop.ts' },
        sourceUrl: `${REPO}packages/application-runtime`,
      },
      {
        id: 'tools',
        parentId: 'runtime',
        icon: 'gate',
        variant: 'gate',
        title: '受控写入闸门',
        mech: 'AI 想改设定与正文，必须先过审核',
        brief: 'AI 普通回复只是草稿，真正写正文、改好感度或查白灯档案都必须经过这道权限闸门。',
        tags: [
          ['授权写入', 'hl--trigger'],
          ['权限可审计', 'hl--thought'],
        ],
        wx: 460,
        wy: -145,
        w: 228,
        lead: '很多人会担心“给 AI 工具会不会把我的角色卡改坏？”这道闸门就是帮你看门的！模型只能提出“我想查什么、我想改什么”的申请，由本地程序逐项核对权限通过后才会真正执行并记账。',
        skillTitle: '诺姆划重点 · 嘴上说的不算，过闸门才算数',
        skillText: '模型自己在回复里乱写“好感度 +999”不算数，只有老老实实走过闸门授权写入的数据，才算真正发生的世界事实。',
        docLink: { title: '《写预设与 Agent 化思维》', href: '/docs/creator/presets' },
        contract: { 能力范围: 'Narrative / World State / VFS Memory / CodeAct', 执行位置: 'Local Runtime Only', 源码: 'packages/application-runtime/src/agents/tool-loop.ts' },
        sourceUrl: `${REPO}packages/application-runtime`,
      },
      {
        id: 'session',
        parentId: 'runtime',
        icon: 'work',
        variant: 'standard',
        title: '幕后工作轨',
        mech: '推理与查资料留这里，正文保持干净',
        brief: '完整记录 AI 的思考、翻书结果与报错现场，和你阅读的故事正文严格隔离。',
        tags: [
          ['双轨隔离', 'hl--lore'],
          ['只增不删留痕', 'hl--thought'],
        ],
        wx: 115,
        wy: -45,
        w: 228,
        lead: '你有没有在别的工具里见过满屏思维链和状态栏代码把故事正文搅得乱七八糟？在这里，AI 的思考过程、查了哪条世界书、遇到什么报错，全都乖乖记在幕后工作轨里，平时绝不来打扰你读故事。',
        skillTitle: '诺姆划重点 · 想查案的时候随时能翻',
        skillText: '它和你的故事正文一对一绑定着，故事归故事，干活记录归干活记录，两边互不污染。',
        docLink: { title: '《一页纸心智模型》', href: '/docs/creator/mental-model' },
        contract: { 内部名: 'Agent Session (Append-only Transcript)', 绑定关系: '1:1 Root Session ↔ Narrative Timeline', 源码: 'packages/application-runtime/src/runtime/agents-runtime.ts' },
        sourceUrl: `${REPO}packages/application-runtime`,
      },
    ],
    childEdges: [
      { source: 'timeline', target: 'prompt', sSide: 'right', tSide: 'left', tOff: -0.22, label: '读入故事正文', dir: '↘', labelSide: -1, labelOff: 22 },
      { source: 'lore', target: 'prompt', sSide: 'right', tSide: 'left', tOff: 0.22, label: '装入命中设定', dir: '↗', labelSide: 1, labelOff: 22 },
      { source: 'session', target: 'prompt', sSide: 'top', tSide: 'bottom', label: '带入工作记忆', dir: '↑', labelSide: -1, labelOff: 22 },
      { source: 'prompt', target: 'loop', sSide: 'right', tSide: 'left', proto: 'CTX', protoTone: 'gold', label: '拼好的本轮请求', dir: '↗', labelSide: -1, labelOff: 22 },
      { source: 'loop', target: 'tools', sSide: 'bottom', tSide: 'top', label: '发起工具请求', dir: '↓', labelSide: 1, labelOff: 22 },
      { source: 'tools', target: 'session', sSide: 'left', tSide: 'right', label: '写回执行结果', dir: '↙', labelSide: 1, labelOff: 22 },
    ],
  },
  {
    id: 'external',
    variant: 'gate',
    order: '05',
    title: '外部模型边界',
    subtitle: '唯一联网出口',
    brief: '整套系统唯一联网的地方：只发本轮拼好的内容，绝不上传你的故事库。',
    accent: 'var(--am-coral)',
    hlClass: 'hl--trigger',
    img: '/images/nom/banners/nom-banner-008.webp',
    x: 1080,
    y: -260,
    w: 224,
    h: 224,
    ambient: {
      x: 960,
      y: -30,
      kicker: '唯一联网出口 · 单轮只读',
      lines: ['收到模型续写：「铜铃声穿过雨幕…」', '收到模型请求：写入新剧情节点', '完整故事库与密钥始终留在本地'],
    },
    focusX: 1290,
    focusY: -185,
    focusK: 0.96,
    lead: '你看整张图就会发现，只有最右边这一条虚线会跨出你的电脑！不管是接 OpenAI、Claude、Gemini 还是本地模型，发出去的永远只有这一轮刚拼好的内容，你的完整故事库绝不会偷偷上传。',
    skillTitle: '诺姆划重点 · 没连线就是最好的安全感',
    skillText: '外部模型碰不到你的本地数据库，也看不到你的其它角色卡；它只能回答或提议，真正动手改数据的权力永远握在你自己电脑里。',
    docLink: { title: '《常见报错与急救手册》', href: '/docs/troubleshooting' },
    stCompare: {
      id: 'st-external',
      choice: '“接各家 API 和本地模型的方式，和 ST 有什么区别？”',
      playerLine: '“接 API 和本地模型这块，和 ST 比起来有什么不一样的地方？”',
      skillCheck: '【跨界观察 · ST 迁移笔记】',
      reply: '和 ST 一样，Loom 也是纯本地运行、支持主流云端 API 和本地模型，不会把你锁在某一家服务商。主要区别在于我们在出口做了一层统一转换，换模型时尽量不用重改角色卡和工具格式，API Key 也由系统钥匙串单独保管。',
    },
    banter: {
      id: 'banter-external',
      choice: '“模型厂商会偷看我半夜写的羞耻剧情吗？”',
      playerLine: '“严肃问题：模型厂商会不会偷看我半夜三点写的羞耻剧情？”',
      skillCheck: '【隐私嗅觉】',
      reply: '你的本地故事库和别的存档它们完全摸不到；不过这一轮发出去的对话本身，毕竟要经过你配的 API——实在太羞耻的话，记得接本地模型呀（小声）。',
      check: {
        trait: '隐私嗅觉',
        difficultyLabel: '有点悬',
        target: 9,
        modifiers: [
          { label: '凌晨三点的创作灵感', value: 1 },
          { label: '你刚问出了大家都在想的事', value: 1 },
          { label: '云端 API 终究要收本轮正文', value: -1 },
        ],
        failReply: '诺姆假装没听见后半句，认真指了指右边那条虚线：「总之本地库绝不会上传，至于发出去的那一轮……要不试试接本地 Ollama？」',
      },
    },
    children: [
      {
        id: 'gateway',
        parentId: 'external',
        icon: 'adapter',
        variant: 'primary',
        title: 'AI Gateway',
        mech: '统一对接各家模型 · 发请求时才注密',
        brief: '抹平 OpenAI、Claude、Gemini 与各类中转站接口差异，密钥只在发包瞬间注入。',
        tags: [
          ['多模型统一', 'hl--lore'],
          ['瞬时注密', 'hl--trigger'],
        ],
        wx: 1360,
        wy: -350,
        w: 232,
        lead: '各家模型接口格式五花八门，换个服务商经常连流式输出和工具格式都变了。AI Gateway 就在出口处帮你把它们全翻译成同一种语言，让你换模型时不用折腾预设和角色卡。',
        skillTitle: '诺姆划重点 · 密钥不进提示词，也不进前端',
        skillText: '你的 API Key 不会提前拿出来到处传，只在真正发出网络请求的那一毫秒，从系统密钥环临时取用一下。',
        docLink: { title: '《常见报错与急救手册》', href: '/docs/troubleshooting' },
        contract: { 适配层: 'Vercel AI SDK Adapters', 凭据注入: 'Just-in-Time Keyring Resolve', 源码: 'packages/ai-gateway/src/gateway.ts' },
        sourceUrl: `${REPO}packages/ai-gateway`,
      },
      {
        id: 'provider',
        parentId: 'external',
        icon: 'cloud',
        variant: 'gate',
        title: '外部模型服务商',
        mech: '只做单轮推理 · 随时切换无锁定',
        brief: '只负责接收本轮上下文并返回续写或工具意图，不托管你的任何长期资产。',
        tags: [
          ['单轮推理', 'hl--trigger'],
          ['随时切换', 'hl--reply'],
        ],
        wx: 1275,
        wy: -15,
        w: 232,
        lead: '服务商在这里就只是“借来用一下的大脑”：给它这一轮拼好的内容，它吐回文字或工具请求。今天用 Claude、明天切 Gemini 或本地 Ollama，你的故事资产完全不会被某一家绑死。',
        skillTitle: '诺姆划重点 · 资产永远属于你自己',
        skillText: '就算哪天停用某家 API，你的角色卡、世界书和所有分支剧情都完完整整躺在你自己硬盘里。',
        docLink: { title: '《快速开始》', href: '/docs/getting-started' },
        contract: { 边界约束: 'Stateless Single-Turn Projection', 源码: 'packages/ai-gateway/src/provider-registry.ts' },
        sourceUrl: `${REPO}packages/ai-gateway`,
      },
    ],
    childEdges: [
      {
        source: 'gateway',
        target: 'provider',
        sSide: 'bottom',
        tSide: 'right',
        proto: 'HTTPS',
        protoTone: 'gold',
        label: '流式推理请求',
        dir: '↙',
        dashed: true,
        labelSide: 1,
        labelOff: 22,
      },
    ],
  },
  {
    id: 'extensions',
    variant: 'sticker',
    order: '04',
    title: '开放扩展宿主',
    subtitle: '沙盒插件与声明式脚本',
    brief: '角色卡点名才上场，插件各守边界不打架，脚本只改显示不毁原文。',
    accent: 'var(--am-lilac)',
    hlClass: 'hl--thought',
    img: '/images/nom/stickers/fullbody/working.webp',
    x: -1270,
    y: 545,
    w: 244,
    h: 146,
    ambient: {
      x: -1415,
      y: 710,
      kicker: 'Loom Script · 原文无损',
      lines: ['规则：给台词加上斜体强调', '范围：仅改界面显示，不碰原文', '沙盒运行 · 无法触碰本地数据库'],
    },
    focusX: -985,
    focusY: 635,
    focusK: 0.96,
    lead: '用过 ST 插件的小伙伴一定懂那种痛：装了十几个扩展后动不动互相打架，换一张纯文角色卡还得手动关掉一堆正则。在 Loom 里，扩展装好只是放进工具箱，只有角色卡点名采用了才会上场！',
    skillTitle: '诺姆划重点 · 看图就知道插件为什么不越权',
    skillText: '你仔细看画布，开放扩展宿主和右边的「本地权威底座」之间根本没有连线——插件只能在沙盒里往中枢递能力，完全碰不到你的数据库和密钥。',
    docLink: { title: '《写插件与脚本指南》', href: '/docs/creator/plugins' },
    stCompare: {
      id: 'st-extensions',
      choice: '“装插件和写正则，和 ST 的扩展生态有什么不同？”',
      playerLine: '“我在 ST 里习惯装各种插件和正则，Loom 这边的扩展机制有什么不同？”',
      skillCheck: '【跨界观察 · ST 迁移笔记】',
      reply: 'ST 的社区扩展非常丰富、几乎什么都能深度魔改；Loom 则更偏向“按角色卡点名启用”和沙盒隔离。扩展装好后安静待在工具箱里，只有某张卡声明需要时才上场；显示规则也不改动原文，在不同风格的卡之间切换时省心不少。',
    },
    banter: {
      id: 'banter-extensions',
      choice: '“装十个插件会不会直接把页面炸白屏？”',
      playerLine: '“我以前一不小心把插件装多了页面就罢工，这里不会吧？”',
      skillCheck: '【稳态直觉】',
      reply: '放心啦，每个扩展都住独立沙盒隔间，谁抽风只断谁的电，绝不连累你正在读的故事正文。',
      check: {
        trait: '稳态直觉',
        difficultyLabel: '中等',
        target: 8,
        modifiers: [
          { label: '扩展各自住独立沙盒', value: 2 },
          { label: '你手痒又想装五个新脚本', value: -1 },
        ],
        failReply: '虽然你这次手气一般，但页面真不会炸白屏！哪怕某个扩展突然罢工，也只会在自己隔间里熄灯，正文照常读。',
      },
    },
    children: [
      {
        id: 'host',
        parentId: 'extensions',
        icon: 'host',
        variant: 'primary',
        title: '扩展宿主',
        mech: '沙盒隔离 · 只能走授权接口贡献能力',
        brief: '以独立身份隔离每个扩展，统一管理工具、界面渲染器与资源注册。',
        tags: [
          ['沙盒隔离', 'hl--thought'],
          ['按卡点名启用', 'hl--lore'],
        ],
        wx: -890,
        wy: 525,
        w: 232,
        lead: '插件不再靠暴力往网页里塞脚本硬改界面，而是通过扩展宿主领一份受控权限，老老实实登记自己能提供什么工具或自定义界面组件。',
        skillTitle: '诺姆划重点 · 谁需要，谁点名',
        skillText: '全局装好只代表“工具箱里有它”，换一张干净的纯文角色卡时，它绝对不会偷偷跑出来抢戏。',
        docLink: { title: '《扩展包开发规格》', href: '/docs/ai/extension-package' },
        contract: { 内部名: 'Extension Host', 作用域: 'Global Install / Card Explicit Opt-in', 源码: 'packages/extension-sdk/extension-host/src/index.ts' },
        sourceUrl: `${REPO}packages/extension-sdk`,
      },
      {
        id: 'script',
        parentId: 'extensions',
        icon: 'script',
        variant: 'standard',
        title: 'Loom Script',
        mech: '纯声明式改显示 · 永远保留原始正文',
        brief: '用声明式规则搞定文本美化、提示词预处理与信息提取，零任意脚本风险。',
        tags: [
          ['不毁原始正文', 'hl--reply'],
          ['零任意 JS 风险', 'hl--thought'],
        ],
        wx: -1075,
        wy: 755,
        w: 228,
        lead: '想给台词加个斜体高亮、隐藏状态栏标记，或者提取角色属性？Loom Script 用纯声明式规则就能搞定，而且只在显示或拼装那一刻生效，数据库里的原始正文永远原封不动。',
        skillTitle: '诺姆划重点 · 关掉规则，原文立刻复原',
        skillText: '再也不用害怕写错一条正则把几百楼聊天记录永久改坏，随时关掉或者修改规则都能无损恢复。',
        docLink: { title: '《LoomScript 规则规格》', href: '/docs/ai/loom-script' },
        contract: { 管线阶段: 'Prompt / Display / Extractor', 运行模式: 'Pure Declarative Pipeline (No Eval)', 源码: 'packages/application-runtime/src/scripts/loom-script-text-pipeline.ts' },
        sourceUrl: `${REPO}packages/application-runtime`,
      },
    ],
    childEdges: [
      {
        source: 'host',
        target: 'script',
        sSide: 'bottom',
        tSide: 'right',
        label: '挂载声明式脚本',
        dir: '↙',
        labelSide: 1,
        labelOff: 22,
      },
    ],
  },
  {
    id: 'vault',
    variant: 'foundation',
    order: '03',
    title: '本地权威底座',
    subtitle: '三层物理隔离存储',
    brief: '所有故事、图片与密钥都留在自己电脑里，按用途分成三层互不干扰。',
    accent: 'var(--am-mint)',
    hlClass: 'hl--reply',
    img: '/images/nom/banners/nom-banner-003.webp',
    x: -145,
    y: 565,
    w: 364,
    h: 132,
    ambient: {
      x: -360,
      y: 735,
      kicker: '本地主权 · 自动护盾',
      lines: ['故事库：3 天自动热备已更新 ✓', '媒体仓：同一张图多分支只存一份', '密钥环：API Key 由系统安全托管'],
    },
    focusX: 270,
    focusY: 680,
    focusK: 0.92,
    lead: '你的故事、角色卡、立绘和 API 密钥全部存在自己电脑上！但我们没把它们一股脑塞进一堆零散的 JSON 文件里，而是拆成“故事账本、媒体仓库、系统密钥环”三层，各管各的互不拖累。',
    skillTitle: '诺姆划重点 · 告别越聊越卡和手滑心碎',
    skillText: '默认开启 3 天滚动自动热备，手滑删掉的角色卡和故事线也会先躺进 30 天回收站，随时都能救回来。',
    docLink: { title: '《一页纸心智模型》', href: '/docs/creator/mental-model' },
    stCompare: {
      id: 'st-vault',
      choice: '“数据存本地的方式，和 ST 直接存文件夹有什么区别？”',
      playerLine: '“ST 是直接用文件夹和 JSON 存聊天记录的，Loom 改用数据库有什么考虑？”',
      skillCheck: '【跨界观察 · ST 迁移笔记】',
      reply: 'ST 直接存文件夹的好处是手动翻看非常直观；Loom 把故事账本、图片媒体仓和系统密钥环分开存，主要是照顾长篇多分支时的读写速度，顺手把 3 天自动热备和 30 天回收站做成了默认配置，平时可以少操一份备份的心。',
    },
    banter: {
      id: 'banter-vault',
      choice: '“如果我手滑把写了三百轮的存档删了怎么办？”',
      playerLine: '“假如我凌晨两点迷迷糊糊，手滑把写了三百轮的存档删了呢？”',
      skillCheck: '【抢救手速】',
      reply: '先别慌！删掉的高价值数据会先进 30 天回收站，旁边还有自动留的 3 天热备，够你反悔好几次了——不过还是早点睡觉吧。',
      check: {
        trait: '抢救手速',
        difficultyLabel: '中等',
        target: 8,
        modifiers: [
          { label: '30 天回收站正在兜底', value: 2 },
          { label: '凌晨两点困到眼花', value: -2 },
        ],
        failReply: '你的 Ctrl+Z 按空了！好在不用靠手速——高价值数据默认进 30 天回收站，旁边还躺着 3 天自动热备，明天睡醒再捞也来得及。',
      },
    },
    children: [
      {
        id: 'sqlite',
        parentId: 'vault',
        icon: 'sqlite',
        variant: 'primary',
        title: 'SQLite 本地库',
        mech: '故事与状态总账 · 3 天热备 + 回收站',
        brief: '结构化保存所有角色卡、剧情分支与世界状态，再长的故事也能瞬间检索。',
        tags: [
          ['3 天自动热备', 'hl--trigger'],
          ['30 天回收站', 'hl--reply'],
        ],
        wx: 285,
        wy: 555,
        w: 240,
        lead: '比起传统工具把几千条对话塞进单个大文本文件，用 SQLite 存账本，就算几十万字的长篇大作也照样秒开、秒搜、秒切分支，再配合自动热备和回收站，彻底告别坏档焦虑。',
        skillTitle: '诺姆划重点 · 三层防手滑护盾',
        skillText: '编辑区随时撤销 + 删掉先进 30 天回收站 + 底层 3 天自动热备，怎么折腾都有退路。',
        docLink: { title: '《一页纸心智模型》', href: '/docs/creator/mental-model' },
        contract: { 核心表: 'cards / timelines / states / transcripts', 备份策略: '3-Day Rolling Hot Backup + 30-Day Trash', 源码: 'packages/application-data/src/agent/store.ts' },
        sourceUrl: `${REPO}packages/application-data`,
      },
      {
        id: 'blob',
        parentId: 'vault',
        icon: 'bytes',
        variant: 'standard',
        title: 'Blob 媒体仓',
        mech: '图片与数据库分离 · 多分支共享不翻倍',
        brief: '头像和背景图按内容指纹单独存放，同一张图在十条分支里复用也只占一份硬盘。',
        tags: [
          ['自动去重省空间', 'hl--reply'],
          ['防写入损坏', 'hl--lore'],
        ],
        wx: 15,
        wy: 805,
        w: 228,
        lead: '大体积的头像、立绘和背景图全部从数据库里搬出来单独放好。不管你开多少条平行支线、导入多少次同款立绘，硬盘上永远只占一份空间！',
        skillTitle: '诺姆划重点 · 断电也不会留半截坏图',
        skillText: '图片先存临时区、验完指纹再正式入库，就算保存那一瞬间断电也不会把媒体仓写坏。',
        docLink: { title: '《ST → Loom 避坑对照表》', href: '/docs/ai/st-pitfalls' },
        contract: { 寻址方式: 'SHA-256 Content Addressable Store', 落盘流程: 'Staging → Hash → Finalize', 源码: 'packages/asset-store/src/blobs/store.ts' },
        sourceUrl: `${REPO}packages/asset-store`,
      },
      {
        id: 'keyring',
        parentId: 'vault',
        icon: 'secret',
        variant: 'standard',
        title: '系统密钥环',
        mech: 'API Key 交给系统托管 · 数据库零明文',
        brief: 'API 密钥只交给操作系统的安全钥匙串保管，备份或分享配置时不会泄露密钥。',
        tags: [
          ['系统钥匙串托管', 'hl--trigger'],
          ['备份不泄密', 'hl--reply'],
        ],
        wx: 535,
        wy: 790,
        w: 228,
        lead: '你的 API Key 明文从来不会写进配置文件或数据库里，而是直接交给 macOS / Windows 自己的系统钥匙串保管，数据库里只记一个代号。',
        skillTitle: '诺姆划重点 · 打包备份也不怕漏 Key',
        skillText: '哪怕你把整个数据目录打包搬家，或者装了第三方扩展，它们也完全拿不到你的明文 API 密钥。',
        docLink: { title: '《常见报错与急救手册》', href: '/docs/troubleshooting' },
        contract: { 托管后端: 'OS Keyring Backend', 存储原则: 'Zero Plaintext Secrets in SQLite', 源码: 'apps/studio-server/src/server.ts' },
        sourceUrl: `${REPO}apps/studio-server`,
      },
    ],
    childEdges: [
      { source: 'blob', target: 'sqlite', sSide: 'top', tSide: 'left', label: '图片引用登记', dir: '↗', labelSide: -1, labelOff: 22 },
      { source: 'keyring', target: 'sqlite', sSide: 'top', tSide: 'right', label: '密钥代号引用', dir: '↖', labelSide: 1, labelOff: 22 },
    ],
  },
];

export const MACRO_EDGES: MacroEdgeSpec[] = [
  { id: 'me-cl-rt', source: 'client', target: 'runtime', sSide: 'right', tSide: 'left', sOff: 0.1, tOff: -0.22, proto: 'tRPC', protoTone: 'lore', label: '发送正文与开新轮', dir: '→', labelSide: -1, labelOff: 22 },
  { id: 'me-cl-ex', source: 'client', target: 'extensions', sSide: 'bottom', tSide: 'top', sOff: 0.3, tOff: 0.2, label: '按卡启用扩展', dir: '↓', labelSide: -1, labelOff: 22 },
  { id: 'me-ex-rt', source: 'extensions', target: 'runtime', sSide: 'top', tSide: 'left', sOff: 0.34, tOff: 0.26, proto: 'ctx', protoTone: 'lilac', label: '沙盒内贡献能力', dir: '↗', labelSide: -1, labelOff: 22 },
  { id: 'me-rt-va', source: 'runtime', target: 'vault', sSide: 'bottom', tSide: 'top', sOff: 0.15, tOff: -0.15, proto: 'SQLite', protoTone: 'mint', label: '读写本地故事库', dir: '↓', labelSide: 1, labelOff: 22 },
  { id: 'me-rt-net', source: 'runtime', target: 'external', sSide: 'right', tSide: 'left', sOff: 0.28, tOff: 0.15, proto: 'HTTPS', protoTone: 'gold', label: '仅发本轮拼好的内容', dir: '→', dashed: true, labelSide: -1, labelOff: 22 },
];

export const QUESTS: QuestSpec[] = [
  {
    id: 'turn',
    num: '01',
    title: '演练 · 写下一句剧情',
    shortTitle: '写下一句剧情',
    steps: [
      { hub: 'client', node: 'workspace', beat: '你在剧情工作区发出一句：「诺姆，打开那本书。」——画面干干净净，后台立刻接手！' },
      { hub: 'runtime', node: 'timeline', beat: '第一步不是急着去问 AI，而是先把你写的话稳稳存进正文时间线，拿到编号，断网也不丢字。' },
      { hub: 'runtime', node: 'session', beat: '正文存好后，对应的幕后工作轨就醒过来啦，准备在后台替你跑思考和工具调用。' },
      { hub: 'runtime', node: 'prompt', beat: 'PromptBuild 按骨架把人设、命中的世界书和对话历史拼装整齐，顺手留一份可回查的快照。' },
      { hub: 'runtime', node: 'loop', beat: 'Agent 进入运行循环，准备动手改数据前先自动拍好检查点，再把拼好的请求送到出口。' },
      { hub: 'external', node: 'gateway', beat: '来到唯一联网的地方：AI Gateway 在发包瞬间从系统钥匙串取密，只送出这一轮拼好的内容。' },
      { hub: 'runtime', node: 'tools', beat: '模型返回续写和改状态的申请，得先过本地受控写入闸门核对权限，通过才算数。' },
      { hub: 'vault', node: 'sqlite', beat: '新剧情稳稳沉淀进本地 SQLite 故事库并更新热备，你在屏幕上看到流畅的新回复，这一轮圆满收工！' },
    ],
  },
  {
    id: 'lore',
    num: '02',
    title: '演练 · 世界书主动检索',
    shortTitle: '世界书主动检索',
    steps: [
      { hub: 'runtime', node: 'lore', beat: '假设你写了 128 条世界书：蓝灯核心常驻、绿灯轻触发，剩下上百条冷门设定都安静躺在白灯档案里。' },
      { hub: 'runtime', node: 'prompt', beat: '这一轮拼装时，PromptBuild 不会把 128 条全硬塞进去，只装蓝灯和命中的绿灯，上下文轻盈得很。' },
      { hub: 'runtime', node: 'loop', beat: '模型读到剧情里提到了“旧城钟楼”，自己发现缺背景资料，主动向本地发起翻查白灯档案的请求！' },
      { hub: 'runtime', node: 'tools', beat: '写入闸门放行只读检索工具，精准抽出「旧城钟楼」这一条设定递给模型，既懂设定又不爆字数。' },
    ],
  },
];

export const SWARM_AGENTS: SwarmAgentSpec[] = [
  {
    id: 'agent-writer',
    name: 'Agent',
    color: '#d7b25a',
    waypoints: [
      { x: -1240, y: -290, action: '先存正文再开跑', hub: 'client' },
      { x: -320, y: -440, action: '登记时间线节点', hub: 'runtime' },
      { x: 65, y: -360, action: '拼装本轮上下文', hub: 'runtime' },
      { x: 465, y: -425, action: '进入思考循环', hub: 'runtime' },
      { x: 1330, y: -315, action: '仅发本轮内容出网', hub: 'external' },
      { x: 490, y: -115, action: '过闸门审核写入', hub: 'runtime' },
      { x: 310, y: 585, action: '写入本地故事库', hub: 'vault' },
    ],
  },
  {
    id: 'agent-lore',
    name: 'Lore Scout',
    color: '#9ec2df',
    waypoints: [
      { x: -290, y: -230, action: '翻查白灯世界书', hub: 'runtime' },
      { x: -860, y: 555, action: '检查角色卡扩展', hub: 'extensions' },
      { x: -1040, y: 785, action: '无损套用显示规则', hub: 'extensions' },
      { x: 145, y: -15, action: '记入幕后工作轨', hub: 'runtime' },
      { x: 45, y: 830, action: '核对媒体仓去重', hub: 'vault' },
    ],
  },
];

export const GLOBAL_BANTERS: BanterSpec[] = [
  {
    id: 'global-poke-hat',
    choice: '（伸手戳一下诺姆）“说实话，这些后端代码你真的全看懂了吗？”',
    playerLine: '（你伸手轻轻戳了戳诺姆的肩膀）“说实话，这些架构你真的全看懂了吗？”',
    skillCheck: '【拆台直觉】',
    reply: '呜哇别突然戳人呀！好吧我老实交代：架构图我全背熟了，至于底下那几万行 TypeScript……我都好好折进「开发者技术契约」里交给程序员了！',
    check: {
      trait: '拆台直觉',
      difficultyLabel: '有点悬',
      target: 9,
      modifiers: [
        { label: '诺姆今天刚熬夜背完文档', value: -1 },
        { label: '你的提问直击要害', value: 2 },
      ],
      failReply: '诺姆一把按住你的手指，面不改色地甩出一句「Expected Branch Head CAS」——虽然她自己耳朵也红了，但气势上你输了。',
    },
  },
  {
    id: 'global-just-play',
    choice: '“我其实一个字都没看懂，你就说现在能不能直接玩吧。”',
    playerLine: '“坦白说，我一个字都没看懂，你就告诉我现在能不能直接玩吧。”',
    skillCheck: '【务实直觉】',
    reply: '太好了，其实我也觉得刚才讲得有点像在开架构评审会。能玩！直接去下载页三条命令就能跑起来，这些管线反正会在后台自己安静转。',
    check: {
      trait: '务实直觉',
      difficultyLabel: '轻松',
      target: 6,
      modifiers: [
        { label: '只想赶紧开一局跑团', value: 2 },
        { label: '被专业名词晃得眼晕', value: 1 },
      ],
      failReply: '你本来想直接跳过说明去下载，结果手一滑又多看了两条连线——别挣扎了，点上面导航去下载页吧，三条命令真能直接玩！',
    },
  },
  {
    id: 'global-slacking',
    choice: '“画布上乱跑的那两个鼠标指针，是在假装很忙吗？”',
    playerLine: '“等等，画布上那两个到处乱跑的 Agent 指针，是不是在假装自己很忙？”',
    skillCheck: '【摸鱼雷达】',
    reply: '嘘——被你看穿了。其实它们只是趁你没动鼠标的时候出来巡逻热身，顺便演示一下消息怎么在模块之间跑，点左下角「巡游中」就能让它们下班。',
    check: {
      trait: '摸鱼雷达',
      difficultyLabel: '中等',
      target: 8,
      modifiers: [
        { label: '你盯着指针看了超过三秒', value: 2 },
        { label: '它们演得还挺像那么回事', value: -1 },
      ],
      failReply: '两个指针听到你怀疑，立刻加速在画布上假装对齐了两趟世界书。点左下角「巡游中」就能让它们原地歇会儿。',
    },
  },
  {
    id: 'global-dinner',
    choice: '“别讲架构了，今晚吃什么？”',
    playerLine: '“先停一下，架构先放放，你觉得今晚吃什么比较好？”',
    skillCheck: '【干饭直觉】',
    reply: '……在技术架构图里问看板娘晚饭吃什么，你倒是很放松嘛。那我投热汤面一票，吃完正好精神抖擞回来写两轮剧情。',
    check: {
      trait: '干饭直觉',
      difficultyLabel: '有点悬',
      target: 9,
      modifiers: [
        { label: '看架构图确实费脑子', value: 1 },
        { label: '这里是正经文档页', value: -2 },
      ],
      failReply: '诺姆认真思索了三秒，然后翻开世界书抽屉：「查无此菜。不过照你的手气，今天外卖大概率会忘记给餐具，记得备注！」',
    },
  },
];
