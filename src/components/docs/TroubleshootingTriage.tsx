import { useState } from 'react';
import { Check, Copy, FileArchive, Palette, Radar, Terminal, WifiOff } from 'lucide-react';
import './docs-visuals.css';

type SymptomId = 'css' | 'api' | 'port' | 'lore' | 'backup';
type ApiSubId = 'timeout' | 'tls' | 'auth' | 'notfound' | 'overflow';

interface TriageStep {
  title: string;
  desc: string;
  cmd?: string;
}

const SYMPTOMS: Array<{ id: SymptomId; label: string; icon: typeof Palette }> = [
  { id: 'css', label: '界面玩崩', icon: Palette },
  { id: 'api', label: 'API 报错', icon: WifiOff },
  { id: 'port', label: '端口冲突', icon: Terminal },
  { id: 'lore', label: '世界书没生效', icon: Radar },
  { id: 'backup', label: '备份与诊断', icon: FileArchive },
];

const API_SUBCASES: Record<ApiSubId, { label: string; summary: string; steps: TriageStep[] }> = {
  timeout: {
    label: '连接超时 / 连不上',
    summary: '本地服务发出的请求没有经过你的代理通道，或者代理端口填错了。',
    steps: [
      {
        title: '进入「设置 → 网络」看系统代理状态',
        desc: '如果没显示「已检测到系统代理」，直接把代理模式切为「手动代理」。',
      },
      {
        title: '填写本地代理软件的 HTTP 地址并保存',
        desc: '常见本地代理地址如下（具体以你的代理软件端口为准），保存后再测连接：',
        cmd: 'http://127.0.0.1:7890',
      },
    ],
  },
  tls: {
    label: 'TLS 证书失败',
    summary: '代理软件开启了 HTTPS 解密抓包，或系统时间偏差过大导致证书校验不过。',
    steps: [
      {
        title: '关闭针对模型域名的 HTTPS 解密拦截',
        desc: '在代理软件中把模型服务商域名加入跳过解密的白名单，再重新测试连接。',
      },
      {
        title: '校准本机系统时间',
        desc: '本机时间偏差过大会触发证书过期误报，同步系统时间后重试。',
      },
    ],
  },
  auth: {
    label: '401 / 403 报错',
    summary: '401 是密钥不对；403 多半是代理出口地区受限或账号还没开通该模型权限。',
    steps: [
      {
        title: '401：重新粘贴 API Key 并核对服务商类型',
        desc: '留意首尾有没有多出空格，确认所选协议和密钥来源一致。',
      },
      {
        title: '403：切换代理出口节点',
        desc: '换到服务商支持的地区出口，同时确认账户余额正常。',
      },
    ],
  },
  notfound: {
    label: '404 模型不存在',
    summary: '绝大多数 404 是因为 Base URL 多写或漏写了 /v1，或者模型名拼错了。',
    steps: [
      {
        title: '先点「获取模型列表」验证地址是否通畅',
        desc: '拉取失败时检查 Base URL 有没有重复拼接 /chat/completions 或漏掉 /v1。',
      },
      {
        title: '直接从下拉列表选模型，避免手打名称',
        desc: '使用中转站时，确认对应渠道确实开放了当前所选模型。',
      },
    ],
  },
  overflow: {
    label: '上下文超限',
    summary: '常驻世界书加上历史正文超过了所选模型的最大上下文长度。',
    steps: [
      {
        title: '打开 Trace 视图看各来源的 Token 占比',
        desc: '一眼找出占掉最多上下文的几条常驻设定。',
      },
      {
        title: '把非核心设定改为「关键词」或「仅 AI 检索」',
        desc: '白灯条目平时 0 Token 占用，能立刻腾出大量上下文空间。',
      },
    ],
  },
};

