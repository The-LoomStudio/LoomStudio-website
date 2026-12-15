---
title: Prompt Build
description: 将分散的故事正文、设定与运行时状态编译为清晰可查的模型输入
group: architecture
order: 30
audience: [contributor, ai]
aiReady: true
status: ready
updatedAt: "2026-12-15"
---

## 四个核心概念

Prompt Build 可以通过四个概念建立理解：

| 概念 | 职责 |
| --- | --- |
| Structure | 定义提示词的消息序列、Anchor / Slot 锚点与有序树编排骨架 |
| Source | 提供 Preset、Lore、Narrative 投影、Session 工作历史与本轮输入 |
| Activation | 按启用状态、关键词或运行时事实求值本轮是否纳入 |
| Trace | 说明来源选择、加工、激活与消息投影的可观察记录 |

## 保存启用（Enabled）与本轮生效（Active）

`Enabled` 表示创作者保存的启用开关状态，`Active` 则是某轮提示词编译时动态求值后的实际生效结果。

例如，一条 Lore 设定可以长期保持 `Enabled`，但在某一轮是否 `Active` 并进入模型上下文，取决于它的触发条件是否与当前剧情事实匹配。扩展处理器对正文或候选内容的加工也只作用于本轮编译结果，不会修改已保存的原文数据。

## 从内容来源到模型接入

~~~text
构建器拉取可用 Source 集合
  → 组成 SourceNode 与 PromptContribution
  → 可选的扩展处理器执行 prepare / render
  → Application 按 Preset 有序树、Anchor / Slot 与 Activation 做 DFS 编排
  → 生成 Provider messages；Provider-managed Tools 作为独立数组
  → AI Gateway / Adapter 映射 Provider 请求并记录外部响应事实
~~~

Prompt Build 在应用层完成组装，随后交由 Gateway / Adapter 映射为各模型服务商的请求协议并记录返回结果。用于提示词说明的 Content Tool 描述会随消息一起编入上下文，而原生函数调用工具（Native Function Tools）则作为独立参数传给模型接口。

## 链路追踪（Trace）的价值

长篇故事往往同时包含大量设定、历史消息与动态规则。Prompt Build 在编译过程中记录来源文件、版本号、装配位置、激活条件以及加工前后的变化，创作者可以直接在检查视图中核对某条设定为何生效或未被纳入，排查上下文问题时无需盲猜。
