export type Source = { path: string; line: number; endLine?: number };
export type RegionId = 'client' | 'server' | 'runtime' | 'storage' | 'extensions' | 'external';
export type MapItem = {
  id: string;
  region: RegionId;
  title: string;
  kind: string;
  summary: string;
  detail: string;
  boundary: string;
  source: Source;
};
export type Connection = {
  id: string;
  source: string;
  target: string;
  label: string;
  kind: 'call' | 'write' | 'read' | 'return';
};
export type Journey = {
  id: string;
  title: string;
  summary: string;
  boundary: string;
  steps: { edge: string; title: string; detail: string; source?: Source }[];
};

export const snapshot = {
  date: '2026-11-11',
  baseline: '0a5d5f617ed89e359578c7dc2eb749d8c452daf7',
};

export const regions: { id: RegionId; title: string; subtitle: string; x: number; y: number; width: number; height: number }[] = [
  { id: 'client', title: 'Studio Client', subtitle: '界面、选择与调用入口', x: 0, y: 0, width: 760, height: 600 },
  { id: 'server', title: 'Studio Server', subtitle: '本地服务 · 传输与组合根', x: 1040, y: 0, width: 760, height: 600 },
  { id: 'runtime', title: 'Application Runtime', subtitle: '领域流程 · Prompt 与 Agent', x: 2080, y: 0, width: 760, height: 1380 },
  { id: 'external', title: '外部 Provider', subtitle: '所选模型服务 · 外部网络边界', x: 2080, y: 1620, width: 760, height: 320 },
  { id: 'extensions', title: 'Extension', subtitle: '安装身份 · 授权 · 能力贡献', x: 1400, y: 840, width: 340, height: 600 },
  { id: 'storage', title: '本地权威数据', subtitle: 'SQLite 保存结构化状态，Blob 保存字节', x: 0, y: 840, width: 1180, height: 600 },
];

