---
title: 插件与扩展体系
description: Package、Module 与 Instance 的三层生命周期、权限声明机制与单文件 Loom Script
group: architecture
order: 50
audience: [contributor, ai]
aiReady: true
status: ready
updatedAt: "2026-12-15"
---

## 三层生命周期与便携脚本

Loom Studio 将完整扩展拆解为三层生命周期，同时提供轻便的单文件 **Loom Script（`.loom.js`）** 承载角色随附规则与界面展示：

~~~text
Extension Package
  安装分发、版本管理与持久数据归属
  ↓
Extension Module
  运行环境、代码入口、启用状态与能力授权
  ↓
Extension Instance
  一次激活及 Host 管理的注册资源生命周期
~~~

- **Package（扩展包）**：分发与分享的最小单元，一个包可以纯粹包含角色卡设定、世界书与提示词模板，也可以同时携带服务端或前端可执行模块
- **Module（功能模块）**：运行时的边界划分，后端模块提供数据工具与扩展能力，前端模块负责界面挂载与交互组件
- **Instance（运行实例）**：一次模块激活及通过 Host 注册的受管资源；模块停用或重载时，Host 会自动注销并清理这些受管注册（扩展自行创建的定时器、网络连接或文件操作需由模块自身负责清理）。

## 服务端与前端隔离

服务端与客户端采用不同的运行环境与隔离机制：

- **Server Host**：在本地服务进程内加载并管理 Server Module，模块以可信同进程代码的形式运行并调用受管能力。
- **Client Host**：在客户端管理界面模块、自定义渲染器（Renderer）与命令贡献；其中隔离渲染器运行在沙箱 iframe 中，普通客户端模块则运行在主界面环境内。

## 声明式 Manifest

`manifest.json` 用于声明扩展包的元信息、模块入口、运行环境、界面贡献与所需能力。Host 在扩展通过 Host API 注册资源或调用受管能力时校验其声明与授权状态。

安装或更新扩展时，安装预览会核对依赖的 ID、版本、来源与依赖关系，并在拉取缺失依赖前请求确认。应用内的“下载与更新”支持检查 GitHub 或远程文件来源的版本更新，在更新角色包、预设或内置 Lore 时提供内容差异对比（Diff）或另存为独立副本。包声明、资源导入、能力授权、模块启用与单轮构建中的实际采用彼此独立，按步骤生效。

对于无需完整工程目录的轻量场景，创作者也可以使用单文件 `.loom.js` 脚本声明文本规则、提取器或受管运行入口（支持 `client-sandbox`、`client-worker`、`client`、`server` 等运行环境）。脚本源码随角色卡保存，但挂载（Mount）授权相互独立：导入角色卡后脚本默认处于禁用状态，确认授权后才会启用。
