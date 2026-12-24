# 多路由拆分与「琪琪宝贝归途倒计时」H5 实施记录

**目标：** 将原 3D 圣诞树抽离为独立页面模块 `src/pages/christmas/`，搭建可扩展的零依赖路由底座，新增接入 7 张实拍照片的「琪琪宝贝 T1556 归途专列（2026-12-29 10:48 发车 → 12:06 抵达我的怀抱）倒计时」浪漫 H5 页面 `src/pages/welcome/`，迁入 `whatEat` 美食盲盒至 `src/pages/Eat/`，并以绚丽星空导航首页作为 `/` 入口。

**架构方案：** 基于 `window.location.pathname` + `React.lazy` 懒加载分包与构建期多目录静态入口生成，各页面彻底隔离自身样式、组件与静态资源；通过路由表统一管理路径、页面标题与 `body` 视口类名，使 3D 重交互页面与竖向可滚动 H5 页面互不干扰，同时保持干净无 `#` 的访问地址。

**技术栈：** React 19、TypeScript 7（启用 `verbatimModuleSyntax`、`erasableSyntaxOnly`）、Vite 8（`base: '/'`）、Three.js、`lucide-react`、Web Audio API、原生 CSS3。

**对应设计文档：** [多路由页面拆分与「迎接归来」倒计时 H5 设计文档](../specs/2026-12-24-multi-route-welcome-design.md)

---

## 全局约束

- 严格遵守 `tsconfig.app.json`（禁止 `enum`、禁止未使用变量、类型导入使用 `import type`）与 `.oxlintrc.json`。
- 兼容 GitHub Pages `base: '/'` 静态构建，主访问路径为干净的 `/`、`/christmas`、`/welcome`、`/eat`（通过构建生成独立目录入口，并兼容历史 `#/...` 与大小写容错跳转），所有本地照片通过 ES `import` 引入。
- 3D 圣诞树页面保持功能、视觉与响应式布局零回归，离开路由时完整执行 `dispose()` 并停止音乐。
- 欢迎页锁定北京时间 `2026-12-29T10:48:00+08:00` 发车及 `2026-12-29T12:06:00+08:00` 抵达我的怀抱基准时间，支持 `stage=countdown|today|arrived` 查询参数用于状态预览。

## 重点审查项

- **时区与三阶段边界计算**：不同系统时区设备下倒计时及 `2026-12-29 00:00 ~ 10:48 ~ 12:06`、`>= 12:06` 切换与 `?stage=` 预览参数准确不偏移。
- **人像竖图裁剪与相对路径加载**：7 张照片在手机端拍立得卡片中通过 `objectPosition` 避免切脸，全屏灯箱中完整显示原图，打包后 `/assets/` 资源在各路由目录入口下正常加载。
- **路由切换样式隔离与 WebGL 清理**：在 `/christmas` 与 `/welcome` 往返切换时，滚动锁定（`body.route-christmas`）随路由清除，WebGL 实例与音频不残留报错。
- **移动端 Web Audio 限制与卸载停止**：仅在用户点击开关时初始化 `AudioContext`，组件卸载时立即清理定时器与音频。
- **未知路径与大小写、参数解析**：如 `/welcome?stage=arrived` 与 `/Welcome?stage=arrived` 均可正确命中 `welcome` 路由并保留参数；如 `/unknown` 展示中文兜底提示页并支持一键跳转首页或欢迎页。

---

### 任务 1：迁移 3D 圣诞树至独立路由目录并清理模板残留

**涉及文件：**
- 创建：`src/pages/christmas/index.tsx`
- 创建：`src/pages/christmas/christmas.css`
- 迁移：`src/pages/christmas/components/Modals.tsx`、`scene/ChristmasScene.ts`、`scene/shaders.ts`、`types/christmas.ts`、`utils/musicBox.ts`、`utils/proceduralTextures.ts`
- 清理：移除模板遗留文件与旧平铺目录

**导出接口：**
- `src/pages/christmas/index.tsx` 默认导出 `ChristmasPage`

- [x] **步骤 1：** 全仓确认模板残留零引用后，将圣诞树模块迁入 `src/pages/christmas/`
- [x] **步骤 2：** 将圣诞专属全屏锁屏与控件样式迁入 `src/pages/christmas/christmas.css`，限定在 `body.route-christmas` 下生效
- [x] **步骤 3：** 清理旧平铺目录与 Vite 初始模板残留文件

### 任务 2：建设轻量路径路由器、多页静态入口与全局样式基线

**涉及文件：**
- 修改：`index.html`、`src/index.css`、`src/App.tsx`、`vite.config.ts`
- 创建：`src/router/routes.ts`、`src/router/AppRouter.tsx`、`public/404.html`

**导出接口：**
- `src/router/routes.ts` 导出 `RouteConfig`、`ROUTES`、`APP_NAVIGATE_EVENT`、`normalizePathname`、`parseCurrentLocation`、`resolveRoute`、`navigateTo`
- `src/router/AppRouter.tsx` 导出 `AppRouter`