export default function TroubleshootingTriage() {
  const [symptom, setSymptom] = useState<SymptomId>('css');
  const [apiSub, setApiSub] = useState<ApiSubId>('timeout');
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const copyCommand = async (cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedCmd(cmd);
      window.setTimeout(() => setCopiedCmd(null), 1400);
    } catch {
      // ignore clipboard errors
    }
  };

  const renderSteps = (steps: TriageStep[]) => (
    <ol className="ticket-steps">
      {steps.map((step, idx) => (
        <li className="ticket-step" key={step.title}>
          <span className="ticket-step__num">0{idx + 1}</span>
          <div>
            <div className="ticket-step__title">{step.title}</div>
            <div className="ticket-step__desc">{step.desc}</div>
            {step.cmd && (
              <div className="ticket-cmd">
                <span>{step.cmd}</span>
                <button
                  type="button"
                  className="ticket-copy"
                  onClick={() => copyCommand(step.cmd!)}
                >
                  {copiedCmd === step.cmd ? <Check size={12} /> : <Copy size={12} />}
                  {copiedCmd === step.cmd ? '已复制' : '复制'}
                </button>
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );

  return (
    <section aria-label="交互式症状急救票据">
      <div className="doc-pill-bar" role="tablist" aria-label="选择你遇到的问题">
        {SYMPTOMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={symptom === item.id}
              className={`doc-pill-btn${symptom === item.id ? ' is-active' : ''}`}
              onClick={() => setSymptom(item.id)}
            >
              <Icon size={15} /> {item.label}
            </button>
          );
        })}
      </div>

      <div className="doc-sheet doc-sheet--ticket">
        {symptom === 'css' && (
          <>
            <div className="ticket-head">
              <div>
                <div className="doc-sheet__eyebrow">急救票据 · 界面恢复</div>
                <h3 className="doc-sheet__title">主题或自定义 CSS 玩崩了一键脱离</h3>
              </div>
              <div className="ticket-keycaps" aria-label="Ctrl + Alt + Shift + T">
                <kbd className="ticket-kbd">Ctrl</kbd>
                <span>+</span>
                <kbd className="ticket-kbd">Alt</kbd>
                <span>+</span>
                <kbd className="ticket-kbd">Shift</kbd>
                <span>+</span>
                <kbd className="ticket-kbd">T</kbd>
              </div>
            </div>
            <div className="doc-perforation" aria-hidden="true" />
            {renderSteps([
              {
                title: '直接按快捷键退回原生默认主题',
                desc: '会立刻关闭主主题、样式增强与个人 CSS，不会删除任何故事和设定数据。',
              },
              {
                title: '去「设置 → 外观 → 主题与样式」排查冲突项',
                desc: '点击「重置主题、增强和个人 CSS」，或逐个重新开启样式增强来定位问题。',
              },
            ])}
          </>
        )}

        {symptom === 'api' && (
          <>
            <div className="doc-sheet__eyebrow">急救票据 · 模型连接</div>
            <h3 className="doc-sheet__title">点选具体报错，直接看对应解法</h3>
            <div className="ticket-subbar" role="tablist" aria-label="API 报错类型">
              {(Object.keys(API_SUBCASES) as ApiSubId[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={apiSub === key}
                  className={`ticket-subbtn${apiSub === key ? ' is-active' : ''}`}
                  onClick={() => setApiSub(key)}
                >
                  {API_SUBCASES[key].label}
                </button>
              ))}
            </div>
            <div className="doc-perforation" aria-hidden="true" />
            <p className="doc-sheet__desc" style={{ marginBottom: '14px' }}>
              {API_SUBCASES[apiSub].summary}
            </p>
            {renderSteps(API_SUBCASES[apiSub].steps)}
          </>
        )}

        {symptom === 'port' && (
          <>
            <div className="doc-sheet__eyebrow">急救票据 · 本地启动</div>
            <h3 className="doc-sheet__title">端口 18010 被占用或页面打不开</h3>
            <div className="doc-perforation" aria-hidden="true" />
            {renderSteps([
              {
                title: '确认启动终端没有被关掉',
                desc: '本地服务跟着终端运行，关掉窗口会直接停服，重新执行 npm start 即可。',
              },
              {
                title: '检查是不是有旧进程占着 18010（macOS / Linux）',
                desc: '如果查到已有 node 进程占用，结束旧进程后再启动：',
                cmd: 'lsof -i :18010',
              },
              {
                title: '或者换个端口直接起服务',
                desc: 'Windows PowerShell 用 $env:PORT=18020; npm start；macOS / Linux 直接跑：',
                cmd: 'PORT=18020 npm start',
              },
            ])}
          </>
        )}

        {symptom === 'lore' && (
          <>
            <div className="doc-sheet__eyebrow">急救票据 · 设定排查</div>
            <h3 className="doc-sheet__title">世界书没触发或角色跑偏，三步定位</h3>
            <div className="doc-perforation" aria-hidden="true" />
            {renderSteps([
              {
                title: '检查条目和上级文件夹是不是被停用了',
                desc: '文件夹的停用状态会向下继承，先确认父级分组都开着。',
              },
              {
                title: '切到「按锚点查看」核对目标锚点',
                desc: '落在「未指定锚点」里的条目不会被注入，需要指定有效锚点（如 @lore.stable）。',
              },
              {
                title: '打开 Trace 视图看本轮实际生效明细',
                desc: '直接核对每条设定的命中原因与最终消息顺序，不用凭感觉删设定。',
              },
            ])}
          </>
        )}

        {symptom === 'backup' && (
          <>
            <div className="doc-sheet__eyebrow">急救票据 · 备份与求助</div>
            <h3 className="doc-sheet__title">安全备份数据与一键复制诊断信息</h3>
            <div className="doc-perforation" aria-hidden="true" />
            {renderSteps([
              {
                title: '先按 Ctrl + C 停服，再整夹复制数据目录',
                desc: '终端启动日志里会打印数据目录路径，复制一份即完成完整本地备份。',
              },
              {
                title: '打开「系统日志 → 复制诊断信息」打包报错上下文',
                desc: '推荐选「最近故障上下文」；需要回看更早的服务端记录时切到「历史 JSONL」。',
              },
              {
                title: '发给别人前先扫一眼预览内容',
                desc: '第三方扩展或旧日志可能带本机路径或私密文本，预览不会自动发给任何 AI。',
              },
            ])}
          </>
        )}
      </div>
    </section>
  );
}
