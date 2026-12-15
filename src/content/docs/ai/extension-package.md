---
title: 扩展包与 Renderer 开发规格
description: 对齐 Loom Studio extension-sdk 与 manifestVersion 2 的完整扩展包 Schema、权限枚举、Renderer Surface 与最小可运行双端模板
group: ai
order: 30
audience: [ai, contributor]
aiReady: true
status: ready
updatedAt: "2026-12-15"
---

## 1. 适用范围

用于开发多文件 Loom Studio 扩展包（含纯资源包、前端 UI 扩展、服务端状态/工具扩展或双端完整扩展）。轻量单文件脚本请改看 `/docs/ai/loom-script.md`。

## 2. `manifest.json`（`manifestVersion: 2`）完整结构

顶层字段：

- **必填**：`manifestVersion`（固定 `2`）、`id`、`version`（SemVer）、`displayName`、`engines: { studio: "^0.1.0" }`
- **可选元信息**：`participation`（需要按故事时间线隔离生命周期时设为 `"timeline"`）、`description`、`icon`、`author`、`homepage`、`repository`、`tags`、`distribution`（`{ kind: "git", url, ref? }` 或 `{ kind: "zip", url }`）、`update: { manifestUrl }`、`dependencies`
- **运行模块 `modules[]`**（纯资源包可省略）：
  - `id`、`runtime`（`"server" | "client" | "client-worker"`）、`entry`（相对入口文件路径）
  - `capabilities`：按最小权限声明布尔值或订阅数组
  - `contributes`（模块运行时贡献）：`rpc`、`documentTypes`、`events`、`renderers`、`commands`、`actions`、`composerTransforms`、`aiProviders`、`agentToolHandlers`
- **静态资源贡献 `contributes`**（顶层，零代码也可使用）：
  - `characters`、`backgrounds`、`themes`、`styles`、`loomScripts`、`transformRules`、`textExtractors`、`promptResources`（`resourceKind`: `"preset" | "lore" | "logic" | "runtime" | "history" | "prompt"`）、`agentTools`、`settings`、`connections`

## 3. 合法枚举速查（源码对齐）

### 模块 `capabilities`

- **状态与数据**：`state.read`、`state.write`、`state.contribute`、`state.processContent`、`vfs.provide`、`resources.provide`
- **叙事与提示词**：`narrative.read`、`narrative.write`、`narrative.context.provide`、`prompt.process`、`macros.provide`、`composer.submitTransform`
- **AI 与外部能力**：`ai.invoke`、`ai.profiles.read`、`ai.provider.read`、`ai.provider.invoke`、`agent.tasks`、`connections.use`、`network.fetch`
- **媒体、事件与通知**：`assets.read`、`assets.publish`、`ui.notify`、`events.subscribe`（数组元素取自 `documents`、`narrative`、`agent`、`diagnostics`、`platform-data`、`state`、`usage` 或 `extension:<pkgId>`）

### 客户端挂点与适配模式

- **Renderer `surface`**：`shell.background`、`narrative.entry.inline`、`narrative.timeline.tail`、`memory.panel`、`agent.message.inline`、`agent.session.tail`、`composer.sheet`、`shell.workspace-panel`、`shell.focus-surface`、`statistics.page`、`standalone.page`（或自定义 `ext:<pkg>/<slot>`）
- **Renderer `instanceScope`**：`workspace`、`timeline`、`agent-session`、`node`、`message`
- **Renderer `adapter`**：`shadow`（推荐，样式隔离）| `sandbox-iframe` | `direct`
- **Action `surface`**：`composer.quick-actions`、`extension.workbench.actions`、`stage.header.actions`、`narrative.message.actions`
- **主题样式令牌**：宿主通过 `context.host.themeSnapshot` 和公开 CSS 变量（如 `--loom-color-surface`、`--loom-color-text`、`--loom-color-border`、`--loom-color-accent`）传递主题，扩展 UI 应直接复用这些令牌。

## 4. 最小可运行双端扩展包模板（MWE）

目录结构：

