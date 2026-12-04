import type { MapCategory } from './MapColorLegend';
import type { Source } from './map-data';

export type SceneKind = 'workflow' | 'dataflow' | 'lifecycle' | 'sequence';
export type Side = 'left' | 'right' | 'top' | 'bottom';
export type SceneNode = {
  id: string; title: string; summary: string; detail: string; source: Source;
  category: MapCategory; x: number; y: number; role: 'step' | 'decision' | 'data' | 'state' | 'participant';
  outcome?: 'waiting' | 'success' | 'failure';
};
export type SceneEdge = {
  id: string; from: string; to: string; label: string; detail: string; source: Source;
  kind: 'main' | 'branch' | 'return' | 'write' | 'read';
  fromSide?: Side; toSide?: Side; via?: [number, number][]; labelAt?: [number, number];
  // Fraction along the node edge, used to keep incoming and outgoing routes distinct.
  fromOffset?: number; toOffset?: number;
  // Sequence messages attach to lifelines at a chronological row, not header boxes.
  messageY?: number;
};
export type SceneFrame = { id: string; title: string; note: string; x: number; y: number; width: number; height: number };
export type SemanticScene = {
  id: SceneKind; title: string; question: string; boundary: string;
  frames: SceneFrame[]; nodes: SceneNode[]; edges: SceneEdge[];
  width: number; height: number;
};
const loop = 'packages/application-runtime/src/agents/tool-loop.ts';
const turn = 'packages/application-runtime/src/agents/agent-turn.ts';
const runtime = 'packages/application-runtime/src/runtime/agents-runtime.ts';
const processing = 'packages/application-runtime/src/prompt/process-prompt.ts';
const runs = 'apps/studio-server/src/agents/agent-run-service.ts';
const client = 'apps/studio-client/src/features/narrative-runtime/model/use-narrative-runtime.ts';
const narrative = 'packages/application-runtime/src/runtime/narrative-runtime.ts';
const src = (path: string, line: number, endLine: number): Source => ({ path, line, endLine });
const edge = (id: string, from: string, to: string, label: string, detail: string, source: Source, options: Partial<SceneEdge> = {}): SceneEdge =>
  ({ id, from, to, label, detail, source, kind: 'main', ...options });
const lane = (id: string, title: string, note: string, y: number): SceneFrame => ({ id, title, note, x: 0, y, width: 1520, height: 200 });