- [x] **步骤 1：** 收敛 `src/index.css` 为干净的基础 reset，修改 `index.html` 默认中性标题
- [x] **步骤 2：** 编写 `src/router/routes.ts`，通过 `lazy()` 注册 `christmas`（`/`、`/christmas`）与 `welcome`（`/welcome`），并兼容旧 `#/...` 路径重定向
- [x] **步骤 3：** 编写 `src/router/AppRouter.tsx`，监听 `popstate`、`hashchange` 与自定义导航事件，同步 `document.title` 与 `body` 类名 `route-<key>`，提供加载态与 404 兜底卡
- [x] **步骤 4：** 更新 `vite.config.ts`（`base: '/'` 及构建后自动生成 `/christmas/index.html`、`/welcome/index.html`）与 `public/404.html` 大小写纠偏页
- [x] **步骤 5：** 更新 `src/App.tsx` 挂载 `AppRouter`

### 任务 3：导入 7 张照片并构建欢迎页数据与时间引擎

**涉及文件：**
- 创建：`src/pages/welcome/assets/photo-01` ~ `photo-07`
- 创建：`src/pages/welcome/utils/countdown.ts`、`src/pages/welcome/utils/warmSynth.ts`、`src/pages/welcome/data.ts`

**导出接口：**
- `src/pages/welcome/utils/countdown.ts` 导出 `ArrivalStage`、`ArrivalSnapshot`、`readStageOverrideFromUrl`、`getArrivalSnapshot`
- `src/pages/welcome/utils/warmSynth.ts` 导出 `warmSynth`（含 `toggle()`、`stop()`）
- `src/pages/welcome/data.ts` 导出 `PolaroidMemory`、`WELCOME_CONFIG`、`WELCOME_MEMORIES`

- [x] **步骤 1：** 导入 7 张本地实拍照片资源到 `src/pages/welcome/assets/`
- [x] **步骤 2：** 实现 `countdown.ts`，锁定东八区发车时刻 `2026-12-29T10:48:00+08:00`、抵达时刻 `2026-12-29T12:06:00+08:00` 与进度起点 `2026-12-24T00:00:00+08:00`，实现三阶段状态机及 `?stage=` 参数解析
- [x] **步骤 3：** 编写 `data.ts`，按叙事顺序引入 7 张图并配置专属文案及致「琪琪宝贝」的归途信内容
- [x] **步骤 4：** 实现 `warmSynth.ts` 柔和冬日钢琴和弦循环播放器

### 任务 4：开发「琪琪宝贝归途倒计时」浪漫 H5 界面与组件

**涉及文件：**
- 创建：`src/pages/welcome/components/AmbientBackdrop.tsx`、`CountdownHero.tsx`、`PolaroidGallery.tsx`、`LoveLetterCard.tsx`
- 创建：`src/pages/welcome/welcome.css`、`src/pages/welcome/index.tsx`

**导出接口：**
- `src/pages/welcome/index.tsx` 默认导出 `WelcomePage`

- [x] **步骤 1：** 实现 `AmbientBackdrop.tsx`（暖暮星空 Canvas 微光星尘粒子，支持拥抱彩蛋与到达瞬间触发全屏粒子爆发）
- [x] **步骤 2：** 实现 `CountdownHero.tsx`（冬日归途专列车票卡、大号衬线倒计时、动态铁轨小火车进度条、三阶段情绪短语及到达印章）
- [x] **步骤 3：** 实现 `PolaroidGallery.tsx`（`IntersectionObserver` 滚动渐入、微倾角度交替、点击小心心点赞 `localStorage` 持久化与飘心动画、全屏胶片灯箱左右切图及触屏滑动）
- [x] **步骤 4：** 实现 `LoveLetterCard.tsx`（火漆印拆封/收起动效展示接风信 + 底部隔空抱抱彩蛋弹窗；已移除无后台支撑的清单表单）
- [x] **步骤 5：** 编写 `welcome.css` 与 `index.tsx`，完成安全区适配、字体层次、轻音乐开关与组件卸载清理

### 任务 5：静态检查与构建验证

**验证对象：** 全部源码文件及生产构建产物 `dist/`

- [x] **步骤 1：** 运行 `npm run lint`（`oxlint`）与 `npm run build`（`tsc -b && vite build`），确认零报错、零警告且 Three.js 独立分包
- [x] **步骤 2：** 迁移至正式站点仓库 `shangcj1992.github.io` 并完成全中文文档同步

### 任务 6：迁入 `Eat` 模块并打造绚丽导航首页

**涉及文件：**
- 创建：`src/pages/Eat/`（`index.tsx`、`eat.css`、`data.ts`、`assets/bg.jpg`、`assets/logo.png`、`components/FloatingBall.tsx`、`components/MenuModal.tsx`）
- 创建：`src/pages/home/`（`index.tsx`、`home.css`、`components/StarlightCanvas.tsx`）
- 修改：`src/router/routes.ts`、`src/router/AppRouter.tsx`、`vite.config.ts`、`public/404.html`、`src/pages/christmas/index.tsx`、`src/pages/welcome/index.tsx`

- [x] **步骤 1：** 将 `whatEat` 项目素材与功能迁入 `src/pages/Eat/`，补充 `localStorage` 持久化与定时器卸载清理
- [x] **步骤 2：** 开发绚丽星空导航首页 `src/pages/home/`，动态集成 `Christmas`、 `Welcome`、`Eat` 三张主题卡片及实时徽章
- [x] **步骤 3：** 将 `/` 设为导航首页、`/christmas`、`/welcome`、`/eat` 设为三大子路由并全仓验证构建与浏览器实测
