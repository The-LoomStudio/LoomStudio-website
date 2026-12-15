---
title: 可解释性与 Trace
description: 查看 PromptBuild 构建观察、模型用量统计、运行记录与结构化数据变更
group: architecture
order: 60
audience: [contributor, ai]
aiReady: true
status: ready
updatedAt: "2026-12-15"
---

## 用已有观察定位问题

当模型回复偏离预期时，常见需要核查的问题包括：某条关键设定是否进入上下文、某条规则本轮为何激活或未激活，以及发送给模型的最终消息顺序是什么。Loom Studio 按职责分别记录构建观察、Provider Observation、运行记录与数据变更，供按需排查。

## 按记录类型检查构建与调用

PromptBuild 的构建观察会记录本轮选中的来源、激活条件求值结果、扩展加工前后的只读差异（Diff）以及最终编译出的消息顺序，具体保留的字段取决于当次构建配置：

~~~text
来源与条件求值 (Build Observation)
  ↓
锚点挂载与树序编排 (Anchor / DFS Ordering)
  ↓
可选加工与消息投影 (Transform / Emission)
  ↓
编译后的 messages；Provider 请求及回复另记 Observation
~~~

检查视图可展示实际记录到的来源、激活原因、加工前后差异和消息顺序。面板中的输入 Token 为请求前本地估算，实际用量以模型服务商返回的 usage 为准（部分服务商接口不返回 usage 字段时则仅保留本地估算）。

短期模型观测（`Observation`）默认按保留期与容量上限自动清理（可按需开启本地快照），而工作台「统计（Dashboard）」使用独立的持久化账本累计模型 Token 用量与用户发送次数，日志过期、关闭日志或删除角色不会抹除已发生的累计消耗。

## 变更集与版本安全（Changeset）

结构化状态写入通过 Data Engine 事务记录 Changeset 与 Revision，与其他步骤分层管理：

- 正文提交与模型 Run 启动彼此独立，后续运行失败时已提交的正文节点保持不变
- State Revision 记录结构化状态的历次变更，当前生效版本由所选 Branch 的 Head 决定
- Changeset 支持对可逆的结构化数据操作执行回退；已发出的模型网络请求及外部插件副作用不在数据回退范围内

重要项目的完整存档仍建议定期备份本机数据目录。
