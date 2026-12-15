---
title: 预设与世界书数据结构及语义锚点速查
description: 对齐 Loom Studio 源码的 loom.promptResource v2 预设/世界书 JSON 格式与全部内建语义锚点顺序表
group: ai
order: 40
audience: [ai, creator]
aiReady: true
status: ready
updatedAt: "2026-12-15"
---

## 1. 适用范围

当你需要帮用户直接生成、转换或审查 Loom Studio 的预设（`preset`）与世界书（`lore`）资源文件时，严格遵守本页的 `loom.promptResource` v2 结构与语义锚点命名。

## 2. 官方内建语义锚点顺序表（对齐默认预设）

以下锚点按默认预设的编译顺序排列，世界书或扩展注入内容时应选用语义匹配的锚点，不要发明不存在的锚点名：

| 顺序 | 锚点 ID | 用途说明 |
| --- | --- | --- |
| 1 | `@chat.system` / `@preset.system` | 顶部基础系统指令与预设补充 |
| 2 | `@chat.tools` / `@runtime.skills` | 文本工具定义与能力入口说明 |
| 3 | `@user.context` | 故事中的用户/玩家设定 |
| 4 | `@lore.stable` | **常驻设定（蓝灯）**主锚点，默认包裹在常驻资料区 |
| 5 | `@memory.narrative` | 剧情总结记忆 |
| 6 | `@narrative.before` / `@chat.narrative` / `@narrative.after` | 外部故事正文（长文本）及前后补充 |
| 7 | `@memory.workspace` / `@memory.session` | 共同工作记忆与 Session 记忆 |
| 8 | `@chat.session` | 原生会话历史消息序列（不可破坏或压扁） |
| 9 | `@lore.lower` | **条件触发设定（绿灯）**等动态就近设定 |
| 10 | `@runtime.state` / `@memory.recalled` / `@chat.session.post` / `@tools.dynamic` | 动态状态视图、本次记忆召回、交互前补充与动态能力 |
| 11 | `@chat.input` | 用户最新输入（`roleHint: "user"`） |
| 12 | `@prompt.tail` / `@fresh.tail` | 尾部临门提醒与新增上下文（如按需挂载的检索结果） |
| 13 | `@runtime.workspace` / `@runtime.notices` | 实时工作区视图与系统运行提醒 |

> 补充：角色补充设定在角色卡语境下也可挂载到 `@char.description` 或 `@style.card`；落在「未指定锚点」的条目不会被作为锚点贡献注入。

## 3. 世界书资源最小结构（`loom.promptResource` v2）

```json
{
  "format": "loom.promptResource",
  "schemaVersion": 2,
  "resourceKind": "lore",
  "rootNode": {
    "id": "demo.worldbook",
    "label": "示例世界书",
    "category": "lore",
    "kind": "module",
    "children": [
      {
        "id": "demo.worldbook.core-rule",
        "label": "世界观铁律（蓝灯常驻）",
        "category": "lore",
        "kind": "entry",
        "enabled": true,
        "capabilities": {
          "activation": { "kind": "always" },
          "targetAnchorId": "@lore.stable",
          "roleHint": "system"
        },
        "body": "只放每轮必须遵守的核心世界规则与不可违背的底线。"
      }
    ]
  }
}
```

## 4. 预设资源最小骨架（`loom.promptResource` v2）

预设同样使用 `loom.promptResource` v2（`resourceKind: "preset"`），通过 `kind: "message"` 组织系统块、用 `kind: "virtual"` 开放语义锚点插槽，并可用 `macros` 定义复用片段（在 `body` 中通过 `{{macro.key}}` 引用）：

```json
{
  "format": "loom.promptResource",
  "schemaVersion": 2,
  "resourceKind": "preset",
  "macros": {
    "writing.style": "清晰自然，人物言行符合已有设定。"
  },
  "rootNode": {
    "id": "demo.preset",
    "kind": "module",
    "category": "preset",
    "label": "精简 Agent 化预设",
    "children": [
      {
        "id": "demo.prefix",
        "kind": "message",
        "label": "系统基调",
        "capabilities": { "roleHint": "system" },
        "children": [
          {
            "id": "demo.writing",
            "kind": "entry",
            "label": "文风与主动检索指引",
            "body": "文风：{{writing.style}}\n遇到上下文未展开的专有名词或档案线索时，先调用 read_context 检索白灯世界书再落笔。"
          },
          { "id": "demo.slot.stable", "kind": "virtual", "label": "常驻设定", "capabilities": { "targetAnchorId": "@lore.stable" } }
        ]
      },
      { "id": "demo.slot.session", "kind": "virtual", "label": "会话历史", "capabilities": { "targetAnchorId": "@chat.session" } },
      {
        "id": "demo.dynamic",
        "kind": "message",
        "label": "动态设定与状态",
        "capabilities": { "roleHint": "system" },
        "children": [
          { "id": "demo.slot.lower", "kind": "virtual", "label": "条件设定", "capabilities": { "targetAnchorId": "@lore.lower" } },
          { "id": "demo.slot.state", "kind": "virtual", "label": "状态视图", "capabilities": { "targetAnchorId": "@runtime.state" } }
        ]
      },
      {
        "id": "demo.input",
        "kind": "message",
        "label": "当前输入",
        "capabilities": { "roleHint": "user" },
        "children": [
          { "id": "demo.slot.input", "kind": "virtual", "label": "用户最新输入", "capabilities": { "targetAnchorId": "@chat.input" } }
        ]
      },
      {
        "id": "demo.tail",
        "kind": "message",
        "label": "尾部补充",
        "capabilities": { "roleHint": "system" },
        "children": [
          { "id": "demo.slot.tail", "kind": "virtual", "label": "尾部注入", "capabilities": { "targetAnchorId": "@prompt.tail" } },
          { "id": "demo.slot.fresh", "kind": "virtual", "label": "新增上下文", "capabilities": { "targetAnchorId": "@fresh.tail" } }
        ]
      }
    ]
  }
}
```