const workflow: SemanticScene = {
  id: 'workflow', title: '模型与工具的执行循环', question: '谁负责执行？什么时候继续、结束或留下恢复记录？',
  boundary: '图中节点对应循环中的执行阶段，用于展示已有 Session 在一次轮次内的控制流转；工具调用的审批策略与数据写入边界由各自作用域独立管控。',
  width: 1520, height: 1000,
  frames: [lane('prepare', '01 · Application Runtime', '准备本轮上下文', 0), lane('provider', '02 · Provider 与响应处理', '调用模型 → 接受结果 → 判断分支', 240), lane('tools', '03 · Tool 与 Transcript', '执行副作用 → 记录结果 → 返回下一步', 480), lane('interrupt', '04 · 中断与恢复', '保护现场并校验未知副作用后再继续', 720)],
  nodes: [
    { id: 'context', category: 'runtime', title: '准备上下文与工具', summary: 'Preset / Lore / 历史 / Tool Mount', detail: 'Runtime 准备模型绑定、PromptBuild、挂载工具和明确的 Narrative 目标，随后调用 Tool Loop。', source: src(runtime, 598, 611), x: 70, y: 70, role: 'step' },
    { id: 'checkpoint', category: 'storage', title: '记录本轮起点', summary: '用户消息 + running checkpoint', detail: '新执行保存用户消息和 provider 阶段恢复点；恢复执行使用 sourceRunId，并复用已有用户条目。', source: src(loop, 400, 409), x: 490, y: 70, role: 'data' },
    { id: 'model', category: 'external', title: '调用所选模型', summary: 'messages 与 Native tools', detail: 'Provider Step 向外部模型发出推理请求并将流事件传回 Run，所有工具请求均由本地受控环境解析执行。', source: src(loop, 505, 557), x: 490, y: 310, role: 'step' },
    { id: 'response', category: 'decision', title: '判断响应内容', summary: 'Invocation / 完整正文 / 截断', detail: '将模型响应归一化并记录为 Observation，随后综合检查响应中的 Native 与 Content Invocation，只要存在有效工具调用即进入工具分支。', source: src(loop, 558, 576), x: 910, y: 310, role: 'decision' },
    { id: 'finish', category: 'runtime', title: '接受最终回复', summary: '无工具调用且有完整文本', detail: '完整回复经由已启用的状态文本处理后结束本轮；该文本作为助手工作输出保留在 Session 中，需通过写入工具才进入 Narrative 正文。', source: src(loop, 634, 662), x: 1230, y: 70, role: 'step', outcome: 'success' },
    { id: 'tool', category: 'tool', title: '执行受控工具', summary: '合法 Invocation 与执行作用域', detail: '按挂载配置、参数契约与执行作用域调用本地工具处理器，其中敏感操作按需触发对应工具的审批逻辑。', source: src('packages/application-runtime/src/agents/tool-registry.ts', 415, 443), x: 910, y: 550, role: 'step' },
    { id: 'result', category: 'storage', title: '保存工具结果', summary: 'Tool Result + 下一步 checkpoint', detail: '结果加入 Transcript 和模型 Replay；最后一个工具完成后记录下一次 Provider Step 的恢复点。工具自身的失败结果也可进入 Replay。', source: src(loop, 783, 816), x: 490, y: 550, role: 'data' },
    { id: 'failure', category: 'decision', title: '中断或执行异常', summary: '暂停、取消、抛出错误', detail: '捕获执行异常；尚未得到结果的 Invocation 被配对为中断结果，避免把不确定状态当成成功。', source: src(loop, 843, 864), x: 1230, y: 790, role: 'step', outcome: 'failure' },
    { id: 'recovery', category: 'storage', title: '记录可恢复现场', summary: '消息、阶段、工具合同、加工快照', detail: '暂停或失败可记录 checkpoint。恢复前核对工具合同；中断工具结果未知时拒绝重复副作用。普通取消走 aborted 记录。', source: src(loop, 391, 409), x: 490, y: 790, role: 'data', outcome: 'waiting' },
  ],
  edges: [
    edge('prepare-start', 'context', 'checkpoint', '准备完成', '模型与工具准备完成后进入 Loop。', src(runtime, 483, 507)),
    edge('start-model', 'checkpoint', 'model', '开始 Provider Step', '写入起点后执行模型步骤。', src(loop, 406, 437), { fromSide: 'bottom', toSide: 'top', toOffset: .3, via: [[610, 205], [562, 205]], labelAt: [562, 275] }),
    edge('model-response', 'model', 'response', 'Observation', '模型结果先保存为执行观察。', src(loop, 503, 508)),
    edge('response-tool', 'response', 'tool', '存在 Invocation', '存在工具请求时才进入工具执行分支。', src(loop, 612, 635), { kind: 'branch', fromSide: 'bottom', toSide: 'top' }),
    edge('tool-result', 'tool', 'result', 'Tool Result', '保存受控工具返回的结果。', src(loop, 790, 800), { kind: 'write', fromSide: 'left', toSide: 'right' }),
    edge('result-model', 'result', 'model', 'Replay · 下一步', '用已接受的工具结果继续下一次模型调用。', src(loop, 790, 816), { kind: 'return', fromSide: 'left', toSide: 'left', toOffset: .75, via: [[420, 606], [420, 394]], labelAt: [420, 485] }),
    edge('response-finish', 'response', 'finish', '完整正文 · 无工具', '满足完整回复条件才接受最终输出。', src(loop, 634, 662), { kind: 'branch', fromSide: 'right', toSide: 'left', via: [[1190, 366], [1190, 126]], labelAt: [1190, 265] }),
    edge('response-continue', 'response', 'model', 'length · 续写', '无工具且输出被长度截断时追加已接受消息并继续。', src(loop, 691, 707), { kind: 'return', fromSide: 'top', toSide: 'top', toOffset: .7, via: [[1030, 230], [658, 230]], labelAt: [820, 230] }),
    edge('model-failure', 'model', 'failure', '调用异常 / 中断', '执行异常进入 Loop 的统一中断处理。', src(loop, 823, 864), { kind: 'branch', fromSide: 'left', fromOffset: .25, toSide: 'bottom', via: [[330, 338], [330, 950], [1350, 950]], labelAt: [330, 730] }),
    edge('tool-failure', 'tool', 'failure', '执行中断', '执行中断且结果未知的工具会被标记为中断状态，防止恢复时重复产生副作用。', src(loop, 843, 864), { kind: 'branch', fromSide: 'right', toSide: 'top', via: [[1350, 606]], labelAt: [1350, 700] }),
    edge('failure-record', 'failure', 'recovery', '按中断原因记录', '暂停或异常中断时按原因保存 checkpoint，普通取消则记录 aborted；能否恢复取决于现场完整性与工具契约校验。', src(loop, 897, 942), { kind: 'write', fromSide: 'left', toSide: 'right' }),
  ],
};

