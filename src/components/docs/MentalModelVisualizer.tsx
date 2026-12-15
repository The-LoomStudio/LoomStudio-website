import { useMemo, useState } from 'react';
import {
  Background,
  BackgroundVariant,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Cpu, Sparkles } from 'lucide-react';
import './docs-visuals.css';

interface PipelineNodeData extends Record<string, unknown> {
  title: string;
  sub: string;
  tone: 'mint' | 'yellow' | 'lilac' | 'paper';
  selected: boolean;
  dimmed: boolean;
}

const NODE_DETAILS: Record<
  string,
  {
    title: string;
    summary: string;
    io: string;
    tip: string;
    neighbors: string[];
  }
> = {
  card: {
    title: '角色卡与绑定资源',
    summary: '只管内容怎么归档和维护，包含角色设定、开场白、角色专属世界书与脚本。',
    io: '本地角色文件 → 本轮待选来源',
    tip: '文件夹层级只影响归档和同组内的相对次序，不直接决定发给模型的绝对位置。',
    neighbors: ['activation'],
  },
  lore: {
    title: '世界书（三色灯）',
    summary: '按常驻、关键词与仅 AI 检索三种模式管理设定，防止长篇剧情把上下文撑爆。',
    io: '词条正文 + 目标锚点 → 本轮激活贡献',
    tip: '必须给条目指定有效的目标锚点（如 @lore.stable），且上级文件夹不能被停用。',
    neighbors: ['activation'],
  },
  preset: {
    title: '预设装配骨架',
    summary: '用有序树和语义锚点定义最终提示词的排版顺序，彻底替代传统全局数字深度。',
    io: '预设条目 + 语义锚点 → 确定性装配顺序',
    tip: '换一套预设时，只要语义锚点名称一致，世界书会自动落到新预设的对应位置。',
    neighbors: ['build'],
  },
  activation: {
    title: '动态激活引擎',
    summary: '区分「开关打开」和「本轮生效」：结合剧情关键词、状态条件或助手检索决定纳入哪些词条。',
    io: '候选词条 + 当前剧情 → 本轮生效列表与跳过原因',
    tip: '开着不等于每轮都发给模型；绿灯和白灯未命中时占用 0 Token。',
    neighbors: ['card', 'lore', 'build'],
  },
  build: {
    title: '锚点装配编译',
    summary: '沿预设树遍历，把本轮生效的条目注入对应锚点，再展开会话历史与工具声明。',
    io: '预设骨架 + 生效词条 → 最终发送给模型的消息列表',
    tip: '所有加工只作用于本轮编译结果，绝不会改写已经保存的正文节点。',
    neighbors: ['preset', 'activation', 'gateway'],
  },
  gateway: {
    title: '模型网关与 Trace 追踪',
    summary: '把消息转换为对应服务商的请求协议，同时记录每条设定的命中原因、差异与 Token 估算。',
    io: '消息列表 → 模型流式回复 + 完整构建追踪记录',
    tip: '角色跑偏或世界书没生效时，先看 Trace 里的实际消息列表，不用盲删设定。',
    neighbors: ['build', 'render'],
  },
  render: {
    title: '正文呈现与扩展渲染',
    summary: '在故事工作台展示模型回复，并按授权执行样式增强、正则替换或自定义视觉渲染。',
    io: '模型输出 + 渲染规则 → 页面呈现与可回退的状态变更',
    tip: '自定义 CSS 或主题把界面玩崩时，按 Ctrl + Alt + Shift + T 即可一键恢复。',
    neighbors: ['gateway'],
  },
};

function PaperNode({ data }: NodeProps<Node<PipelineNodeData>>) {
  const toneClass =
    data.tone === 'mint'
      ? ' mm-paper-node--mint'
      : data.tone === 'yellow'
        ? ' mm-paper-node--yellow'
        : data.tone === 'lilac'
          ? ' mm-paper-node--lilac'
          : '';
  return (
    <div
      className={`mm-paper-node${toneClass}${data.selected ? ' is-selected' : ''}${data.dimmed ? ' is-dimmed' : ''}`}
    >
      <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />
      <div className="mm-paper-node__title">{data.title}</div>
      <div className="mm-paper-node__sub">{data.sub}</div>
      <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />
    </div>
  );
}

const nodeTypes = { paper: PaperNode };

const SAMPLE_PROMPTS = [
  {
    id: 'market',
    label: '雨夜潜入镜市黑市',
    text: '我拉起风衣领子，推开镜市地下黑市的铁门，雨点顺着门缝滴进昏暗的走廊。',
  },
  {
    id: 'tavern',
    label: '在酒馆和艾莉丝闲聊',
    text: '我在酒馆吧台坐下，问艾莉丝今天有没有听到什么新鲜传闻。',
  },
  {
    id: 'history',
    label: '追问十年前旧案',
    text: '我压低声音问她：十年前浮空城坠落那天，档案室里到底烧掉了什么？',
  },
];

