# 产品演示设备外壳

状态：已落地并演进为响应式自动外壳（挂载于 `CharacterJourney.tsx`）。

> **现状说明**：早期 `ProductPreview` 与顶部手动手机 / 电脑切换 Tab 已移除；现行 `src/components/DeviceShowcase.tsx` 通过 `matchMedia('(max-width: 680px)')` 按视口宽度自动切换 iPhone 14 Pro / MacBook Pro 外壳，并嵌入 `src/components/card-showcase/CharacterJourney.tsx` 末段粘性舞台承载 `StoryDemo`。下文保留初始方案与阶段记录。

目标：使用 Devices.css 的 MacBook Pro 与 iPhone 14 Pro 外壳承载真实 StoryDemo。
默认手机，顶部 Tab 可切换电脑，每次仅显示一台设备；设备仅是网页演示，不代表原生客户端发布状态。

范围：ProductPreview、DeviceShowcase、设备展示样式、package.json 与锁文件。
保留故事交互、组件草稿入口及现有页面滚动，不重写设备外壳，不新增设备截图或业务 API。

实施：
1. 安装 devices.css 0.2.0，使用库的标准结构；隔离通配 display 重置对内部应用的影响。
2. 外壳等比缩放，屏幕内独立滚动；手机留出摄像头与底部手势区。
3. 仅挂载一个 StoryDemo，切换设备只改外壳类名，不重置输入和故事进度；Tab 支持键盘导航。
4. 内部 UI 使用独立逻辑视口：电脑 1280px、手机 390px；根据屏幕内容区整体等比缩放，扣除摄像头/手势区的安全间距，不逐项修改字号来模拟缩放。

验证：定向尺寸与 ID 配置核对；Astro check；因新增依赖运行生产构建。
浏览器真实点击、滚动与主观视觉验收单独记录，不以构建通过替代。

2026-09-22 结果：
- 已采用 Devices.css 0.2.0 的现成外壳，无新增外壳绘制实现。
- 按用户后续反馈，从双设备并排调整为默认手机的单实例 Tab 切换。
- 修正直接将 UI 排入 600px 设备屏幕导致的桌面内容过大问题，增加独立逻辑视口。
- 最小模拟检查通过：默认手机、单实例结构、设备切换、键盘焦点、缩放计算和观察器清理。
  电脑内容区 596×357 等比映射到 1280×约767；手机内容区映射到 390×748。
- Astro check：0 errors、0 warnings、24 hints；build：13 页成功，仍有大于 500kB 的 chunk 提示。
  本机 Node 26.8.2 与项目要求 Node 22 不符，本次检查未验证目标 Node 环境。
- 本地 localhost:4321 返回正常页面；未完成真实浏览器 DOM 尺寸/点击验证，
  模拟检查不证明切换后的输入保持、滚动手感及设备屏幕观感已验收。