const dataflow: SemanticScene = {
  id: 'dataflow', title: 'PromptBuild 的上下文数据流', question: '哪些数据被选中、怎样加工，最终什么会发送给模型？',
  boundary: '本图展示单轮推理的只读上下文构建过程：Lore 设定、Narrative 正文与 Session 工作记录各有独立存储，所有筛选与加工均在临时投影中完成，源数据保持不变。',
  width: 1570, height: 870,
  frames: [
    { id: 'sources', title: '01 · 来源', note: '持久内容与本轮输入', x: 0, y: 0, width: 280, height: 850 },
    { id: 'selection', title: '02 · 选择与组合', note: '身份、采用和作用域', x: 400, y: 0, width: 280, height: 850 },
    { id: 'processing', title: '03 · 加工与编排', note: 'Application DFS', x: 810, y: 0, width: 280, height: 850 },
    { id: 'output', title: '04 · 输出', note: '模型请求与恢复投影', x: 1240, y: 0, width: 310, height: 850 },
  ],
  nodes: [
    { id: 'lore', category: 'storage', title: 'Preset 与 Lore', summary: '作者树与显式 LoreMount', detail: '读取当前 Preset 的显式 Lore 挂载，并在开启 useCardLore 时合并 Card 引用的 Lore；Card 内联的 lore.entries 独立存储于另一读取路径。', source: src(turn, 78, 114), x: 20, y: 110, role: 'data' },
    { id: 'history', category: 'storage', title: '历史与当前输入', summary: 'Narrative / Session / input', detail: 'Runtime 将 Narrative History 与 Session History 冻结为本轮文本投影，再构造 SourceNode 与贡献；Session 历史是否采用取决于 Preset 的 historyPolicy。Loom Script 可贡献声明式 text-transform 与 text-extractor；变换不改写 canonical 正文或 Transcript 原文。', source: src('packages/application-runtime/src/scripts/loom-script-text-pipeline.ts', 16, 64), x: 20, y: 355, role: 'data' },
    { id: 'tools', category: 'tool', title: '挂载工具', summary: 'Content 与 Native 两种传输', detail: '工具集合编译后，Content Tool 可贡献正文；Native Tool 规范作为独立请求字段。', source: src(loop, 189, 275), x: 20, y: 660, role: 'data' },
    { id: 'select', category: 'runtime', title: '筛选资源', summary: 'Lore 分类、去重、安装作用域', detail: '从明确来源读取资源。不可用的可选资源留下诊断；当前 Preset 不可用会阻断执行。', source: src(turn, 78, 114), x: 420, y: 110, role: 'step' },
    { id: 'compose', category: 'runtime', title: '组合构建模型', summary: 'SourceNode + Contribution', detail: '组合作者资源、Runtime 历史、当前输入及允许的扩展贡献；Preset 根作为编排骨架。', source: src(turn, 115, 151), x: 420, y: 355, role: 'step' },
    { id: 'process', category: 'runtime', title: '作者正文加工', summary: '可选 prepare → 有序 render', detail: '显式 processorId 才执行处理器。prepare 修改本轮候选；Activation / DFS 确定发送顺序；render 后展开普通宏。未采用处理器的正文直接编排。', source: src(processing, 22, 109), x: 830, y: 355, role: 'step' },
    { id: 'messages', category: 'external', title: 'Provider messages', summary: '已编排的模型上下文', detail: '加工投影或普通编译产出消息；恢复时复用已接受的消息，不重新执行作者模板。', source: src(turn, 152, 183), x: 1270, y: 355, role: 'data' },
    { id: 'native', category: 'tool', title: 'Native tools', summary: '独立的工具规范数组', detail: 'Native 工具规范作为独立的请求字段传递给模型服务，供模型在推理过程中按需选择调用。', source: src(loop, 463, 481), x: 1270, y: 660, role: 'data' },
    { id: 'snapshot', category: 'storage', title: '加工与恢复快照', summary: '已接受消息与处理后贡献', detail: '处理过的来源与投影随恢复 checkpoint 保存；恢复缺少所需加工快照时明确失败。', source: src(turn, 168, 183), x: 1270, y: 110, role: 'data' },
  ],
  edges: [
    edge('lore-select', 'lore', 'select', '资源引用', '读取 Preset 显式挂载和可选 Card Lore。', src(turn, 78, 98), { kind: 'read' }),
    edge('select-compose', 'select', 'compose', '资源树', '筛选后的作者资源参与模型组合。', src(turn, 129, 151), { fromSide: 'bottom', toSide: 'top' }),
    edge('history-compose', 'history', 'compose', '历史 / 当前输入', 'Runtime 来源进入同一构建模型。', src(turn, 115, 151), { kind: 'read' }),
    edge('tools-compose', 'tools', 'compose', 'Content 贡献', 'Content 工具贡献正文，与 Native 规范分离。', src(runtime, 1368, 1378), { fromSide: 'right', toSide: 'bottom', via: [[540, 716]], labelAt: [540, 605] }),
    edge('compose-process', 'compose', 'process', '候选正文与能力', '当前构建模型进入异步加工或普通编排。', src(turn, 152, 181)),
    edge('process-messages', 'process', 'messages', '有序消息', '输出实际使用的文本片段和消息。', src(processing, 89, 111)),
    edge('messages-snapshot', 'messages', 'snapshot', '保存加工投影', '将加工结果作为只读快照与恢复消息一并保存，源资源保持只读。', src(turn, 171, 183), { kind: 'write', fromSide: 'top', toSide: 'bottom' }),
    edge('tools-native', 'tools', 'native', 'Native Tool 规范', '独立于 Prompt 正文进入模型请求。', src(loop, 463, 481), { fromSide: 'bottom', toSide: 'bottom', via: [[140, 810], [1390, 810]], labelAt: [800, 810] }),
  ],
};

