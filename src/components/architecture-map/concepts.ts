import type { Source } from './map-data';

type Concept = {
  summary: string;
  detail: string;
  fields: { name: string; meaning: string }[];
  example: object;
  source: Source;
};

export const concepts: Record<string, Concept> = {
  Lore: {
    summary: '以树形结构保存的设定资源，按挂载与激活条件注入上下文。',
    detail: 'Lore 以 lore 类型的 Prompt Resource 保存。Agent 会读取 Preset 的显式挂载，并在预设启用 useCardLore 时合并 Card 引用的 Lore；全局手动挂载同样受预设继承开关控制，Card 内联的 lore.entries 则单独存储。条目中的 enabled 是静态开关，本轮是否生效还取决于激活条件求值。',
    fields: [
      { name: 'resourceKind', meaning: 'lore 表示设定资源。' },
      { name: 'rootNode / children', meaning: '树形组织，正文放在 entry 的 body 中。' },
      { name: 'source', meaning: '记录挂载来源为 manual（手动）或 preset（预设），用于区分挂载方式。' },
      { name: 'orderIndex', meaning: '该挂载在来源内的排序。' },
      { name: 'useCardLore', meaning: 'Preset 的开关；false 时不自动采用 Card 引用的 Lore。' },
    ],
    example: {
      resource: {
        id: 'demo-lore', resourceKind: 'lore', label: 'Nom 的图书馆', version: 1, rootNodeId: 'demo-root',
        rootNode: { id: 'demo-root', kind: 'module', label: '场景设定', children: [
          { id: 'demo-entry', kind: 'entry', label: '藏书室', enabled: true, body: '书页之间藏着尚未讲完的故事。' },
        ] },
      },
      mount: { loreResourceId: 'demo-lore', source: { kind: 'preset', id: 'demo-preset' }, orderIndex: 0 },
    },
    source: { path: 'packages/shared/src/prompt-resource-contracts.ts', line: 58, endLine: 77 },
  },
  Preset: {
    summary: 'Agent 的作者配置与资源引用。',
    detail: 'Preset 同样以 Prompt Resource 存储，Session 通过 agentPresetId 按引用关联它。Preset 关联的资源挂载与工具挂载各自独立记录，运行构建时按引用读取最新配置。',
    fields: [
      { name: 'resourceKind', meaning: 'preset 表示预设资源。' },
      { name: 'version', meaning: '可用于修改时的版本检查。' },
      { name: 'rootNode', meaning: '作者维护的预设正文树。' },
    ],
    example: { id: 'demo-preset', resourceKind: 'preset', label: '故事助手', version: 1, rootNodeId: 'demo-preset-root',
      rootNode: { id: 'demo-preset-root', kind: 'module', label: '预设', children: [] } },
    source: { path: 'packages/application-data/src/prompt-resource/types.ts', line: 37 },
  },
  Timeline: {
    summary: '独立故事线的核心身份与元信息入口。',
    detail: 'Timeline 关联当前活跃的 Branch、提示词资源和来源 Card。Branch 的 headNodeId 指向 Narrative Node 索引，将分支进度映射到同 ID 根 Session 中保存的权威正文消息。',
    fields: [
      { name: 'createdFrom', meaning: '创建故事线时使用的 Card 与版本。' },
      { name: 'activeBranchId', meaning: '当前故事分支。' },
      { name: 'promptResourceIds', meaning: '本条故事线关联的资源身份。' },
    ],
    example: { id: 'demo-timeline', title: '书页后的房间', createdFrom: { cardId: 'demo-card', cardVersion: 1 },
      promptResourceIds: ['demo-lore'], activeBranchId: 'demo-branch' },
    source: { path: 'packages/application-data/src/narrative/types.ts', line: 20 },
  },
  Branch: {
    summary: '同一条故事线中的正文索引与状态位置。',
    detail: 'Branch 属于 Timeline，headNodeId 指向当前 Narrative Node 索引，stateHeadRevisionId 指向对应状态版本。分叉可记录父分支与分叉节点；canonical 消息由 Timeline 根 Session 保存，Timeline 的扩展采用关系由各分支共享。',
    fields: [
      { name: 'timelineId', meaning: '所属故事线的身份。' },
      { name: 'headNodeId', meaning: '当前 Narrative Node 索引，可在空分支上缺省。' },
      { name: 'stateHeadRevisionId', meaning: '这个分支当前采用的状态版本。' },
      { name: 'parentBranchId / forkedFromNodeId', meaning: '记录父分支与分叉起点节点，用于追溯分支谱系。' },
    ],
    example: { id: 'demo-branch', timelineId: 'demo-timeline', headNodeId: 'demo-input', stateHeadRevisionId: 'demo-state-revision' },
    source: { path: 'packages/application-data/src/narrative/types.ts', line: 37, endLine: 49 },
  },
  State: {
    summary: '有归属和版本的结构化故事状态。',
    detail: 'Scope 区分 global 与 timeline，Revision 保存 snapshot、变更操作与 changesetId。故事分支通过 stateHeadRevisionId 选择版本；状态与叙事正文、Lore 作者设定分别存储。',
    fields: [
      { name: 'scopeId', meaning: '状态所属作用域，作用域记录其 ownerId。' },
      { name: 'snapshot', meaning: '该版本的结构化内容；示例字段仅用于说明。' },
      { name: 'parentRevisionId', meaning: '可选的前一状态版本。' },
      { name: 'changesetId', meaning: '产生该版本的提交身份。' },
    ],
    example: { scope: { id: 'demo-state', kind: 'timeline', ownerId: 'demo-timeline' },
      revision: { id: 'demo-state-revision', scopeId: 'demo-state', changesetId: 'demo-changeset', snapshot: { scene: '藏书室' }, operations: [] } },
    source: { path: 'packages/application-data/src/state/types.ts', line: 10, endLine: 34 },
  },
  Session: {
    summary: '独立的 Agent 工作身份。',
    detail: '普通 kind: agent 的 Session 固定引用一个 Preset，可选关联 Timeline；每条 Timeline 还配有同 ID 的 kind: timeline 根 Session，用来承接故事输入、共享工作历史并允许在安全边界内调整 Preset。Session 的 Transcript 记录模型工作过程，故事正文需通过授权写入工具提交才会进入 Narrative。',
    fields: [
      { name: 'kind', meaning: 'agent 是普通工作 Session；timeline 是故事根 Session。' },
      { name: 'agentPresetId', meaning: '普通 Session 固定引用；根 Session 可暂未配置。' },
      { name: 'timelineId', meaning: '普通 Session 可选关联；根 Session 与 Timeline 同 ID。' },
      { name: 'headEntryId / entryCount', meaning: '工作记录的 Head 与条目数量。' },
    ],
    example: { id: 'demo-timeline', kind: 'timeline', agentPresetId: 'demo-preset', timelineId: 'demo-timeline', title: '书页后的房间', entryCount: 0 },
    source: { path: 'packages/application-data/src/agent/types.ts', line: 18 },
  },
  PromptBuild: {
    summary: 'Application 将选定来源投影为 Provider 输入。',
    detail: 'Preset 有序树组织 Prompt；Runtime 准备 Lore、Narrative / Session History 与本轮输入，按 Activation 和 DFS 编排。作者正文处理器仅在明确采用时运行。Native Tools 与 messages 分开传递；Content Tool 描述进入 PromptBuild。',
    fields: [
      { name: 'SourceNode / PromptContribution', meaning: '来源树节点与独立贡献，保留来源身份。' },
      { name: 'Anchor / Slot', meaning: '来源贡献进入预设骨架的位置及局部顺序。' },
      { name: 'Activation', meaning: '本轮按开关、关键词或事实条件求值。' },
      { name: 'Provider messages', meaning: '由 Application DFS 编排生成的最终模型消息序列。' },
    ],
    example: { preset: 'ordered-preset-tree', source: ['lore', 'narrative-projection', 'session-history', 'current-input'], compiler: 'Application DFS' },
    source: { path: 'packages/application-runtime/src/prompt/prompt-build-pipeline.ts', line: 44 },
  },
  Tool: {
    summary: '工具从契约定义、预设挂载到运行时注册分三阶段生效。',
    detail: 'Tool Definition 保存模型可见合同和 Handler 身份；Preset Tool Mount 决定本轮候选与 Activation；Runtime Registry 提供实际执行器。Native Function Tools 作为独立请求字段，Content Tools 的说明作为 Prompt 来源。',
    fields: [
      { name: 'Tool Definition', meaning: '工具身份、参数合同与执行器引用。' },
      { name: 'Preset Tool Mount', meaning: '某个 Preset 是否采用，以及 Activation 和投影设置。' },
      { name: 'Runtime Registration', meaning: '在运行时注册的实际执行器；工具需完成注册并满足挂载条件才可调用。' },
      { name: 'Transport', meaning: '工具传递方式，支持 Native Function 或 Content 文本注入两种形式。' },
    ],
    example: { definition: 'world.read_state', mount: { presetId: 'demo-preset', defaultEnabled: true }, transport: 'native-function' },
    source: { path: 'packages/application-runtime/src/agents/tool-registry.ts', line: 1 },
  },
  Extension: {
    summary: 'Package、Module、Instance 与授权各有边界。',
    detail: 'Package 可只携带声明式资源，也可包含声明 runtime、能力贡献与权限请求的 Module；Instance 代表模块在宿主中的一次运行激活。扩展需依次经过安装、资源导入、授权启用并匹配当前故事或预设条件，才会实际生效；其中 Server Module 在服务端同进程内作为受信任代码执行。',
    fields: [
      { name: 'Package', meaning: '分发来源与共享资源归属，可零 Module。' },
      { name: 'Module', meaning: 'Package 内的 runtime、入口、Grant 与贡献合同。' },
      { name: 'Instance', meaning: 'Host 管理的一次激活及受管注册资源。' },
      { name: 'dependencies', meaning: '安装预览核对身份、版本、来源与循环；缺失依赖需确认安装。' },
    ],
    example: { packageId: 'author.example', modules: [{ id: 'server', runtime: 'server' }, { id: 'panel', runtime: 'client' }] },
    source: { path: 'packages/extension-sdk/extension-host/src/instance.ts', line: 51 },
  },
  LoomScript: {
    summary: 'Script Document 与目标 Mount；声明式贡献和代码运行分离。',
    detail: 'Loom Script 既可以只声明纯文本变换/提取规则，也可以通过授权 Mount 在 Client、Worker 或 Server 环境中运行脚本代码。更新脚本源码后需显式刷新挂载版本才会切换运行实例；其中 Worker 模式用于隔离主线程负载，运行权限仍由宿主环境控制。',
    fields: [
      { name: 'Script Document', meaning: '保存 Metadata、版本与 Blob 源码。' },
      { name: 'Mount', meaning: '保存目标、采用版本、启用、配置与 Grant。' },
      { name: 'text-transform / text-extractor', meaning: '可由平台声明式执行，不要求 JS 运行。' },
      { name: 'runtime', meaning: 'declarative、client-sandbox、client、client-worker 或 server。' },
    ],
    example: { document: 'airp.loomScript', mount: 'airp.loomScriptMount', contributions: ['text-transform', 'text-extractor'] },
    source: { path: 'packages/application-runtime/src/scripts/loom-script-text-pipeline.ts', line: 16 },
  },
  Observation: {
    summary: '构建追踪、模型调用观测与运行日志各自独立记录。',
    detail: 'Build Observation 记录编译消息、来源与变换诊断；Provider Observation 记录单步模型调用及供应商返回的实际 usage。请求前的 Token 估算仅作构建期参考，实际用量以供应商回传的 usage 为准；Operational Log 则只记录精简的运行摘要。',
    fields: [
      { name: 'Build Observation', meaning: '来源、编译消息和构建过程中的观察。' },
      { name: 'Provider Observation', meaning: 'Provider / Model / Call ID、Stop Reason 与可用 usage。' },
      { name: 'Request Measurement', meaning: '请求前估算，和 Provider 报告的 usage 分开保存。' },
      { name: 'Log / Observation / Statistics', meaning: '运行日志、短期模型观测与 Dashboard 持久化统计各自独立存储并遵循不同保留周期。' },
    ],
    example: { build: 'messages + sources + transformations', provider: 'model + callId + usage', logs: 'operational summaries' },
    source: { path: 'packages/application-runtime/src/observability/types.ts', line: 48, endLine: 77 },
  },
  Run: {
    summary: 'Session 中的单次模型与工具执行周期。',
    detail: '发起执行时可传入已提交的 inputNodeId。下方示例展示的是调用入口 InvokeAgentTurn 的参数字段；模型调用与工具执行过程会分阶段记录在 Run 中，最终文本输出需通过写入工具才会成为 Narrative 正文。',
    fields: [
      { name: 'agentSessionId', meaning: '执行归属的工作 Session。' },
      { name: 'inputNodeId', meaning: '本轮已提交消息关联的 Narrative Node 索引。' },
      { name: 'branchId', meaning: '本轮使用的目标故事分支。' },
    ],
    example: { agentSessionId: 'demo-session', input: '继续这一轮故事。', narrativeTarget: { timelineId: 'demo-timeline', branchId: 'demo-branch', inputNodeId: 'demo-input' } },
    source: { path: 'packages/application-runtime/src/types.ts', line: 932 },
  },
  inputNodeId: {
    summary: '先提交的用户正文节点身份。',
    detail: '用户输入先以 loom-markdown.v1 格式持久化为正文节点，再将节点 ID 交给 Agent 启动执行；两次操作相互独立，后续执行失败时已提交的正文仍保留在故事分支中。',
    fields: [
      { name: 'nodeId', meaning: '追加用户正文时提供的节点身份。' },
      { name: 'expectedHeadNodeId', meaning: '追加前预期的分支 Head，用于检查并发。' },
      { name: 'content', meaning: 'API 接收的本轮正文；Runtime 将它保存为 body.raw，格式为 loom-markdown.v1。' },
    ],
    example: { timelineId: 'demo-timeline', branchId: 'demo-branch', nodeId: 'demo-input', expectedHeadNodeId: null,
      content: 'Nom，打开那本书。' },
    source: { path: 'packages/application-runtime/src/types.ts', line: 710 },
  },
};
