import { useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Bot,
  Check,
  Compass,
  Copy,
  Plug,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import './docs-visuals.css';

export default function DocsFlowMap() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText('https://loomstudio.pages.dev/docs/ai/index.md');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="journey-stack" aria-label="文档快捷入口">
      {/* Row 1: 玩家上手 + 给 AI 喂文档 */}
      <div className="journey-board">
        <article className="doc-sheet doc-sheet--ticket journey-card">
          <a className="journey-card__main" href="/docs/getting-started">
            <div className="doc-sheet__eyebrow">
              <Compass size={14} /> 玩家入口
            </div>
            <h3 className="doc-sheet__title">上手与急救</h3>
            <p className="doc-sheet__desc">
              5 分钟跑起本地服务并配好模型；遇到界面 CSS 玩崩、代理超时或端口冲突，直接打开急救票据对症排查。
            </p>
          </a>
          <div className="journey-card__meta">
            <a className="journey-card__go" href="/docs/getting-started">
              快速开始 <ArrowUpRight size={15} />
            </a>
            <a className="journey-card__sublink" href="/docs/troubleshooting">
              打开急救手册
            </a>
          </div>
        </article>

        <article className="doc-sheet journey-card journey-card--postcard">
          <span className="doc-sheet__tape" aria-hidden="true" />
          <a className="journey-card__main" href="/docs/ai">
            <div className="doc-sheet__eyebrow">
              <Bot size={14} /> 给 AI 喂文档
            </div>
            <h3 className="doc-sheet__title">AI 规格打包下载与索引</h3>
            <p className="doc-sheet__desc">
              支持直接下载全量单文件（.txt，适合 Gemini / 网页 AI 直接上传）或完整 ZIP 包；能联网的助手也可直接读取在线索引。
            </p>
          </a>
          <div className="journey-card__meta">
            <a
              className="journey-card__go"
              href="/docs/ai/loom-studio-ai-docs.txt"
              download="loom-studio-ai-docs.txt"
            >
              下载单文件 (.txt) <ArrowUpRight size={15} />
            </a>
            <a
              className="journey-card__sublink"
              href="/docs/ai/loom-studio-ai-docs.zip"
              download="loom-studio-ai-docs.zip"
            >
              打包下载 ZIP
            </a>
            <button type="button" className="journey-card__sublink" onClick={handleCopy}>
              {copied ? <Check size={12} /> : <Copy size={12} />}
              {copied ? '已复制索引链接' : '复制在线索引'}
            </button>
          </div>
        </article>
      </div>

      {/* Row 2: 创作者三大细分方向（一步直达） */}
      <div className="journey-subhead">
        <span>创作者按方向直达</span>
        <a href="/docs/creator/mental-model">
          <Sparkles size={13} /> 先看一页纸心智模型（含流程图与三色灯模拟器） →
        </a>
      </div>

      <div className="journey-board journey-board--three">
        <article className="doc-sheet doc-sheet--mint journey-card">
          <a className="journey-card__main" href="/docs/creator/cards">
            <div className="doc-sheet__eyebrow">
              <BookOpen size={14} /> 写卡创作者
            </div>
            <h3 className="doc-sheet__title">写卡与世界书</h3>
            <p className="doc-sheet__desc">
              围绕 AI 主动检索重新设计世界书：蓝绿白三色灯分层、白灯档案索引与旧卡瘦身，附制卡协作指令。
            </p>
          </a>
          <div className="journey-card__meta">
            <a className="journey-card__go" href="/docs/creator/cards">
              进入写卡指南 <ArrowUpRight size={15} />
            </a>
          </div>
        </article>

        <article className="doc-sheet doc-sheet--ticket journey-card">
          <a className="journey-card__main" href="/docs/creator/presets">
            <div className="doc-sheet__eyebrow">
              <SlidersHorizontal size={14} /> 预设创作者
            </div>
            <h3 className="doc-sheet__title">写预设与 Agent 化思维</h3>
            <p className="doc-sheet__desc">
              从被动喂饭转向 Agent 主动检索：讲清工具与正文边界、语义锚点骨架，以及如何用 Trace 辅助排查与迭代。
            </p>
          </a>
          <div className="journey-card__meta">
            <a className="journey-card__go" href="/docs/creator/presets">
              进入预设指南 <ArrowUpRight size={15} />
            </a>
          </div>
        </article>

        <article className="doc-sheet doc-sheet--lilac journey-card">
          <a className="journey-card__main" href="/docs/creator/plugins">
            <div className="doc-sheet__eyebrow">
              <Plug size={14} /> 插件创作者
            </div>
            <h3 className="doc-sheet__title">写插件与脚本</h3>
            <p className="doc-sheet__desc">
              分清 .loom.js、纯资源包与双端扩展的边界，看懂真实 manifest 权限结构并直接指挥编程 AI 开发。
            </p>
          </a>
          <div className="journey-card__meta">
            <a className="journey-card__go" href="/docs/creator/plugins">
              进入插件指南 <ArrowUpRight size={15} />
            </a>
            <a className="journey-card__sublink" href="/docs/architecture">
              架构地图
            </a>
          </div>
        </article>
      </div>
    </div>
  );
}
