---
title: ST → Loom 避坑与反模式对照表
description: 专用于纠偏 AI 的 SillyTavern 旧肌肉记忆：逐条对照错误旧写法与 Loom Studio 正确方案
group: ai
order: 10
audience: [ai, creator]
aiReady: true
status: ready
updatedAt: "2026-12-15"
---

## 1. 适用范围

在帮用户写角色卡、世界书、预设、正则/渲染脚本或扩展包之前，先核对本表，拦截所有 SillyTavern 历史惯性写法。

## 2. 核心理念与架构反模式

| 场景 | ❌ SillyTavern 旧写法（禁止套用） | ✅ Loom Studio 正确写法 |
| --- | --- | --- |
| 长篇背景与档案 | 全塞进常驻（蓝灯），或硬凑几十个日常关键词（绿灯） | 设为 **白灯（仅 AI 检索）**，写清目录式标题，并在蓝灯或开场里埋线索钩子，由 Agent 主动调用 `read_context` 按需挂载 |
| 设定注入位置 | 堆砌全局数字深度（Depth 0 / 1 / 4）互相插队 | 使用预设开放的语义锚点（`@lore.stable`、`@lore.lower`、`@chat.narrative`、`@prompt.tail` 等） |
| 角色卡字段分工 | 把外貌表、长背景全塞进首楼开场白，或把角色简介当 AI 设定栏 | **角色简介**写给玩家看；绝大部分设定进**绑定世界书**；**剧情首楼**只留画面与钩子（也可把默认开场做成纯介绍页，备选开场放剧情） |
| 数值与状态栏 | 在预设里写几百字规则逼模型在正文末尾输出文本状态栏/JSON 块 | 使用扩展挂载的原生工具（`agentTools` + `state.read` / `state.write`）维护结构化 State，预设只管工具调用时机与叙事融入 |
| 预设调优 | 凭感觉大段重写预设，或靠二分法盲删条目 | 打开 **Trace 视图**核对本轮真实装配顺序、激活原因与工具调用记录，只做最小增量改动 |
| 界面增强与卡片渲染 | 注入全局 jQuery / `document.querySelector` 改写宿主 DOM | 轻量美化用声明式 `.md` 正则规则或 `client-sandbox` `.loom.js` 渲染器；完整面板用扩展包 `renderers`（优先 `adapter: "shadow"`） |
| 脚本安全与权限 | 默认自动执行任意远程脚本、静默请求外部接口 | 随卡脚本导入后默认停用，需用户显式授权；严格按最小权限声明 `capabilities`，不在声明式规则里夹带 JS |
| 历史对话拼装 | 把多轮对话压扁成一大段纯文本字符串再发模型 | 保留 `@chat.session` 原生消息序列（完整区分 `user` / `assistant` / 工具调用与结果） |

## 3. 代码与 API 幻觉红线

生成 Loom Studio 脚本或扩展代码时，严禁出现以下不存在的旧接口：

- 严禁调用 `SillyTavern.getContext()`、`eventSource.on(...)`、`registerSlashCommand(...)`、`extension_settings`、`toastr`、`$(...)` 等酒馆全局对象。
- 严禁在服务端扩展里假设可直接读写未声明的宿主机任意路径；持久化文件必须使用 `ctx.storage.configs`、`ctx.storage.records`、`ctx.state` 或 `ctx.storage.files.directory()`。
- 严禁在 `client-sandbox` 脚本里声明除 `state.read` 和 `ui.notify` 之外的权限。
- 严禁在未查阅 `/docs/ai/loom-script.md` 或 `/docs/ai/extension-package.md` 的情况下编造 `manifest.json` 字段名或渲染挂点（`surface`）名称。