export const items: MapItem[] = [
  {
    id: 'file', region: 'client', title: '文件入口', kind: 'CLIENT',
    summary: '媒体与角色包走不同的 HTTP 入口。',
    detail: '媒体上传走 POST /assets，Loom 角色包导入走 /cards/import/loomcard 或 /cards/import/png，原始文件字节直接通过 HTTP body 传输。',
    boundary: '文件入口只负责上传与导入资源本身，进入游玩阶段后才按需创建 Timeline 与 Agent Session。',
    source: { path: 'apps/studio-server/src/http/http-server.ts', line: 141, endLine: 171 },
  },
  {
    id: 'play', region: 'client', title: '剧情工作区', kind: 'CLIENT',
    summary: '选择 Card，创建 Timeline，提交用户正文。',
    detail: '创建 Timeline 调用 narratives.create。发送正文时先 appendInput，再校验已有 Timeline 根 Session，最后以已提交 inputNodeId 创建 Run。',
    boundary: '界面仅维护当前视图选态，持久化状态以本地数据库为准；创建新 Timeline 时会重置当前副 Session 选择，历史 Session 数据仍保留在存储中。',
    source: { path: 'apps/studio-client/src/features/narrative-runtime/model/use-narrative-runtime.ts', line: 624 },
  },
  {
    id: 'api', region: 'client', title: 'Typed API / tRPC Client', kind: 'TRANSPORT',
    summary: '业务语义封装与 HTTP tRPC 传输分离。',
    detail: 'studio-api 定义具体业务调用；trpc-client 与 session-fetch 封装 POST /trpc/<procedure>、错误映射与会话恢复。浏览器 401 时可进行一次应用会话刷新。',
    boundary: '传输层仅在遇到 401 时自动刷新一次应用会话，业务幂等与防重提交由领域接口参数（如预期 Head 或节点 ID）控制。',
    source: { path: 'apps/studio-client/src/shared/api/studio-api.ts', line: 319, endLine: 326 },
  },
  {
    id: 'extension-ui', region: 'client', title: '扩展管理', kind: 'CLIENT',
    summary: '显式安装、导入资源、启用模块与授权。',
    detail: '操作经由 extensions API 下发，安装作用域分为全局和特定 Card 两种，安装、资源导入与模块启用分步控制。',
    boundary: '扩展列表反映本地已发现或已安装的包记录，只有经过授权并显式启用的模块才会进入运行状态。',
    source: { path: 'apps/studio-client/src/shared/api/trpc-client.ts', line: 10, endLine: 26 },
  },
  {
    id: 'http', region: 'server', title: 'HTTP / 应用会话', kind: 'BOUNDARY',
    summary: '校验应用会话与 Origin，接收原始字节。',
    detail: 'POST /auth/session 建立应用会话；其余受保护入口验证会话。文件路由负责将字节交给媒体存储或角色包解析器。',
    boundary: '仅用于本地服务的访问来源校验与应用会话凭证验证，保障本地客户端与服务端之间的通信安全。',
    source: { path: 'apps/studio-server/src/http/http-server.ts', line: 89 },
  },
  {
    id: 'codec', region: 'server', title: 'Card Bundle Codec', kind: 'IMPORT',
    summary: '校验并解析 ZIP / PNG 角色包。',
    detail: '识别 Loom PNG 载荷并解码 ZIP。没有 Loom 载荷的 PNG 才进入启用的第三方转换入口；损坏的 Loom 包直接失败。',
    boundary: '在进入领域导入前完成路径安全、CRC 完整性、内部引用及解压大小预算校验，确保容器结构有效且安全。',
    source: { path: 'apps/studio-server/src/codecs/card-transfer-service.ts', line: 105 },
  },
  {
    id: 'router', region: 'server', title: 'Studio RPC Router', kind: 'ROUTING',
    summary: '将 application.* 与平台 RPC 分派给所有者。',
    detail: 'Server 在组合根中装配 Runtime 与 Kernel：Application 层处理 AIRP 创作与对话语义，Kernel 层负责平台级 RPC 调度、基础设施服务与事件分发。',
    boundary: 'Router 按前缀将请求分派给各自所有者：Kernel 承接底层平台能力，模型选择、Card / Session 管理与 PromptBuild 均归属 Application 层。',
    source: { path: 'apps/studio-server/src/rpc/trpc/router.ts', line: 21, endLine: 43 },
  },
  {
    id: 'kernel', region: 'server', title: 'Kernel / 事件', kind: 'PLATFORM',
    summary: 'RPC 注册、提交事实、诊断与平台服务。',
    detail: '共享 Data Engine 的写入提交会广播轻量的 data.changed 变更通知，供订阅方按需拉取最新状态；持久化实例的生命周期由 Server 统一装配。',
    boundary: '事件总线在当前进程生命周期内实时分发变更信号，服务重启后客户端通过重新查询权威存储同步状态。',
    source: { path: 'packages/kernel/src/index.ts', line: 1 },
  },
  {
    id: 'card-import', region: 'runtime', title: '导入 Card / 资源', kind: 'DOMAIN',
    summary: '创建 Card、Prompt Resources 和绑定。',
    detail: '角色包解析结果进入 importCardBundle。资源、脚本与文本规则复用领域导入事务；媒体由 Server 在调用前创建。',
    boundary: '每次导入都在事务中生成全新的 Card 及其资源绑定，包内携带的脚本或模块默认处于未激活状态。',
    source: { path: 'packages/application-runtime/src/cards/card-bundle.ts', line: 70 },
  },
  {
    id: 'timeline-create', region: 'runtime', title: '创建 Timeline', kind: 'DOMAIN',
    summary: '物化初始 State、Branch、根 Session 与 Opening。',
    detail: '按 Card 的 extensionAdoptions 校验安装身份、版本与已注册 State 贡献，物化初始 State 和所选 Opening；共享事务保存 Timeline 采用记录、同 ID 根 Session、Branch 与 State Revision。',
    boundary: '初始化过程仅物化开场正文、初始 State、主分支与同 ID 根 Session；Preset 与 Lore 按引用读取最新资源，副 Session 按需另行创建。',
    source: { path: 'packages/application-runtime/src/runtime/narrative-runtime.ts', line: 75 },
  },
  {
    id: 'narrative-input', region: 'runtime', title: '提交用户正文', kind: 'DOMAIN',
    summary: '先保存 Narrative Input，再交给 Session。',
    detail: 'appendNarrativeInput 使用目标 Branch、节点身份与预期 Head 追加用户正文。Client 将提交后的节点 ID 作为 Run 输入身份。',
    boundary: '正文持久化通过预期 Head 做并发控制并独立提交；提交成功后即成为分支事实，与后续 Run 启动解耦。',
    source: { path: 'packages/application-runtime/src/runtime/narrative-runtime.ts', line: 399 },
  },
  {
    id: 'tools', region: 'runtime', title: '受控 Tool 执行', kind: 'CAPABILITY',
    summary: '执行 Invocation，记录 Result，再进入 Replay。',
    detail: 'Runtime 根据 Tool Mount、能力和授权执行工具。Narrative 正文只能通过授权写入工具提交；结果与错误返回到 Agent 工作记录。',
    boundary: '只有通过授权写入工具才能修改 Narrative 正文或 State；工具一旦提交成功即生效，后续步骤失败时由恢复机制接管。',
    source: { path: 'packages/application-runtime/src/agents/tool-loop.ts', line: 4 },
  },
  {
    id: 'session', region: 'runtime', title: 'Agent Session', kind: 'WORK',
    summary: '普通工作身份与 Timeline 根 Session 共用 Transcript 合同。',
    detail: '普通 kind: agent Session 固定引用 Preset，可选关联 Timeline；kind: timeline 根 Session 与 Timeline 同 ID，承接故事输入框并在安全边界调整 Preset。Transcript 保存 message、reasoning、Invocation、Result、Observation 与 Run 状态。',
    boundary: '根 Session 的 Transcript 记录完整的助手工作过程，Narrative 则管理故事分支正文；构建本轮上下文时按 Preset 策略将两者投影组合。',
    source: { path: 'packages/application-runtime/src/runtime/agents-runtime.ts', line: 424 },
  },
  {
    id: 'prompt', region: 'runtime', title: 'PromptBuild', kind: 'COMPOSITION',
    summary: '组合 Preset、Lore、历史与 Tool 描述。',
    detail: '采集来源、求值 Activation、展开宏并按 Anchor / Slot 编排。Content Tools 参与正文构建；Native Tools 以独立 tools 数组交给 Gateway。',
    boundary: '条目由作者配置的 enabled 开关与本轮求值的 Activation 共同筛选，再经 Application DFS 编排为只读上下文投影，原始资源保持不变。',
    source: { path: 'packages/application-runtime/src/agents/agent-turn.ts', line: 152 },
  },
  {
    id: 'loop', region: 'runtime', title: 'Agent Run / Loop', kind: 'EXECUTION',
    summary: 'Provider Step → Tool → Result → 下一步。',
    detail: 'Loop 记录实际 Provider Observation 并决定完成、失败或继续。Invocation 的存在决定是否执行 Tool，不仅依赖 Provider Stop Reason。',
    boundary: '每一步的执行记录与恢复点（checkpoint）按阶段持久化，服务重启后可通过显式恢复流程接续符合条件的 Run。',
    source: { path: 'packages/application-runtime/src/agents/tool-loop.ts', line: 299 },
  },
  {
    id: 'lore-selection', region: 'runtime', title: 'Lore 来源选择', kind: 'CONTEXT',
    summary: '合并 Preset 显式挂载与可选 Card Lore。',
    detail: '读取当前 Preset 的 LoreMount，并在 useCardLore 未关闭时读取 Card 的 promptResourceIds；仅选 lore 分类，去重并检查扩展安装作用域。缺失的可选资源会跳过并留下诊断。',
    boundary: '仅聚合 Preset 挂载、开启 useCardLore 时的 Card 引用以及开启继承时的全局手动挂载；Card 内联 lore.entries 独立管理。',
    source: { path: 'packages/application-runtime/src/agents/agent-turn.ts', line: 78, endLine: 113 },
  },
  {
    id: 'processors', region: 'runtime', title: '作者正文加工', kind: 'PROCESSING',
    summary: '显式选择处理器后执行 prepare / render。',
    detail: 'Preset / Lore Entry 通过 processorId 采用已注册处理器。prepare 修改本轮候选正文或激活条件；按 DFS 顺序 render 实际采用的条目，再展开普通宏，输出模型消息。未采用处理器的条目走普通编排。',
    boundary: '处理器只在已启用的条目上执行，任一环节报错会直接阻断本轮构建；当 Run 恢复执行时，直接复用已保存的加工快照以保证上下文一致。',
    source: { path: 'packages/application-runtime/src/prompt/process-prompt.ts', line: 22, endLine: 110 },
  },
  {
    id: 'history-text', region: 'runtime', title: 'Narrative / Session 文本投影', kind: 'PROJECTION',
    summary: '同一有效规则集服务 Prompt、Display 与 Extractor。',
    detail: '对 Narrative History 与 Agent Session History 冻结投影；Loom Script 可贡献声明式 text-transform 与 text-extractor。展示、Prompt 与提取消费变换结果，canonical 正文和 Transcript 原文保留。',
    boundary: '文本投影管线作用于叙事正文与会话消息，规则调整实时影响后续的展示、构建与提取结果，始终保留存储层原文。',
    source: { path: 'packages/application-runtime/src/scripts/loom-script-text-pipeline.ts', line: 16 },
  },
  {
    id: 'loom-script', region: 'extensions', title: 'Loom Script / Mount', kind: 'SCRIPT',
    summary: '独立 Script 文档按目标采用声明或运行环境。',
    detail: 'Script Document 保存 Metadata 与 Blob 源码；Mount 保存目标、采用版本、启用、配置和授权。声明式文本贡献可以不执行 JS；Client、Worker、Server Runtime 各有不同宿主边界。',
    boundary: '脚本源码的保存与运行实例解耦，需通过 Mount 显式刷新采用版本；不同 Runtime 按宿主环境（主线程、Worker 线程或服务端同进程）分别承担隔离与执行职责。',
    source: { path: 'docs/architecture/extensions/loom-script-runtime.md', line: 5 },
  },
  {
    id: 'gateway', region: 'runtime', title: 'AI Gateway', kind: 'ADAPTER',
    summary: '解析 Model 绑定、凭据与 Provider Adapter。',
    detail: 'Preset 引用 Provider Profile / Model。Gateway 使用已授权 Secret 和 Adapter 发出请求，将流事件与结果映射回应用合同。',
    boundary: '凭据与 Preset 配置严格隔离，仅在请求发出时由 Gateway 注入；出网数据仅限于本轮编译后的上下文与工具规范。',
    source: { path: 'packages/ai-gateway/src/gateway.ts', line: 1 },
  },
  {
    id: 'provider', region: 'external', title: '模型服务', kind: 'EXTERNAL',
    summary: '接收 messages / tools，返回响应；支持时报告用量。',
    detail: '通过官方 Adapter 对接 OpenAI、Anthropic、Google 或 compatible Provider。Provider 返回事实由 Gateway 归一化。',
    boundary: '外部模型服务作为无状态推理节点接收消息并生成候选文本或工具调用请求，工具执行与数据写入均在本地完成。',
    source: { path: 'packages/ai-gateway/src/provider-registry.ts', line: 1 },
  },
  {
    id: 'manager', region: 'extensions', title: '安装 / 模块管理', kind: 'LIFECYCLE',
    summary: '验证包，记录安装目标与模块授权。',
    detail: '安装、发现、导入声明式资源与启用模块是不同操作。enableModule 验证授权并以安装目标启动对应模块。',
    boundary: '安装状态按全局和 Card 两种作用域分别维护，模块经授权启用后才向宿主注册能力，并在符合当前场景条件时被消费。',
    source: { path: 'apps/studio-server/src/extensions/extension-manager.ts', line: 610 },
  },
  {
    id: 'host', region: 'extensions', title: 'Extension Host', kind: 'CAPABILITY',
    summary: '以真实安装身份提供 RPC、资产和其他能力。',
    detail: 'Host 向模块提供受控 ctx。扩展可贡献工具、资源与渲染能力；注册后仍需匹配本轮的挂载和使用条件。',
    boundary: '扩展模块仅通过宿主分配的受控上下文 ctx 访问已授权的平台 API 与能力，无法直接读写宿主内部运行时或全局存储。',
    source: { path: 'packages/extension-sdk/extension-host/src/index.ts', line: 1 },
  },
  {
    id: 'blobs', region: 'storage', title: 'Blob / Media Asset', kind: 'BYTES',
    summary: '本地 SHA-256 字节与稳定 assetId。',
    detail: 'Blob 通过 staging、hash 和 finalize 保存原始字节；Media Asset 在 SQLite 保存可查询 metadata。多个业务记录可以引用同一 Blob。',
    boundary: '基于内容寻址实现跨记录去重共享，解除业务引用后底层字节文件默认保留在本地存储中。',
    source: { path: 'packages/asset-store/src/blobs/store.ts', line: 24, endLine: 55 },
  },
  {
    id: 'resources', region: 'storage', title: 'Card / Prompt Resource', kind: 'SQLITE',
    summary: '作者配置、正文树与资源绑定的权威状态。',
    detail: 'Card、Preset、Lore 及其关联绑定以结构化形式存入 SQLite 作为运行权威状态；所有编辑和 PromptBuild 均基于这份权威数据展开。',
    boundary: '本地 SQLite 是唯一运行的权威数据源，导出的角色文件或 ZIP 包仅作为离线分享与迁移快照。',
    source: { path: 'packages/application-runtime/src/cards/card-bundle.ts', line: 265 },
  },
  {
    id: 'narratives', region: 'storage', title: 'Narrative / State', kind: 'SQLITE',
    summary: '故事节点、Branch Head 与结构化 Revision。',
    detail: 'Narrative 保存 Timeline / Branch 与楼层节点索引；canonical 正文消息由同 ID 的 Timeline 根 Session Transcript 保存，节点关联对应消息。State 保存可校验的结构化快照与版本。',
    boundary: 'Narrative Node 充当分支拓扑与楼层位置索引，负责将树状故事分支精确映射到根 Session 中的正文记录以及对应的 State 版本。',
    source: { path: 'packages/application-runtime/src/runtime/narrative-runtime.ts', line: 750 },
  },
  {
    id: 'transcript', region: 'storage', title: 'Agent Transcript', kind: 'SQLITE',
    summary: '追加式工作记录与分阶段持久化的 Run。',
    detail: '记录用户和 Assistant 消息、推理、工具配对、模型观察与 Run 状态。每个 Provider Step 与执行结果分阶段保存。',
    boundary: 'Transcript 保持只增不删的追加语义；生成工作摘要时仅优化后续上下文的输入投影，历史原始记录完整留存。',
    source: { path: 'packages/application-data/src/agent/store.ts', line: 1 },
  },
  {
    id: 'secrets', region: 'storage', title: 'Secret Store / Keyring', kind: 'CREDENTIAL',
    summary: '本地凭据引用与受控使用。',
    detail: 'Server 创建 Secret Store 与系统 Keyring Backend。SQLite 保存相关结构化记录，Gateway 通过授权路径使用凭据。',
    boundary: '密钥明文托管于系统 Keyring 中，SQLite 仅保存配置引用与元数据，界面和扩展无法通过 Profile ID 读取明文密钥。',
    source: { path: 'apps/studio-server/src/server.ts', line: 123 },
  },
  {
    id: 'directory', region: 'storage', title: '角色目录投影', kind: 'FILES',
    summary: '导入成功后保存可编辑的角色文件。',
    detail: '新 Card 导入后调用 saveImportedCard。目录提供文件化编辑与分发入口；SQLite 仍是运行权威状态。',
    boundary: '角色目录作为面向本地文件系统的可编辑投影，在数据库事务提交后写入；若目录写入报错，可根据提示的 Card ID 进行修复而无需重复导入。',
    source: { path: 'apps/studio-server/src/server.ts', line: 395 },
  },
];

