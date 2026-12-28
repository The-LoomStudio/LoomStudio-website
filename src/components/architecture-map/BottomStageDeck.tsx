import { useEffect, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { ChevronDown, ChevronUp, Focus, Minus, Plus, Sparkles } from 'lucide-react';
import { QUESTS, type HubId } from './spatial-data';

interface BottomStageDeckProps {
  activeHubId: HubId;
  activeQuest: 'free' | 'turn' | 'lore';
  questProgress: number;
  zoom: number;
  swarmEnabled: boolean;
  liveAgentStatus: string;
  onSelectQuest: (quest: 'free' | 'turn' | 'lore') => void;
  onToggleSwarm: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
}

const STAGE_SCRIPTS: Record<
  HubId,
  {
    label: string;
    leftTitle: string;
    rightTitle: string;
    eventLines: string[];
    outputSteps: { tag: string; tone: 'lore' | 'trigger' | 'thought' | 'reply'; text: string }[];
  }
> = {
  client: {
    label: '工作台发送现场',
    leftTitle: '你发出一句话的瞬间',
    rightTitle: '和传统做法有什么不同',
    eventLines: [
      '> 你发出：「诺姆，打开那本书。」',
      '✓ 正文已存入本地数据库（楼层 #482）',
      '✓ 拿到确定编号，断网或刷新都不会丢字',
      '→ 交棒给幕后 Agent，阅读界面保持安静',
    ],
    outputSteps: [
      { tag: '先存再想', tone: 'lore', text: '哪怕模型报错或中途断网，刚写下的长文也稳稳留在本地' },
      { tag: '界面清爽', tone: 'thought', text: '后台查设定与调工具全在幕后跑，正文区不被中间步骤刷屏' },
      { tag: '一键迁卡', tone: 'trigger', text: '角色卡、世界书与图片打包在一起，旧版 ST 角色卡直接导入' },
    ],
  },
  runtime: {
    label: '叙事中枢现场',
    leftTitle: '一轮对话的幕后接力',
    rightTitle: '为什么长篇跑团不容易失控',
    eventLines: [
      '> 蓝灯常驻：载入角色核心人设与文风',
      '> 绿灯触发：命中「旧城」相关两条设定',
      '→ 模型主动翻查白灯档案：抽出「旧城钟楼」',
      '✓ 改动前自动留好快照，经写入闸门落盘',
    ],
    outputSteps: [
      { tag: '不再爆字数', tone: 'lore', text: '上百条背景放进白灯档案，平时零开销，需要时 AI 自己翻' },
      { tag: '全程可回查', tone: 'trigger', text: '每轮发给模型的完整内容自动留底，吃设定一眼查清原因' },
      { tag: '正文很干净', tone: 'reply', text: 'AI 的思考与查资料留在幕后工作轨，不和故事正文混在一起' },
    ],
  },
  vault: {
    label: '本地底座现场',
    leftTitle: '数据落盘时的三层分工',
    rightTitle: '为什么不怕越聊越卡或误删',
    eventLines: [
      '> 故事账本：新剧情写入本地 SQLite',
      '> 媒体仓库：头像立绘按指纹去重，只存一份',
      '> 系统密钥：API Key 留在系统钥匙串，不落库',
      '✓ 3 天滚动热备已更新 · 删除先进 30 天回收站',
    ],
    outputSteps: [
      { tag: '长篇不卡顿', tone: 'reply', text: '几十万字故事和几十条分支秒开秒切，告别单个大 JSON 文件' },
      { tag: '图片不翻倍', tone: 'lore', text: '大体积立绘与数据库分离，多条平行支线共享同一份图' },
      { tag: '分享不泄密', tone: 'trigger', text: '密钥交给操作系统保管，备份或导出配置绝不会带出明文 Key' },
    ],
  },
  extensions: {
    label: '扩展宿主现场',
    leftTitle: '脚本与插件如何安静工作',
    rightTitle: '为什么插件不会互相打架',
    eventLines: [
      '> 检查角色卡声明：已显式采用「台词高亮」',
      '> 沙盒校验通过：仅开放界面显示权限',
      '✓ 画面中的台词已套用斜体强调效果',
      '✓ 原始正文未受任何修改，关掉规则即复原',
    ],
    outputSteps: [
      { tag: '点名才上场', tone: 'thought', text: '全局装好不乱生效，切换纯文角色卡时不用手动关一堆扩展' },
      { tag: '原文无损', tone: 'lore', text: 'Loom Script 只改展示与拼装，绝不会把几百楼原文改坏' },
      { tag: '边界清晰', tone: 'reply', text: '扩展在沙盒内贡献能力，根本碰不到你的本地数据库与密钥' },
    ],
  },
  external: {
    label: '联网边界现场',
    leftTitle: '跨出本机的唯一通道',
    rightTitle: '模型厂商能看到什么',
    eventLines: [
      '> 到达唯一联网出口：AI Gateway',
      '> 发出瞬间从系统密钥环临时注入 API Key',
      '→ 仅发送本轮拼好的只读上下文',
      '✓ 完整故事库、其它角色卡与密钥留在本地',
    ],
    outputSteps: [
      { tag: '仅发本轮', tone: 'lore', text: '不上传完整聊天库，模型只看到这一轮刚拼好的必要内容' },
      { tag: '瞬时注密', tone: 'trigger', text: 'API Key 不进提示词也不进前端，只在发包那一刻临时取用' },
      { tag: '随时换模型', tone: 'reply', text: 'OpenAI、Claude、Gemini 或本地模型随时切，故事资产零锁定' },
    ],
  },
};

export function BottomStageDeck({
  activeHubId,
  activeQuest,
  questProgress,
  zoom,
  swarmEnabled,
  liveAgentStatus,
  onSelectQuest,
  onToggleSwarm,
  onZoomIn,
  onZoomOut,
  onFit,
}: BottomStageDeckProps) {
  // Collapsed by default: exposes only a sleek bottom rail + live Agent ticker
  const [expanded, setExpanded] = useState(false);
  const [typedChars, setTypedChars] = useState(0);
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  const script = STAGE_SCRIPTS[activeHubId];
  const fullLog = script.eventLines.join('\n');

  useEffect(() => {
    if (!expanded) return;
    setTypedChars(0);
    setActiveStepIdx(0);
    const charTimer = window.setInterval(() => {
      setTypedChars((prev) => (prev >= fullLog.length ? prev : prev + 2));
    }, 30);
    const stepTimer = window.setInterval(() => {
      setActiveStepIdx((prev) => (prev + 1) % script.outputSteps.length);
    }, 2400);
    return () => {
      window.clearInterval(charTimer);
      window.clearInterval(stepTimer);
    };
  }, [activeHubId, expanded, fullLog, script.outputSteps.length]);

  return (
    <div className={`archmap-bottom-dock${expanded ? ' is-expanded' : ''}`}>
      {/* Expandable Live Agent Performance Stage (slides upward from the bottom rail) */}
      <AnimatePresence initial={false}>
        {expanded && (
          <m.section
            key="live-stage"
            className="archmap-live-stage"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            aria-label="幕后运行现场"
          >
            <div className="archmap-live-stage__inner">
              <div className="archmap-live-pane archmap-live-pane--code">
                <div className="archmap-live-pane__head">
                  <span className="archmap-live-dot" aria-hidden="true" />
                  <span>{script.leftTitle}</span>
                </div>
                <pre className="archmap-live-code">
                  <code>
                    {fullLog.slice(0, typedChars)}
                    <span className="archmap-caret" aria-hidden="true" />
                  </code>
                </pre>
              </div>

              <div className="archmap-live-pane archmap-live-pane--out">
                <div className="archmap-live-pane__head">
                  <span>{script.rightTitle}</span>
                </div>
                <div className="archmap-live-steps">
                  {script.outputSteps.map((st, idx) => (
                    <div
                      key={st.tag}
                      className={`archmap-live-step${idx === activeStepIdx ? ' is-current' : ''}`}
                    >
                      <span className={`hl hl--${st.tone}`}>{st.tag}</span>
                      <span className="archmap-live-step__text">{st.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </m.section>
        )}
      </AnimatePresence>

      {/* Sleek Bottom Control Rail (always visible, compact) */}
      <div className="archmap-dock-bar">
        <nav className="archmap-quest-nav" aria-label="流程演练">
          <button
            type="button"
            className="archmap-quest-btn"
            aria-selected={activeQuest === 'free'}
            onClick={() => onSelectQuest('free')}
          >
            自由探索
          </button>
          {QUESTS.map((q) => (
            <button
              key={q.id}
              type="button"
              className="archmap-quest-btn"
              aria-selected={activeQuest === q.id}
              onClick={() => onSelectQuest(q.id)}
            >
              {q.title}
            </button>
          ))}
        </nav>

        <div className="archmap-dock-actions">
          <button
            type="button"
            className="archmap-stage-ticker"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            title="点击展开或收起幕后运行现场"
          >
            <span className="archmap-live-dot" aria-hidden="true" />
            <span className="archmap-stage-ticker__label">{expanded ? script.label : liveAgentStatus}</span>
            {expanded ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
          </button>

          <button
            type="button"
            className={`archmap-pill-btn${swarmEnabled ? ' is-on' : ''}`}
            onClick={onToggleSwarm}
            title="切换 Agent 指针自主巡游"
          >
            <Sparkles size={12} aria-hidden="true" />
            <span>{swarmEnabled ? '巡游中' : '巡游'}</span>
          </button>

          <div className="archmap-zoom-strip">
            <button type="button" onClick={onZoomOut} aria-label="缩小">
              <Minus size={12} />
            </button>
            <span>{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={onZoomIn} aria-label="放大">
              <Plus size={12} />
            </button>
            <button type="button" onClick={onFit} aria-label="回到全景" title="回到全景">
              <Focus size={12} />
            </button>
          </div>
        </div>

        <div className="archmap-quest-track" aria-hidden="true">
          <m.span
            className="archmap-quest-fill"
            animate={{ scaleX: questProgress }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>
    </div>
  );
}
