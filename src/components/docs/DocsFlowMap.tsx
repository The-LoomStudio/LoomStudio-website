import { useState } from 'react';
import {
  BookOpen,
  Bot,
  Check,
  Compass,
  Copy,
  Download,
  Plug,
  SlidersHorizontal,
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
      {/* Row 1: 玩家上手 + 把文档直接喂给 AI */}
      <div className="journey-board">
        <article className="doc-sheet doc-sheet--ticket journey-card">
          <a className="journey-card__main" href="/docs/getting-started">
            <div className="doc-sheet__eyebrow loom-hl loom-hl--reply">
              <Compass size={13} /> 玩家入口
            </div>
            <h3 className="doc-sheet__title">先跑起来，遇到问题按现象排查</h3>
            <p className="doc-sheet__desc">
              5 分钟在自己电脑上启动工作台并接好模型。遇到<span className="loom-hl loom-hl--trigger">界面样式玩崩、连不上代理或端口占用</span>，直接翻开排错页对症处理。
            </p>
          </a>
          <div className="journey-card__meta">
            <a className="journey-slip journey-slip--primary" href="/docs/getting-started">
              快速开始
            </a>
            <a className="journey-slip" href="/docs/troubleshooting">
              常见报错排查
            </a>
          </div>
        </article>

        <article className="doc-sheet journey-card">
          <a className="journey-card__main" href="/docs/ai">
            <div className="doc-sheet__eyebrow loom-hl loom-hl--thought">
              <Bot size={13} /> 给 AI 喂总览
            </div>
            <h3 className="doc-sheet__title">字段与接口不用自己啃，直接交给 AI</h3>
            <p className="doc-sheet__desc">
              我们把所有规格、红线和示例打包成了一整份<span className="loom-hl loom-hl--thought">AI 总览文档</span>。上传单文件给网页 AI，或把在线索引丢给本地编程助手，让它照着写。
            </p>
          </a>
          <div className="journey-card__meta">
            <a
              className="journey-slip journey-slip--primary"
              href="/docs/ai/loom-studio-ai-docs.txt"
              download="loom-studio-ai-docs.txt"
            >
              <Download size={12} /> 下载全量总览 (.txt)
            </a>
            <a
              className="journey-slip"
              href="/docs/ai/loom-studio-ai-docs.zip"
              download="loom-studio-ai-docs.zip"
            >
              打包 ZIP
            </a>
            <button type="button" className="journey-slip" onClick={handleCopy}>
              {copied ? <Check size={12} /> : <Copy size={12} />}
              {copied ? '已复制索引链接' : '复制 AI 索引'}
            </button>
          </div>
        </article>
      </div>

      {/* Row 2: 创作者三大方向 —— 先看能做什么，再让 AI 落地 */}
      <div className="journey-subhead">
        <span>创作者能用 Loom 做什么</span>
        <a href="/docs/creator/mental-model">
          花 3 分钟看懂整套运转方式
        </a>
      </div>

      <div className="journey-board journey-board--three">
        <article className="doc-sheet doc-sheet--mint journey-card">
          <a className="journey-card__main" href="/docs/creator/cards">
            <div className="doc-sheet__eyebrow loom-hl loom-hl--lore">
              <BookOpen size={13} /> 写卡与世界书
            </div>
            <h3 className="doc-sheet__title">让 AI 自己去翻设定档案</h3>
            <p className="doc-sheet__desc">
              不用再把几万字背景全硬塞进上下文。把资料分好层，让 AI 在剧情说到相关人或地点时<span className="loom-hl loom-hl--lore">主动按需翻查</span>。
            </p>
          </a>
          <div className="journey-card__meta">
            <a className="journey-slip" href="/docs/creator/cards">
              看写卡思路
            </a>
          </div>
        </article>

        <article className="doc-sheet doc-sheet--ticket journey-card">
          <a className="journey-card__main" href="/docs/creator/presets">
            <div className="doc-sheet__eyebrow loom-hl loom-hl--trigger">
              <SlidersHorizontal size={13} /> 写预设与调教
            </div>
            <h3 className="doc-sheet__title">正文归正文，记忆和状态交给后台</h3>
            <p className="doc-sheet__desc">
              告别层层叠叠的正则补丁。把规则拆给后台助手处理，<span className="loom-hl loom-hl--reply">哪里没生效直接看每轮回放</span>，不再盲猜。
            </p>
          </a>
          <div className="journey-card__meta">
            <a className="journey-slip" href="/docs/creator/presets">
              看预设思路
            </a>
          </div>
        </article>

        <article className="doc-sheet doc-sheet--lilac journey-card">
          <a className="journey-card__main" href="/docs/creator/plugins">
            <div className="doc-sheet__eyebrow loom-hl loom-hl--thought">
              <Plug size={13} /> 做插件与玩法扩展
            </div>
            <h3 className="doc-sheet__title">定制界面、状态面板或新工具</h3>
            <p className="doc-sheet__desc">
              先看清单文件脚本、资源包和完整扩展分别能做到哪一步，选好最省事的方案，再直接指挥编程 AI 帮你写完。
            </p>
          </a>
          <div className="journey-card__meta">
            <a className="journey-slip" href="/docs/creator/plugins">
              看扩展能力
            </a>
            <a className="journey-slip" href="/docs/architecture">
              架构地图
            </a>
          </div>
        </article>
      </div>
    </div>
  );
}
