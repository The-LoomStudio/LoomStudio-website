---
title: Narrative Timeline
description: 通过正文节点与分支管理故事世界线，并将剧情内容与后台工作记录分开保存
group: architecture
order: 10
audience: [contributor, ai]
aiReady: true
status: ready
updatedAt: "2026-12-15"
---

## 它记录什么

Narrative Timeline 用于管理故事的分支（Branch）与节点顺序。每条 Timeline 都绑定一个同 ID 的根 Session：正文文本实际保存在根 Session 的消息历史中，而 Narrative Node 作为目录与楼层索引，记录当前分支指向哪条消息以及对应的状态版本（State Head）。

在故事输入框提交内容时，系统会先写入用户消息和正文节点，再启动一轮模型运行（Run）。普通讨论回复仅留在工作记录中，只有处于正文模式且符合写入规则的回复才会被纳入正文分支。

它通常包含：

- 故事身份与剧情分支（Timeline & Branch）
- 按顺序排列的 Narrative Node 与分支索引，定位对应的消息记录
- 与当前世界线关联的状态数据（State Head）
- 可回溯至具体推演会话与操作记录的来源标识

## 它不记录什么

模型接口的原始协议报文、思考推理过程、工具调用详情以及失败重试记录都不属于剧情正文，不会写入 Narrative 分支。由于用户提交正文的动作在启动模型运行之前完成，后续发送或工具执行失败时，已经写下的节点仍会保留。

~~~text
用户提交正文
  → 写入 Narrative 节点
  → 以已提交节点身份启动 Timeline 根 Session 的 Run
  → Provider / Tool Loop
  → 按正文模式采用 Assistant 文本
  → 讨论、工具结果与推理保留在工作记录
~~~

关于声明式与自动正文模式的具体规则，见 [Agent Session](/docs/concepts/agent-sessions)。

## 分支与回溯

剧情分支支持从任意已有节点分叉出新的故事走向。切换分支时，系统会同步切换当前正文指向（Head）与对应的状态版本（State Head）；删除当前分支末尾的最新节点时，系统会先中止进行中的运行，再将分支指针退回至上一节点，同时保留根 Session 的原始记录与底层历史，后续构建按当前分支的节点路径截取对应历史。

## 为何长篇必须如此

长篇叙事需要把剧情正文、编辑操作与模型通信记录分开存放。Narrative Timeline 专注维护正文路径、分支切换与状态版本，根 Session 负责承接交互输入与工具调用历史，剧情摘要和上下文构建则始终围绕当前选中的正文路径展开。