export const connections: Connection[] = [
  { id: 'file-http', source: 'file', target: 'http', label: '原始文件', kind: 'call' },
  { id: 'http-codec', source: 'http', target: 'codec', label: '角色包', kind: 'call' },
  { id: 'codec-blobs', source: 'codec', target: 'blobs', label: '先保存媒体', kind: 'write' },
  { id: 'blobs-import', source: 'blobs', target: 'card-import', label: 'assetId + artifact', kind: 'return' },
  { id: 'import-resources', source: 'card-import', target: 'resources', label: '领域事务', kind: 'write' },
  { id: 'resources-directory', source: 'resources', target: 'directory', label: '提交后保存目录', kind: 'write' },
  { id: 'http-blobs', source: 'http', target: 'blobs', label: 'POST /assets', kind: 'write' },
  { id: 'play-api', source: 'play', target: 'api', label: '领域请求', kind: 'call' },
  { id: 'api-router', source: 'api', target: 'router', label: '/trpc · 应用会话', kind: 'call' },
  { id: 'router-create', source: 'router', target: 'timeline-create', label: 'narratives.create', kind: 'call' },
  { id: 'create-resources', source: 'timeline-create', target: 'resources', label: '读取 Card', kind: 'read' },
  { id: 'resources-create', source: 'resources', target: 'timeline-create', label: '当前声明', kind: 'return' },
  { id: 'create-narrative', source: 'timeline-create', target: 'narratives', label: 'State + Branch + Opening', kind: 'write' },
  { id: 'router-input', source: 'router', target: 'narrative-input', label: 'appendInput', kind: 'call' },
  { id: 'input-narrative', source: 'narrative-input', target: 'narratives', label: '用户正文 + Head CAS', kind: 'write' },
  { id: 'narrative-session', source: 'narratives', target: 'session', label: '提交后再投递', kind: 'call' },
  { id: 'session-transcript', source: 'session', target: 'transcript', label: '独立工作身份', kind: 'write' },
  { id: 'session-prompt', source: 'session', target: 'prompt', label: '准备本轮输入', kind: 'call' },
  { id: 'resources-prompt', source: 'resources', target: 'prompt', label: 'Preset / Lore', kind: 'read' },
  { id: 'narratives-text', source: 'narratives', target: 'history-text', label: '正文历史', kind: 'read' },
  { id: 'transcript-text', source: 'transcript', target: 'history-text', label: 'Session History', kind: 'read' },
  { id: 'scripts-text', source: 'loom-script', target: 'history-text', label: '规则 / 提取器贡献', kind: 'call' },
  { id: 'history-prompt', source: 'history-text', target: 'prompt', label: '冻结的 History 投影', kind: 'return' },
  { id: 'prompt-loop', source: 'prompt', target: 'loop', label: 'messages + tools', kind: 'return' },
  { id: 'loop-gateway', source: 'loop', target: 'gateway', label: 'Provider Step', kind: 'call' },
  { id: 'secrets-gateway', source: 'secrets', target: 'gateway', label: '授权凭据', kind: 'read' },
  { id: 'gateway-provider', source: 'gateway', target: 'provider', label: '外部网络请求', kind: 'call' },
  { id: 'provider-loop', source: 'provider', target: 'loop', label: '归一化模型结果', kind: 'return' },
  { id: 'loop-transcript', source: 'loop', target: 'transcript', label: 'Observation / Run', kind: 'write' },
  { id: 'transcript-tools', source: 'transcript', target: 'tools', label: '已记录 Invocation', kind: 'call' },
  { id: 'tools-transcript', source: 'tools', target: 'transcript', label: 'Tool Result', kind: 'write' },
  { id: 'tools-narrative', source: 'tools', target: 'narratives', label: '授权正文 / State 写入', kind: 'write' },
  { id: 'transcript-loop', source: 'transcript', target: 'loop', label: 'Result Replay', kind: 'return' },
  { id: 'extension-manager', source: 'extension-ui', target: 'manager', label: '经 extensions API', kind: 'call' },
  { id: 'manager-host', source: 'manager', target: 'host', label: '授权后激活模块', kind: 'call' },
  { id: 'host-kernel', source: 'host', target: 'kernel', label: '注册平台能力', kind: 'call' },
  { id: 'manager-resources', source: 'manager', target: 'resources', label: '显式导入资源', kind: 'write' },
  { id: 'host-tools', source: 'host', target: 'tools', label: '贡献受控能力', kind: 'call' },
  { id: 'resources-lore', source: 'resources', target: 'lore-selection', label: '引用与挂载', kind: 'read' },
  { id: 'lore-processors', source: 'lore-selection', target: 'processors', label: '候选作者正文', kind: 'call' },
  { id: 'processors-prompt', source: 'processors', target: 'prompt', label: '编排与消息投影', kind: 'return' },
  { id: 'host-timeline', source: 'host', target: 'timeline-create', label: 'Card 显式采用', kind: 'call' },
];