```text
my-ext/
├── manifest.json
├── resources/
│   └── agent-tools/
│       └── read-notes.json
└── src/
    ├── server.js
    └── client.js
```

### `manifest.json`

```json
{
  "manifestVersion": 2,
  "id": "demo.story-notes",
  "participation": "timeline",
  "version": "0.1.0",
  "displayName": "故事手账示例",
  "description": "演示服务端 State + Agent 工具 + 客户端 Shadow 面板的最小双端扩展。",
  "engines": { "studio": "^0.1.0" },
  "modules": [
    {
      "id": "server",
      "runtime": "server",
      "entry": "./src/server.js",
      "capabilities": {
        "state.read": true,
        "state.write": true
      },
      "contributes": {
        "rpc": [{ "name": "demo.story-notes.get" }],
        "agentToolHandlers": [{ "toolId": "demo.story-notes/read-notes" }]
      }
    },
    {
      "id": "client",
      "runtime": "client",
      "entry": "./src/client.js",
      "contributes": {
        "commands": [
          { "id": "demo.story-notes.open", "title": "打开故事手账", "icon": "sparkles" }
        ],
        "actions": [
          { "commandId": "demo.story-notes.open", "surface": "stage.header.actions", "suggestedOrder": 20 }
        ],
        "renderers": [
          {
            "id": "demo.story-notes.panel",
            "name": "故事手账面板",
            "surface": "shell.focus-surface",
            "instanceScope": "workspace",
            "adapter": "shadow",
            "fallback": "hidden",
            "presentation": "overlay"
          }
        ]
      }
    }
  ],
  "contributes": {
    "agentTools": [
      { "id": "demo.story-notes/read-notes", "source": "./resources/agent-tools/read-notes.json" }
    ]
  }
}
```

### `src/server.js`

```javascript
export function activate(ctx) {
  const rpcHandle = ctx.rpc.register('demo.story-notes.get', async (_params) => {
    const snapshot = await ctx.state.read({ scope: 'global' });
    return { revisionId: snapshot.revisionId, value: snapshot.value };
  });

  const toolHandle = ctx.agentTools.register('demo.story-notes/read-notes', async (_input, context) => {
    const target = context.narrativeTarget ?? { scope: 'global' };
    const snapshot = await ctx.state.read(target);
    return { revisionId: snapshot.revisionId, notes: snapshot.value.notes ?? [] };
  });

  ctx.lifecycle.onDispose(async () => {
    await rpcHandle.dispose();
    await toolHandle.dispose();
  });
}
```

### `src/client.js`

```javascript
export function activate(context) {
  const rendererDef = {
    id: 'demo.story-notes.panel',
    name: '故事手账面板',
    surface: 'shell.focus-surface',
    instanceScope: 'workspace',
    adapter: 'shadow',
    fallback: 'hidden',
    presentation: 'overlay',
  };

  const rHandle = context.renderers.register(rendererDef, {
    async mount(root) {
      const data = await context.rpc.call('demo.story-notes.get');
      const card = document.createElement('div');
      card.style.padding = '16px';
      card.textContent = JSON.stringify(data);
      root.replaceChildren(card);
    },
  });

  const cHandle = context.commands.register('demo.story-notes.open', () => {
    context.renderers.open('demo.story-notes.panel');
  });

  return {
    async dispose() {
      await cHandle.dispose();
      await rHandle.dispose();
    },
  };
}
```

## 5. 扩展开发红线

- **严禁越权**：所有 `ctx.rpc.register`、`ctx.agentTools.register`、`context.renderers.register` 与 `context.commands.register` 的 ID 必须在 `manifest.json` 的 `contributes` 中提前声明。
- **并发写入用 `expectedRevisionId`**：调用 `ctx.state.write` 时必须先读取当前快照并传入 `expectedRevisionId`，冲突时重新读取，不强制覆盖。
- **释放副作用**：在 `ctx.lifecycle.onDispose` 或客户端返回的 `dispose()` 中清理所有注册句柄、事件订阅与定时器。
