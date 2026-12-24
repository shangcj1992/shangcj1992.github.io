# 多路由拆分与「琪琪宝贝归途倒计时」H5 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将原 3D 圣诞树抽离为独立页面模块 `src/pages/christmas/`，搭建可扩展的零依赖 Hash 路由底座，并新增接入 7 张实拍照片的「琪琪宝贝 2026-12-29 12:00 归途列车倒计时」浪漫 H5 页面 `src/pages/welcome/`。

**Architecture:** 基于 `window.location.hash` + `React.lazy` 懒加载分包，各页面彻底隔离自身样式、组件与静态资源；通过路由表统一管理路径、页面标题与 `body` 视口 class，使 3D 重交互页面与竖向可滚动 H5 页面互不干扰。

**Tech Stack:** React 19、TypeScript 7（`verbatimModuleSyntax`、`erasableSyntaxOnly`）、Vite 8（`base: './'`）、`lucide-react`、Web Audio API、原生 CSS3。

**Spec:** [2026-12-24-multi-route-welcome-design.md](file:///e:/Christmas/docs/superpowers/specs/2026-12-24-multi-route-welcome-design.md)

## Global Constraints

- 严格遵守 `tsconfig.app.json`（禁止 `enum`、禁止未使用变量、类型导入使用 `import type`）与 `.oxlintrc.json`。
- 兼容 GitHub Pages `base: './'` 静态构建，所有路由通过 Hash 访问（`#/`、`#/christmas`、`#/welcome`），所有本地照片通过 ES import 引入。
- 3D 圣诞树页面保持 100% 功能、视觉与响应式布局零回归，离开路由时必须完整 `dispose()` 场景并停止音乐。
- 欢迎页锁定北京时间 `2026-12-29T12:00:00+08:00` 基准时间，支持 `stage=countdown|today|arrived` 查询参数用于预览与双线实测。

## Review Focus

- **时区与三阶段边界计算**：不同系统时区设备下倒计时及 `2026-12-29 00:00 ~ 12:00`、`>= 12:00` 切换与 `?stage=` 预览参数必须精确不偏移。
- **人像竖图裁剪与相对路径加载**：7 张照片在手机端卡片中 `object-position` 不切人脸，全屏灯箱中完整显示原图，打包后 `dist/assets/` 在 `base: './'` 下正常加载。
- **路由切换样式污染与 WebGL 清理**：在 `#/christmas` 与 `#/welcome` 往返切换时，滚动锁定（`route-christmas`）必须随路由清除，WebGL 与音频不残留报错。
- **移动端 Web Audio 限制与卸载停止**：仅在用户点击开关时初始化 `AudioContext`，卸载组件时立即清理定时器与音频。
- **未知 Hash 与带参数 Hash 解析**：如 `#/welcome?stage=arrived` 能正确命中 `welcome` 路由并解析参数；如 `#/unknown` 能展示安全兜底页并一键回首页。

---

### Task 1: 迁移 3D 圣诞树至独立路由文件夹并清理模板残留

**Files:**
- Create: `src/pages/christmas/index.tsx`
- Create: `src/pages/christmas/christmas.css`
- Move/Copy: `src/components/Modals.tsx` -> `src/pages/christmas/components/Modals.tsx`
- Move/Copy: `src/scene/ChristmasScene.ts` -> `src/pages/christmas/scene/ChristmasScene.ts`
- Move/Copy: `src/scene/shaders.ts` -> `src/pages/christmas/scene/shaders.ts`
- Move/Copy: `src/types/christmas.ts` -> `src/pages/christmas/types/christmas.ts`
- Move/Copy: `src/utils/musicBox.ts` -> `src/pages/christmas/utils/musicBox.ts`
- Move/Copy: `src/utils/proceduralTextures.ts` -> `src/pages/christmas/utils/proceduralTextures.ts`
- Delete (after full repo reference check): `src/App.css`, `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg`, old flat dirs under `src/`

**Interfaces:**
- Produces: `default export function ChristmasPage(): JSX.Element` in `src/pages/christmas/index.tsx`

- [ ] **Step 1: 全仓反查确认模板残留零引用，迁移圣诞模块到 `src/pages/christmas/`**
- [ ] **Step 2: 把 `src/index.css` 专属圣诞全屏锁屏与控件样式迁入 `src/pages/christmas/christmas.css`，在 `body.route-christmas` 下生效，防止泄漏到其它路由**
- [ ] **Step 3: 删除旧平铺文件与模板残留（`App.css`、`assets/*`）**

### Task 2: 建设轻量 Hash 路由器与全球样式基线

**Files:**
- Modify: `index.html`
- Modify: `src/index.css`
- Create: `src/router/routes.ts`
- Create: `src/router/HashRouter.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Produces: `RouteMeta`、`ROUTES`、`resolveRoute(hash: string)` in `src/router/routes.ts`
- Produces: `HashRouter`、`navigateTo(path: string)` in `src/router/HashRouter.tsx`

- [ ] **Step 1: 收敛 `src/index.css` 为干净的基础 reset，修改 `index.html` 默认中性标题**
- [ ] **Step 2: 编写 `src/router/routes.ts`，通过 `lazy()` 注册 `christmas`（`/`、`/christmas`）与 `welcome`（`/welcome`）**
- [ ] **Step 3: 编写 `src/router/HashRouter.tsx`，监听 `hashchange`，分离 `#path?query`、同步 `document.title` 与 `body.className = 'route-' + key`，提供美观加载态和 404 兜底卡**
- [ ] **Step 4: 更新 `src/App.tsx` 挂载 `HashRouter`**

### Task 3: 导入 7 张照片并构建欢迎页数据与时间引擎

**Files:**
- Create: `src/pages/welcome/assets/photo-01.jpg` ~ `photo-07.jpg`
- Create: `src/pages/welcome/utils/countdown.ts`
- Create: `src/pages/welcome/utils/warmSynth.ts`
- Create: `src/pages/welcome/data.ts`

**Interfaces:**
- Produces: `getArrivalSnapshot(nowMs: number, stageOverride?: StageOverride): ArrivalSnapshot` in `src/pages/welcome/utils/countdown.ts`
- Produces: `warmSynth`（`toggle()`, `stop()`）in `src/pages/welcome/utils/warmSynth.ts`
- Produces: `WELCOME_CONFIG`、`MEMORIES`（7 张含 `id`, `src`, `tag`, `title`, `caption`, `tiltDeg`, `objectPosition`）、`PROMISES` in `src/pages/welcome/data.ts`

- [ ] **Step 1: 复制 `c:\Users\shang\Desktop\刘梦琪` 的 7 张照片到 `src/pages/welcome/assets/photo-01..07`（保留原扩展名 `.jpg`/`.jpeg`）**
- [ ] **Step 2: 实现 `countdown.ts`，锁定东八区 `2026-12-29T12:00:00+08:00` 与起点 `2026-12-24T00:00:00+08:00`，处理倒数/当天上午/已抵达三段及 `?stage=` 参数解析**
- [ ] **Step 3: 编写 `data.ts`，按叙事顺序引入 7 张图并配上贴合画面的专属文案，以及致「琪琪宝贝」的归途信与接风清单**
- [ ] **Step 4: 实现 `warmSynth.ts` 柔和冬日钢琴和弦循环播放器**

### Task 4: 开发「琪琪宝贝归途倒计时」浪漫 H5 界面与组件

**Files:**
- Create: `src/pages/welcome/components/AmbientBackdrop.tsx`
- Create: `src/pages/welcome/components/CountdownHero.tsx`
- Create: `src/pages/welcome/components/PolaroidGallery.tsx`
- Create: `src/pages/welcome/components/LoveLetterCard.tsx`
- Create: `src/pages/welcome/welcome.css`
- Create: `src/pages/welcome/index.tsx`

**Interfaces:**
- Consumes: `getArrivalSnapshot`, `WELCOME_CONFIG`, `WELCOME_MEMORIES`, `warmSynth`
- Produces: `default export function WelcomePage(): JSX.Element`

- [ ] **Step 1: 实现 `AmbientBackdrop.tsx`（暖暮星空 Canvas 微光星尘粒子，支持降级省电与拥抱彩蛋触发全屏飘心粒子爆发）**
- [ ] **Step 2: 实现 `CountdownHero.tsx`（致琪琪宝贝冬日归途车票头、大号衬线倒计时、动态铁轨小火车进度条、三阶段情绪短语及归零欢迎印章）**
- [ ] **Step 3: 实现 `PolaroidGallery.tsx`（IntersectionObserver 滚动渐入拍立得相片流、微倾角度交替、点击小心心点赞持久化与飘心动画、全屏胶片灯箱含左右切图与触屏滑动）**
- [x] **Step 4: 实现 `LoveLetterCard.tsx`（可点开信封/火漆印动效展示致琪琪宝贝的接风信 + 底部“给个抱抱 / 列车靠近中”彩蛋交互；已按用户意见移除无后台支撑的勾选表单）**
- [ ] **Step 5: 编写 `welcome.css` 与 `index.tsx`，完成安全区、字体层次、响应式窄屏体验、音效开关和组件卸载清理**

### Task 5: 静态检查、构建与真实浏览器双线全量验收

**Files:**
- Verify: 全部改动文件及构建产物 `dist/`

- [ ] **Step 1: 运行 `npm run lint` 与 `npm run build` 确认零 TS/Lint 错误且分包正确（Three.js 独立成 chunk 不被 welcome 入口强依赖）**
- [ ] **Step 2: 启动 `npm run preview` 或本地 dev server，使用真实浏览器/子代理按移动端（390x844）与桌面端验收以下全部场景并检查控制台零报错：**
  1. `#/` 与 `#/christmas`：3D 圣诞树正常渲染、展开/聚拢、回忆弹窗、横竖屏布局无回归；
  2. `#/welcome`：倒计时动态跳动、列车铁轨进度条正常、7 张实拍照片全部高清加载不破图、点击照片灯箱切图与点赞、信封拆开与清单勾选持久化、抱抱彩蛋触发；
  3. `#/welcome?stage=today` 与 `#/welcome?stage=arrived`：29 号上午高光态与 12 点抵达欢迎回家态渲染正常；
  4. 路由切换（`#/welcome` <-> `#/christmas`）与未知路由 `#/404-test`：样式隔离不串扰、页面可正常滚动/锁屏、兜底页可正常返回首页。