interface SimEntry {
  id: string;
  name: string;
  mode: 'always' | 'keyword' | 'ai';
  anchor: string;
  keywords?: string[];
  tokens: number;
}

const SIM_ENTRIES: SimEntry[] = [
  {
    id: 'world-laws',
    name: '世界观底层铁律与文风',
    mode: 'always',
    anchor: '@lore.stable',
    tokens: 180,
  },
  {
    id: 'black-market',
    name: '镜市地下黑市规则',
    mode: 'keyword',
    anchor: '@lore.stable',
    keywords: ['镜市', '黑市', '雨'],
    tokens: 240,
  },
  {
    id: 'alice-tavern',
    name: '艾莉丝酒馆日常与口癖',
    mode: 'keyword',
    anchor: '@char.description',
    keywords: ['艾莉丝', '酒馆'],
    tokens: 210,
  },
  {
    id: 'skycity-archive',
    name: '浮空城十年旧案完整年表',
    mode: 'ai',
    anchor: '@lore.stable',
    tokens: 680,
  },
];

export default function MentalModelVisualizer() {
  const [activeTab, setActiveTab] = useState<'pipeline' | 'lights'>('pipeline');
  const [selectedId, setSelectedId] = useState<string>('build');
  const [promptId, setPromptId] = useState<string>('market');
  const [disabledIds, setDisabledIds] = useState<Record<string, boolean>>({});
  const [agentFetched, setAgentFetched] = useState<boolean>(false);

  const selectedDetail = NODE_DETAILS[selectedId] ?? NODE_DETAILS.build;

  const nodes = useMemo<Node<PipelineNodeData>[]>(() => {
    const related = new Set([selectedId, ...selectedDetail.neighbors]);
    const mk = (
      id: string,
      x: number,
      y: number,
      title: string,
      sub: string,
      tone: PipelineNodeData['tone'],
    ): Node<PipelineNodeData> => ({
      id,
      type: 'paper',
      position: { x, y },
      draggable: false,
      selectable: true,
      data: {
        title,
        sub,
        tone,
        selected: selectedId === id,
        dimmed: !related.has(id),
      },
    });
    return [
      mk('card', 12, 22, '角色卡', '设定与绑定资产', 'mint'),
      mk('lore', 12, 126, '世界书', '蓝 / 绿 / 白三色灯', 'mint'),
      mk('preset', 12, 230, '预设骨架', '有序树与语义锚点', 'paper'),
      mk('activation', 202, 74, '激活引擎', '开关 ≠ 本轮生效', 'yellow'),
      mk('build', 384, 146, '锚点装配', '按骨架顺序注入', 'yellow'),
      mk('gateway', 568, 82, '网关与 Trace', '模型调用 + 追踪', 'lilac'),
      mk('render', 568, 210, '正文渲染', '页面呈现与扩展', 'lilac'),
    ];
  }, [selectedId, selectedDetail]);

  const edges = useMemo<Edge[]>(() => {
    const pairs: Array<[string, string]> = [
      ['card', 'activation'],
      ['lore', 'activation'],
      ['activation', 'build'],
      ['preset', 'build'],
      ['build', 'gateway'],
      ['gateway', 'render'],
    ];
    return pairs.map(([source, target]) => {
      const active = source === selectedId || target === selectedId;
      return {
        id: `${source}-${target}`,
        source,
        target,
        animated: active,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: active ? '#293238' : '#9aa8ae',
        },
        style: {
          stroke: active ? '#293238' : '#b2bec3',
          strokeWidth: active ? 2 : 1.3,
        },
      };
    });
  }, [selectedId]);

  const currentPrompt = SAMPLE_PROMPTS.find((p) => p.id === promptId) ?? SAMPLE_PROMPTS[0];

  const evaluatedEntries = useMemo(() => {
    return SIM_ENTRIES.map((entry) => {
      const enabled = !disabledIds[entry.id];
      if (!enabled) {
        return { ...entry, enabled, active: false, reason: '已停用' };
      }
      if (entry.mode === 'always') {
        return { ...entry, enabled, active: true, reason: '常驻生效' };
      }
      if (entry.mode === 'keyword') {
        const hit = entry.keywords?.find((kw) => currentPrompt.text.includes(kw));
        return {
          ...entry,
          enabled,
          active: Boolean(hit),
          reason: hit ? `命中「${hit}」` : '未命中',
        };
      }
      return {
        ...entry,
        enabled,
        active: agentFetched,
        reason: agentFetched ? '助手已临时挂载' : '0 Token 待命',
      };
    });
  }, [currentPrompt, disabledIds, agentFetched]);

  const activeTokens = evaluatedEntries
    .filter((e) => e.active)
    .reduce((sum, e) => sum + e.tokens, 0);
  const savedTokens = SIM_ENTRIES.reduce((sum, e) => sum + e.tokens, 0) - activeTokens;

  return (
    <section aria-label="交互式心智模型图解">
      <div className="doc-pill-bar" role="tablist" aria-label="切换图解模式">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'pipeline'}
          className={`doc-pill-btn${activeTab === 'pipeline' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('pipeline')}
        >
          <Cpu size={15} /> 编译流程图
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'lights'}
          className={`doc-pill-btn${activeTab === 'lights' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('lights')}
        >
          <Sparkles size={15} /> 三色灯模拟器
        </button>
      </div>

      {activeTab === 'pipeline' ? (
        <div className="doc-sheet doc-sheet--ticket">
          <span className="doc-sheet__tape" aria-hidden="true" />
          <div className="doc-sheet__eyebrow">点击画布中的任意节点，查看这一步做什么</div>
          <div className="mm-canvas-wrap">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              fitView
              fitViewOptions={{ padding: 0.14 }}
              zoomOnScroll={false}
              panOnScroll={false}
              preventScrolling={false}
              nodesConnectable={false}
              elementsSelectable
              proOptions={{ hideAttribution: true }}
              onNodeClick={(_, node) => setSelectedId(node.id)}
            >
              <Background variant={BackgroundVariant.Dots} gap={18} size={1.1} color="#cbd5d9" />
            </ReactFlow>
          </div>

          <div className="doc-perforation" aria-hidden="true" />

          <div className="mm-readout">
            <div>
              <h4>{selectedDetail.title}</h4>
              <p>{selectedDetail.summary}</p>
            </div>
            <div className="mm-readout-notes">
              <div>
                <strong>数据流向</strong>
                {selectedDetail.io}
              </div>
              <div>
                <strong>容易踩的坑</strong>
                {selectedDetail.tip}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="doc-sheet">
          <span className="doc-sheet__tape" aria-hidden="true" />
          <div className="wb-scenario-row">
            {SAMPLE_PROMPTS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`wb-scenario-btn${promptId === item.id ? ' is-active' : ''}`}
                onClick={() => {
                  setPromptId(item.id);
                  setAgentFetched(item.id === 'history');
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <p className="wb-quote">“{currentPrompt.text}”</p>

          <div className="wb-spread">
            <ul className="wb-rows">
              {evaluatedEntries.map((entry) => (
                <li className={`wb-row${!entry.enabled ? ' is-off' : ''}`} key={entry.id}>
                  <div className="wb-row__left">
                    <span
                      className={`wb-dot ${
                        entry.mode === 'always'
                          ? 'wb-dot--blue'
                          : entry.mode === 'keyword'
                            ? 'wb-dot--green'
                            : 'wb-dot--white'
                      }`}
                    />
                    <div>
                      <div className="wb-row__name">{entry.name}</div>
                      <div className="wb-row__sub">
                        锚点 {entry.anchor} · 约 {entry.tokens} Token
                      </div>
                    </div>
                  </div>
                  <div className="wb-row__right">
                    <span className={`wb-state${entry.active ? ' is-hit' : ''}`}>
                      {entry.reason}
                    </span>
                    <button
                      type="button"
                      className="wb-switch"
                      onClick={() =>
                        setDisabledIds((prev) => ({ ...prev, [entry.id]: !prev[entry.id] }))
                      }
                    >
                      {entry.enabled ? '开' : '关'}
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="wb-receipt">
              <div className="wb-receipt__top">
                <span>本轮实际装配 · {activeTokens} Token</span>
                <span className="wb-saved-tag">省下 {savedTokens} Token</span>
              </div>

              {(['@lore.stable', '@char.description'] as const).map((anchor) => {
                const injected = evaluatedEntries.filter((e) => e.active && e.anchor === anchor);
                return (
                  <div className="wb-anchor-row" key={anchor}>
                    <code>{anchor}</code>
                    <p>
                      {injected.length > 0
                        ? injected.map((i) => i.name).join('、')
                        : '本轮无条目注入'}
                    </p>
                  </div>
                );
              })}

              <div className="wb-anchor-row">
                <code>@chat.session</code>
                <p>玩家本轮输入 + 故事历史</p>
              </div>

              <label className="wb-agent-check">
                <input
                  type="checkbox"
                  checked={agentFetched}
                  onChange={(e) => setAgentFetched(e.target.checked)}
                />
                <span>模拟助手调用 read_context 检索白灯档案</span>
              </label>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