const lifecycle: SemanticScene = {
  id: 'lifecycle', title: 'Server Run 的生命周期', question: '一个 runId 何时完结？恢复执行如何分配新身份？',
  boundary: '本图聚焦服务端 AgentRun.state 的状态流转（与 Transcript 内的条目状态及循环阶段相互独立）。恢复执行时会生成全新的 runId 并通过 sourceRunId 关联原执行。',
  width: 1520, height: 950,
  frames: [lane('main', '01 · 执行与正常结束', '对象：Server AgentRun', 0), lane('wait', '02 · 暂停与恢复请求', '恢复资格取决于 checkpoint 和合同校验', 300), lane('end', '03 · 异常结束', '取消与失败分别记录', 680)],
  nodes: [
    { id: 'running', category: 'active', title: 'running', summary: '新 Run 接受执行', detail: 'startAgentRun 创建新身份并置为 running。同一 Session 已有运行中的执行时拒绝并发启动。', source: src(runs, 357, 368), x: 650, y: 70, role: 'state' },
    { id: 'completed', category: 'success', title: 'completed', summary: '执行返回且未被取消', detail: 'Runtime 返回结果且 AbortSignal 未触发，Server 设置 completed，清理恢复点并保留待确认的完成事件。', source: src(runs, 467, 472), x: 1190, y: 70, role: 'state', outcome: 'success' },
    { id: 'suspended', category: 'waiting', title: 'suspended', summary: '用户暂停或得到新 checkpoint', detail: '用户暂停，或异常路径产生新的 checkpoint，会映射为 suspended；是否能继续还需恢复检查。', source: src(runs, 477, 495), x: 60, y: 370, role: 'state', outcome: 'waiting' },
    { id: 'new-run', category: 'active', title: '新的 running Run', summary: '新 runId · 关联 sourceRunId', detail: 'resume 优先读取内存 checkpoint 或从 Transcript 重建恢复现场；校验工具合同与副作用安全性通过后，创建新的 running Run 接续执行，原 Run 保留历史状态。', source: src(runs, 291, 328), x: 650, y: 370, role: 'state' },
    { id: 'abandoned', category: 'waiting', title: '放弃继续', summary: 'abandoned 标记 + discarded 记录', detail: '仅对尚未续接的 suspended Run 生效。清除 checkpoint、设置 abandoned，Transcript 追加 discarded；Server state 本身仍为 suspended。', source: src(runs, 257, 288), x: 60, y: 750, role: 'step', outcome: 'waiting' },
    { id: 'cancelled', category: 'failure', title: 'cancelled', summary: '已取消且不满足暂停条件', detail: '异常处理在排除 suspended 后，若检测到 AbortSignal 已触发则映射为 Server 层的 cancelled 状态（对应 Transcript 中记录的 aborted 事件）。', source: src(runs, 477, 495), x: 650, y: 750, role: 'state', outcome: 'failure' },
    { id: 'failed', category: 'failure', title: 'failed', summary: '异常且无暂停 / 取消条件', detail: '当异常既未产生新 checkpoint 也未触发取消时，Run 状态置为 failed；后续若发起恢复请求，仍需重新校验有效的恢复现场与工具合同。', source: src(runs, 477, 495), x: 1190, y: 750, role: 'state', outcome: 'failure' },
  ],
  edges: [
    edge('complete', 'running', 'completed', '成功返回', '未被取消的正常结果使该执行结束。', src(runs, 467, 472)),
    edge('pause', 'running', 'suspended', 'user-pause / 新 checkpoint', 'pause 触发中断，状态在异步执行结束时更新。', src(runs, 477, 495), { kind: 'branch', fromSide: 'bottom', fromOffset: .2, toSide: 'top', via: [[698, 250], [180, 250]], labelAt: [410, 250] }),
    edge('resume', 'suspended', 'new-run', '接受恢复请求', '取得恢复现场后创建新的 Run 实例继续执行；进入 Loop 前仍会复核工具合同，原 runId 保持历史终态不变。', src(runs, 291, 328), { kind: 'return' }),
    edge('abandon', 'suspended', 'abandoned', '显式放弃', '清除 checkpoint 并在 Transcript 中追加 discarded 标记，属于对 suspended Run 的后续清理动作。', src(runs, 257, 288), { kind: 'branch', fromSide: 'bottom', toSide: 'top', labelAt: [180, 600] }),
    edge('cancel', 'running', 'cancelled', '取消 · 非暂停', '按照 Server catch 中的优先级映射。', src(runs, 477, 495), { kind: 'branch', fromSide: 'bottom', toSide: 'top', via: [[770, 220], [1000, 220], [1000, 610], [770, 610]], labelAt: [1000, 535] }),
    edge('fail', 'running', 'failed', '异常 · 无恢复现场', '异常未满足暂停和取消条件。', src(runs, 477, 495), { kind: 'branch', fromSide: 'bottom', fromOffset: .8, toSide: 'right', via: [[842, 200], [1490, 200], [1490, 806]], labelAt: [1230, 200] }),
  ],
};