export const journeys: Journey[] = [
  {
    id: 'lore', title: 'Lore 进入提示词', summary: '从设定资源的采用，到本轮模型上下文。',
    boundary: '条目需依次满足资源挂载、静态开关 enabled 与本轮激活求值才会入选；加工流程仅作用于本轮上下文投影，源资源保持只读。',
    steps: [
      { edge: 'resources-lore', title: '选择本轮来源', detail: '读取 Preset 的显式 LoreMount；useCardLore 未关闭时加入当前 Card 引用的 Lore，再按安装作用域过滤。', source: { path: 'packages/application-runtime/src/runtime/agents-runtime.ts', line: 1393, endLine: 1411 } },
      { edge: 'lore-processors', title: '准备作者正文', detail: '将资源树、历史与当前输入组成构建模型。只有指定 processorId 的 Preset / Lore 条目才交给对应处理器。', source: { path: 'packages/application-runtime/src/agents/agent-turn.ts', line: 115, endLine: 167 } },
      { edge: 'processors-prompt', title: '按顺序编排与加工', detail: '可选 prepare 先处理候选条目，Activation 与 DFS 确定发送顺序，再 render 被采用的正文并展开普通宏。未采用处理器时直接编排。', source: { path: 'packages/application-runtime/src/prompt/process-prompt.ts', line: 59, endLine: 109 } },
      { edge: 'prompt-loop', title: '交付模型上下文', detail: '消息投影进入 Agent Run；Native tools 单独传递。恢复时复用已接受消息及加工快照。', source: { path: 'packages/application-runtime/src/agents/agent-turn.ts', line: 168, endLine: 183 } },
    ],
  },
  {
    id: 'adoption', title: '扩展参与故事', summary: '从安装和注册，到 Card 显式采用与 Timeline 初始化。',
    boundary: '声明 Timeline participation 的扩展需要 Card 显式采用。采用关系属于 Timeline，Branch 保存各自的 State Revision。',
    steps: [
      { edge: 'extension-manager', title: '确定安装身份', detail: '扩展安装到全局或指定 Card；资源导入与模块启用分别管理。' },
      { edge: 'manager-host', title: '授权并注册贡献', detail: '模块授权启用后由 Host 注册能力贡献，随后才可供故事线检查与调用。', source: { path: 'apps/studio-server/src/extensions/extension-manager.ts', line: 610, endLine: 651 } },
      { edge: 'host-timeline', title: '按 Card 采用声明校验', detail: '创建故事时读取 extensionAdoptions，检查安装身份、参与声明、State 贡献作用域与版本，并由应用层执行初始化及创建 Timeline。', source: { path: 'packages/application-runtime/src/runtime/narrative-runtime.ts', line: 580, endLine: 668 } },
      { edge: 'create-narrative', title: '提交故事与采用记录', detail: '在共享事务中再次检查版本，保存 Timeline 采用记录、初始 State、Branch 和 Opening。', source: { path: 'packages/application-runtime/src/runtime/narrative-runtime.ts', line: 706, endLine: 765 } },
    ],
  },
  {
    id: 'import', title: '导入角色', summary: '从一个角色文件到本地 Card 与资源。',
    boundary: '导入按“媒体落盘 → 数据库领域提交 → 角色目录投影”三段依次执行，完成后仅就绪静态资源，进入游玩后才会启动 Agent。',
    steps: [
      { edge: 'file-http', title: '接收文件', detail: '通过原始 HTTP body 接收 ZIP 或 PNG 角色包。' },
      { edge: 'http-codec', title: '识别与校验', detail: '先解析容器和校验引用、路径、CRC 与大小预算。' },
      { edge: 'codec-blobs', title: '保存媒体', detail: '头像和背景先创建本地 Media Asset，得到 assetId。' },
      { edge: 'blobs-import', title: '交给领域导入', detail: '将媒体引用填入已解码 artifact，再调用 importCardBundle。' },
      { edge: 'import-resources', title: '提交 Card 与资源', detail: '创建新 Card、Prompt Resources、绑定和关联声明。' },
      { edge: 'resources-directory', title: '保存目录', detail: '新 Card 提交后保存目录；失败时已导入的 Card 不消失。' },
    ],
  },
  {
    id: 'timeline', title: '创建 Timeline', summary: '从 Card 开始一条独立的故事线。',
    boundary: '创建阶段会物化初始 State、Opening 正文与同 ID 根 Session；运行期动态文本继续按引用读取最新资源，副 Session 按需另行创建。',
    steps: [
      { edge: 'play-api', title: '选择角色并开始', detail: '剧情工作区调用 narratives.create({ cardId })。' },
      { edge: 'api-router', title: '传输业务请求', detail: 'Typed API 经 tRPC Client 发送到本地 POST /trpc/*。' },
      { edge: 'router-create', title: '进入领域操作', detail: 'Server 将调用交给 Narrative Runtime。' },
      { edge: 'create-resources', title: '读取当前 Card', detail: '读取初始 State 声明、Opening 和运行依赖。' },
      { edge: 'resources-create', title: '物化初始内容', detail: '编排 State，并渲染要保存的 Opening。' },
      { edge: 'create-narrative', title: '创建故事与分支索引', detail: '在共享事务中保存 State Revision、Timeline（及根 Session）、Branch 和 Opening。' },
    ],
  },
  {
    id: 'submit', title: '发送正文', summary: '先保存故事输入，再发起 Agent 工作。',
    boundary: '“提交正文”与“启动执行”由 Client 分两步顺序触发：正文提交成功后即进入分支持久化，随后再携带该节点身份请求启动 Agent Run。',
    steps: [
      { edge: 'play-api', title: '提交本轮输入', detail: '界面保留节点身份与预期 Branch Head。' },
      { edge: 'api-router', title: '调用本地 API', detail: '先通过 appendInput 持久化用户正文，确认落盘后再触发模型执行。' },
      { edge: 'router-input', title: '检查目标分支', detail: 'Narrative Runtime 执行节点追加。' },
      { edge: 'input-narrative', title: '持久化用户正文', detail: '检查 Head 并独立提交节点，提交成功后即成为分支事实。' },
      { edge: 'narrative-session', title: '校验主写作 Session', detail: 'Client 校验当前 Timeline 已关联主写作 Session 后，携带已提交的 inputNodeId 发起执行；即使此处中断，前序正文依然已保存在分支中。' },
      { edge: 'session-prompt', title: '准备本轮上下文', detail: 'Run 使用明确的 Timeline、Branch 和输入节点身份。' },
      { edge: 'prompt-loop', title: '开始 Agent Run', detail: '编译后的输入进入模型与工具循环。' },
    ],
  },
  {
    id: 'agent', title: '模型与工具', summary: '模型生成、工具执行与工作记录的循环。',
    boundary: '工具调用属于按需触发的可选分支：模型未请求工具时直接验收最终文本并结束本轮；只有调用已授权的写入工具时才会更新 Timeline 正文或状态。',
    steps: [
      { edge: 'session-prompt', title: '读取本轮配置', detail: '解析 Preset、Model、资源来源、历史和挂载工具。' },
      { edge: 'prompt-loop', title: '编译模型输入', detail: 'messages 与 Native tools 分别进入请求。' },
      { edge: 'loop-gateway', title: '发起 Provider Step', detail: 'Loop 将本轮输入交给 Gateway。' },
      { edge: 'gateway-provider', title: '跨出本地边界', detail: 'Gateway 通过 Adapter 和授权凭据调用外部 Provider。' },
      { edge: 'provider-loop', title: '接收模型结果', detail: 'Gateway 归一化结果；Loop 判断 Invocation、完成或失败。' },
      { edge: 'loop-transcript', title: '保存执行事实', detail: '持久化 Observation、消息、Invocation 和 Run 状态。' },
      { edge: 'transcript-tools', title: '执行可选工具', detail: '仅有合法 Invocation 时，在受控能力范围执行。' },
      { edge: 'tools-transcript', title: '保存工具结果', detail: '成功、拒绝或失败均作为 Tool Result 记录。' },
      { edge: 'transcript-loop', title: '进入下一步', detail: 'Replay 包含工具结果的新输入，再执行 Provider Step。' },
    ],
  },
  {
    id: 'extension', title: '安装扩展', summary: '安装身份、资源导入与模块激活分开。',
    boundary: '本路径聚焦于服务端模块的安装、授权启用与平台能力注册主线；客户端渲染器与脚本运行环境另由各自宿主机制管控。',
    steps: [
      { edge: 'extension-manager', title: '显式管理安装', detail: '经本地 extensions API 指定包与全局 / Card 目标。' },
      { edge: 'manager-host', title: '授权与启用', detail: '安装验证后，显式启用模块并授予必要能力。' },
      { edge: 'host-kernel', title: '注册平台能力', detail: 'Host 以模块真实安装身份向 Kernel 注册 RPC 等平台能力，供后续业务按需调用。' },
    ],
  },
];

export function sourceUrl(source: Source) {
  return `https://github.com/The-LoomStudio/LoomStudio/blob/${snapshot.baseline}/${source.path}#L${source.line}${source.endLine ? `-L${source.endLine}` : ''}`;
}
