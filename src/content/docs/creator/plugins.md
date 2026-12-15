---
title: 写插件与脚本指南
description: 给插件与工具创作者的实操入口：分清脚本、资源包与完整双端扩展的边界，看懂真实 manifest 结构并指挥 Coding AI 开发
group: creator
order: 40
audience: [creator, ai]
aiReady: true
status: ready
updatedAt: "2026-12-15"
---

## 先选对形态：别一上来就写最重的插件

在 Loom Studio 里，扩展能力按轻重分为三种形态。先选最轻但够用的那一种，开发和维护成本能差出一个数量级：

| 形态 | 适合做什么 | 怎么分发 | 权限与安全边界 |
| --- | --- | --- | --- |
| 单文件 `.loom.js` 脚本 | 随角色卡附带的正则清洗、文本提取、轻量交互小规则 | 随角色卡一起保存和导出 | 导入后默认停用，必须由玩家手动授权启用 |
| 纯资源扩展包 | 打包分享一套完整的预设、世界书、主题、样式增强、背景或角色库 | Git 仓库或 ZIP 包安装，支持在线检查更新 | 不含可执行代码，导入资源即可使用 |
| 完整双端扩展包 | 读写结构化故事状态、注册给 AI 调用的工具、挂载自定义界面面板或天气/地图渲染器 | Git 仓库或 ZIP 包安装，支持版本锁定与回退 | 必须在 `manifest.json` 声明模块与权限，启用前向用户展示清单 |

## 一份真实扩展包的最小结构

Loom Studio 使用声明式的 `manifest.json`（`manifestVersion: 2`）来描述扩展包。一个典型双端扩展（如官方 `The World`）把前后端职责拆得很清楚：

- **前端模块（`runtime: "client"`）**：负责注册快捷命令、工作台按钮、背景或浮层渲染器（`contributes.commands`、`contributes.actions`、`contributes.renderers`），界面渲染可选 `shadow` 或 `direct` 适配方式。
- **服务端模块（`runtime: "server"`）**：负责读写结构化故事状态、暴露给前端调用的接口以及给 AI 调用的工具处理器（`contributes.rpc`、`contributes.agentToolHandlers`），并在 `capabilities` 里逐项声明所需权限（如 `state.read`、`state.write`、`state.contribute`、`prompt.process`）。
- **包级静态资源（顶层 `contributes`）**：可直接随包附带世界书（`promptResources`）、设置项声明（`settings`）和工具定义（`agentTools`）。

### 最小 `manifest.json` 骨架参考

~~~json
{
  "manifestVersion": 2,
  "id": "author.my-extension",
  "participation": "timeline",
  "version": "0.1.0",
  "displayName": "我的扩展",
  "description": "一句话说明这个扩展为故事增加了什么能力。",
  "engines": {
    "studio": "^0.1.0"
  },
  "modules": [
    {
      "id": "server",
      "runtime": "server",
      "entry": "./dist/server.js",
      "capabilities": {
        "state.read": true,
        "state.write": true
      },
      "contributes": {
        "agentToolHandlers": [
          { "toolId": "author.my-extension/update-note" }
        ]
      }
    },
    {
      "id": "client",
      "runtime": "client",
      "entry": "./dist/client.js",
      "contributes": {
        "renderers": [
          {
            "id": "author.my-extension.panel",
            "name": "扩展面板",
            "surface": "shell.focus-surface",
            "instanceScope": "workspace",
            "adapter": "shadow",
            "fallback": "hidden"
          }
        ]
      }
    }
  ],
  "contributes": {
    "settings": [
      {
        "id": "enabled-effects",
        "type": "boolean",
        "label": "启用增强效果",
        "default": true
      }
    ]
  }
}
~~~

## 写插件最容易踩的四个边界

1. **权限必须最小声明**：未在 `capabilities` 声明的能力会被宿主拦截；不要为了图省事全开权限，否则用户在启用确认弹窗里会直接劝退。
2. **资源更新与代码更新分离**：扩展更新代码时，如果同时改动了包内提示词或世界书资源，应用会提示用户核对差异，避免悄悄覆盖玩家自己改过的设定。
3. **角色作用域不等于安全沙箱**：启用可执行扩展前都会明确提醒用户「只启用信任的代码」；如果只需要纯视觉美化，优先用 CSS 样式增强而不是额外申请 JavaScript 授权。
4. **生命周期自动清理与自清理**：模块停用或重载时，宿主会自动注销你通过宿主接口注册的命令、渲染器和工具；但模块自己创建的定时器、外部网络连接或临时文件必须自己在停用钩子里清理干净。

## 怎么让 Coding AI 帮你从零写插件

点本页右上角的「复制 Markdown」或把 `/docs/creator/plugins.md` 与 [插件与扩展体系](/docs/concepts/extension-system.md) 一起喂给 Cursor、Claude Code 或 Codex，再用上方「扩展选型器」里对应形态的一键提示词开局，就能避免 AI 瞎编 SillyTavern 旧版 API。