const sequence: SemanticScene = {
  id: 'sequence', title: '从正文提交到 Run 启动', question: '正文何时已经保存？哪一步失败不会回滚它？',
  boundary: '本图展示从正文保存到启动执行的调用顺序：叙事写入与 Run 创建分属两个独立阶段；在 Timeline 对话路径中，需已存在同 ID 根 Session 才会继续创建 Run（普通对话则通过 ensureAgentSession 自动准备）。',
  width: 1510, height: 970,
  frames: [
    { id: 'write', title: '01 · 先提交用户正文', note: '检查预期 Head 并保存', x: 0, y: 190, width: 1490, height: 360 },
    { id: 'run', title: '02 · 再启动并观察执行', note: '失败不会撤销前面的正文提交', x: 0, y: 570, width: 1490, height: 360 },
  ],
  nodes: [
    { id: 'client', category: 'client', title: 'Studio Client', summary: '剧情提交控制器', detail: '保存提交身份和预期 Head。确认正文提交后查找当前 Timeline 的根 Session。', source: src(client, 899, 932), x: 20, y: 25, role: 'participant' },
    { id: 'narrative', category: 'runtime', title: 'Narrative Runtime', summary: '正文提交边界', detail: '接收 content 并转换为 loom-markdown.v1 正文，交给 Narrative Store。', source: src(narrative, 399, 412), x: 420, y: 25, role: 'participant' },
    { id: 'store', category: 'storage', title: 'Narrative Store', summary: '消息关联索引与 Branch Head', detail: '持久化 Narrative Node 索引并返回节点、分支与提交事实；canonical 用户消息与索引先原子提交，再启动 Run。', source: src(narrative, 399, 412), x: 820, y: 25, role: 'participant' },
    { id: 'server-run', category: 'server', title: 'Server Run', summary: '独立执行身份与事件', detail: '创建 AgentRun 并启动 Runtime；运行进度由 Run 事件机制提供。', source: src(runs, 139, 144), x: 1220, y: 25, role: 'participant' },
  ],
  edges: [
    edge('append', 'client', 'narrative', '1 · appendInput(content, expectedHeadNodeId)', '先发送用户正文与提交身份。', src(client, 899, 904), { messageY: 280 }),
    edge('write', 'narrative', 'store', '2 · appendInput(body.raw)', 'Runtime 将 content 映射为正文结构。', src(narrative, 399, 412), { kind: 'write', messageY: 355 }),
    edge('committed', 'store', 'narrative', '3 · node / branch / commit', 'Store 返回已经提交的正文与分支。', src(narrative, 402, 412), { kind: 'return', messageY: 430 }),
    edge('accept', 'narrative', 'client', '4 · 标记正文已提交', 'Client 记录 committed，更新节点及 Branch；后续失败不会回滚此提交。', src(client, 904, 913), { kind: 'return', messageY: 505 }),
    edge('create', 'client', 'server-run', '5 · 已有 Timeline 根 Session → createRun(inputNodeId)', '校验根 Session 属于当前 Timeline，再携带已保存 inputNodeId 创建 Run。', src(client, 918, 932), { messageY: 670 }),
    edge('started', 'server-run', 'client', '6 · runId / 执行进度', '创建后的 Run 拥有独立执行身份，后续状态与流式进度通过执行事件链推送，与前序正文持久化阶段彼此解耦。', src(runs, 143, 144), { kind: 'return', messageY: 790 }),
  ],
};

export const semanticScenes: Record<SceneKind, SemanticScene> = { workflow, dataflow, lifecycle, sequence };
