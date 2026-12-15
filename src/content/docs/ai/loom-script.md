---
title: 单文件 LoomScript 与正则规则规格
description: 对齐 Loom Studio 源码的单文件 .loom.js 与声明式 .md 文本规则完整规范、运行环境、权限枚举与最小可运行模板
group: ai
order: 20
audience: [ai, creator]
aiReady: true
status: ready
updatedAt: "2026-12-15"
---

## 1. 适用范围与两种文件形态

Loom Studio 的轻量脚本支持两种单文件格式（文件名须匹配 `^[A-Za-z0-9][A-Za-z0-9._-]{0,127}\.(?:loom\.js|md)$`）：

1. **声明式 `.md` 文本规则**：纯 YAML Frontmatter + 替换正文，零可执行 JavaScript，适合正则清洗、HTML 卡片替换、思考块提取（`promote-reasoning`）或文本标记（`mark`）。
2. **单文件 `.loom.js` 脚本**：以 `// ==LoomScript==` 注释头声明元数据与 `@contribution`，支持从纯声明式到沙箱渲染器（`client-sandbox`）再到受管代码运行环境。

> 安全边界：所有随角色卡导入的脚本默认停用，需由玩家手动授权启用；只选满足需求的最低运行环境。

## 2. 运行环境与权限约束（源码对齐）

| `@runtime` | 定位 | 允许的 `@contribution` | 权限规则 |
| --- | --- | --- | --- |
| `declarative` | 零代码声明（默认） | `text-transform`、`text-extractor` | 禁止 `@capability`、禁止 `@require`、禁止在头部后写任何非注释 JS 代码 |
| `client-sandbox` | 沙箱 iframe 渲染器 | 至少 1 个 `renderer`（且 `inputs` 非空），可搭配 `text-transform` / `text-extractor` | 仅允许 `state.read`、`ui.notify` |
| `client` | 前端受管脚本 | `text-transform`、`text-extractor`、`renderer` | 自动附带 `runtime.client`，按需声明权限 |
| `client-worker` | 前端 Worker 脚本 | `text-transform`、`text-extractor`（禁止 `renderer`） | 自动附带 `runtime.client-worker` |
| `server` | 服务端受管脚本 | `text-transform`、`text-extractor`（禁止 `renderer`） | 自动附带 `runtime.server` |

允许声明的合法 `@capability` 枚举：
`configs.read`、`configs.write`、`state.read`、`state.write`、`state.contribute`、`state.processContent`、`ui.notify`、`macros.provide`、`prompt.process`、`narrative.context.provide`、`narrative.read`、`agent.tasks`、`vfs.provide`、`assets.read`、`assets.publish`、`ai.invoke`、`ai.profiles.read`、`ai.provider.read`、`events.subscribe:state`、`events.subscribe:narrative`、`events.subscribe:agent`、`events.subscribe:diagnostics`、`events.subscribe:platform-data`、`events.subscribe:documents`、`events.subscribe:usage`（以及 `events.subscribe:extension:<id>`）。

## 3. 声明式 `.md` 正则规则规格与最小模板

Frontmatter 关键字段：

- `id`（必填，标识符）、`name`（必填）、`version`（默认 `1.0.0`）
- `regex`（必填，正则字符串或 `{ $config: "<key>", as: "literal" | "raw" }`）、`regex_flags`（默认 `g`，仅允许 `dgimsuvy`）
- `action`：`replace`（默认，正文即替换模板）| `mark`（配 `marker_type`）| `promote-reasoning`（配 `content_group`、`visibility: collapsed|hidden|visible`、`replay: omit|assistant-content`）
- `phases`：`display` | `prompt` | `classify`（注意：`classify` 不能与 `display`/`prompt` 混用；`promote-reasoning` 必须且只能使用 `['classify']`，且不能设置 `prompt_clean_depth`）
- `targets`：`narrative`、`agent-session`；可选 `roles`（`user` / `assistant`）、`min_depth`、`max_depth`、`out_of_depth`（`keep` / `hide`）、`prompt_clean_depth`、`streaming`、`settings`

