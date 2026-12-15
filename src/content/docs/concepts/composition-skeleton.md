---
title: 设定层与装配骨架
description: 将设定文件的目录组织与提示词装配顺序分离，按锚点与激活条件动态组织模型上下文
group: architecture
order: 40
audience: [contributor, ai]
aiReady: true
status: ready
updatedAt: "2026-12-15"
---

## 存储结构与装配链路

Loom Studio 将“设定如何分类存放”与“上下文按什么顺序发送给模型”拆分为两层独立结构：

- **资源树（Resource Tree）**：关注**内容如何组织**，如 Lore（世界书 / 设定）的目录结构、人物小传、道具词条与角色关联
- **装配骨架（Composition Skeleton）**：关注**上下文如何装配**，由 Preset（预设）有序树定义消息序列、文件夹层级与注入锚点（Anchor / Slot）

~~~text
Resource Tree (内容如何归档)
  ├── 角色卡 / 艾莉丝
  └── Lore（世界书）/ 浮空城
        ↓ 声明目标 Anchor 与激活条件，保留树内次序
Composition Skeleton (提示词如何装配)
  ├── [系统指令块] System Message
  ├── [世界设定锚点] @lore.stable ← 浮空城（按资源采用顺序与文件树 DFS 次序）
  ├── [角色定义锚点] @char.description ← 艾莉丝
  ├── [故事正文与工作历史] @chat.session（Timeline 根 Session 的统一顺序投影）
  └── [辅助会话正文] @chat.narrative（需要时作为文本贡献）
~~~

## 锚点（Anchor）与槽位（Slot）

装配骨架由预设有序树与语义**锚点（Anchor / Slot）**组成，用结构位置替代传统的数字插入深度：

- **预设有序树**：预设中的原生条目（Entry）、文件夹（Folder）与锚点（Anchor）平级排列，物理先后由预设树位置决定
- **注入锚点（Anchor / Slot）**：预设留出的语义插槽（如 `@lore.stable`、`@style.card`），用于精准承接并包裹外部来源贡献
- **树序投影**：Lore 条目只需声明目标锚点；编译时按预设采用顺序与每本 Lore 文件树的 DFS 次序线性收集，单次遍历产出最终消息序列

## 动态激活（Activation）

并非所有已采用的设定都会无条件放入模型上下文，激活引擎会在每轮构建中动态求值：

- **关键词唤醒**：当前剧情上下文或输入命中了词条设定的触发词
- **状态条件匹配**：世界线状态（如好感度、场景位置、章节阶段）满足预设规则
- **按需临时读取**：Agent 在推演过程中可通过 `read_context` 主动检索未激活词条，以单步临时挂载（Fresh Context Mount）参与下一轮推理，不改写作者保存的原放置配置

未激活的设定词条不会进入本轮提示词，从而节省上下文窗口并减少无关背景信息对模型的干扰。