### 最小范例：把开场或正文里的 `[档案卡]...[/档案卡]` 渲染为干净区块

```markdown
---
id: card.dossier-box
name: 档案卡展示美化
version: 1.0.0
regex: '\\[档案卡\\]([\\s\\S]*?)\\[/档案卡\\]'
regex_flags: g
enabled: true
order: 10
targets:
  - narrative
phases:
  - display
action: replace
---
<div class="loom-dossier-card">
$1
</div>
```

## 4. `.loom.js` 头部字段与沙箱渲染器最小模板

头部必须从第 1 行 `// ==LoomScript==` 开始，以 `// ==/LoomScript==` 结束：

- 单值字段：`@format 1`（必填）、`@id`（必填）、`@name`（必填）、`@version`（必填 SemVer）、`@runtime`（默认 `declarative`）
- 可重复字段：`@tag`、`@setting`（JSON）、`@require`（仅 HTTP/HTTPS URL）、`@capability`、`@contribution`（支持多行注释 JSON）、`@text <name> <<EOF`
- 合法 `surface`（内建 11 个）：`shell.background`、`narrative.entry.inline`、`narrative.timeline.tail`、`memory.panel`、`agent.message.inline`、`agent.session.tail`、`composer.sheet`、`shell.workspace-panel`、`shell.focus-surface`、`statistics.page`、`standalone.page`
- 合法 `scope`：`workspace`、`timeline`、`agent-session`、`node`、`message`
- 沙箱渲染器 `inputs` 格式：`match:<ruleId>` 或 `artifact:<artifactType>`

### 最小范例：`client-sandbox` 沙箱渲染器（提取正文标记并安全渲染）

```javascript
// ==LoomScript==
// @format 1
// @id demo.clue-card
// @name 线索卡片渲染器
// @version 1.0.0
// @runtime client-sandbox
// @capability ui.notify
// @contribution {
//   "kind": "text-extractor",
//   "id": "clue-extractor",
//   "extractor": {
//     "name": "提取线索块",
//     "enabled": true,
//     "orderIndex": 10,
//     "targets": ["narrative"],
//     "matcher": { "kind": "regex", "pattern": "<clue>([\\s\\S]*?)</clue>", "flags": "g", "contentGroup": 1 },
//     "strategy": "latest-valid",
//     "parser": "key-value-lines",
//     "artifactType": "demo.clue"
//   }
// }
// @contribution {
//   "kind": "renderer",
//   "id": "demo.clue-renderer",
//   "name": "线索卡片",
//   "surface": "narrative.entry.inline",
//   "scope": "node",
//   "inputs": ["artifact:demo.clue"],
//   "fallback": "hidden"
// }
// ==/LoomScript==

export default {
  renderers: {
    'demo.clue-renderer': {
      mount(root, context) {
        const artifact = context.inputs.find((item) => item.kind === 'artifact');
        const box = document.createElement('div');
        box.style.padding = '12px';
        box.style.borderRadius = '10px';
        box.style.border = '1px solid var(--loom-color-border)';
        box.textContent = artifact ? JSON.stringify(artifact.value) : '暂无线索';
        root.replaceChildren(box);
      },
      update(context) {
        // 可按最新 context.inputs 增量更新 DOM
      },
      dispose() {
        // 清理事件监听或定时器
      },
    },
  },
};
```

## 5. 常见踩坑红线

- 不要在 `declarative` 脚本的 `// ==/LoomScript==` 下方留任何可执行代码，解析器会直接报错拒绝。
- 不要把 `classify` 阶段和 `display` / `prompt` 混写在同一个 `phases` 数组里。
- 不要在 `client-sandbox` 里尝试直接访问父窗口 `window.parent` DOM；与宿主交互只能走 `context.capabilities.request(...)` 与 `context.notifications.show(...)`。
