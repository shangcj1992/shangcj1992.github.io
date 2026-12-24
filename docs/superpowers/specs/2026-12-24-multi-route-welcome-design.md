# 多路由页面拆分与「迎接归来」倒计时 H5 设计文档

## 1. 背景与目标

原项目为单页 Vite + React 19 + TypeScript 应用，源码直接平铺在 `src/` 下用于渲染 3D 圣诞树。为便于后续持续扩展多个独立 H5 页面且互不污染样式与首屏体积，本次改造达成以下两个目标：

1. **多页面路由重构**：将原有 3D 圣诞树完整迁移至独立模块目录 `src/pages/christmas/`，搭建按页面隔离的 `src/pages/` 路由架构。
2. **新增迎接归来倒计时 H5 页面**：以 **2026-12-29 12:06（北京时间 UTC+8，T1556 次列车 10:48 发车、12:06 抵达我的怀抱）** 为基准时间，面向移动端微信打开场景，打造兼具仪式感与叙事感的多图回忆迎接页面（路由 `/welcome`）。
3. **导航首页与 `Eat` 模块接入**：以 `/` 作为绚丽星空导航首页，统一接入 `/christmas`、`/welcome` 与从 `whatEat` 迁移重构的美食盲盒页 `/eat`（目录 `src/pages/Eat/`）。

---

## 2. 约束与非目标

### 硬性约束
- **GitHub Pages 静态托管与干净路径**：构建通过 `.github/workflows/deploy.yml` 发布 `./dist`，`vite.config.ts` 配置 `base: '/'` 并在打包结束时为各路由生成独立目录入口（`dist/christmas/index.html`、`dist/welcome/index.html`、`dist/eat/index.html`），配合 `public/404.html` 实现大小写容错与异常路径中文兜底，保证直接刷新 `/christmas`、`/welcome`、`/eat` 返回 HTTP 200 且微信分享卡片直接读取到独立标题。
- **严格类型与校验规范**：必须通过 `tsc -b`（`tsconfig.app.json` 启用了 `verbatimModuleSyntax`、`erasableSyntaxOnly`、`noUnusedLocals`、`noUnusedParameters`）、`npm run lint`（`oxlint`）与 `npm run build`。
- **老页面零回归**：3D 圣诞树迁移后，既有交互、音效、多语言切换与横竖屏适配保持完整一致。

### 非目标
- 不引入服务端与数据库（页面互动状态如相片点赞仅通过 `localStorage` 在本地持久化）。
- 暂不开发后台编辑器，文案与照片集中维护在页面内的结构化配置文件 `src/pages/welcome/data.ts`。
- 不在 3D 圣诞树页面强行插入跳转入口，保持原有沉浸观感纯净。

---

## 3. 多路由目录架构设计

### 3.1 技术选型
- **零依赖轻量 History 路由器**：不引入 `react-router-dom`，自建基于 `window.location.pathname`、`history.pushState`、`popstate` 监听与 `React.lazy` / `Suspense` 的轻量路由器，并向后兼容老 `#/...` 链接自动洗去 `#`。
- **按页面懒加载分包**：`three` 及 3D 场景逻辑仅在访问圣诞夜路由时加载；打开 `/welcome` 等轻量化 H5 页面时首屏零 Three.js 体积。
- **样式作用域彻底隔离**：
  - `src/index.css` 仅保留 `box-sizing`、字体基线与基础 reset，移除全局写死的 `overflow: hidden` 等限制。
  - 原圣诞树样式迁入 `src/pages/christmas/christmas.css`，在 `body.route-christmas` 作用域下锁定视口并隐藏滚动条。
  - 新 H5 页面使用独立 CSS，支持自然竖向滚动及安全区适配（`env(safe-area-inset-*)`）。

### 3.2 实际目录结构

```text
src/
├── main.tsx                     # 应用入口，挂载 App
├── App.tsx                      # 根组件：渲染 AppRouter
├── index.css                    # 极简全局样式 reset
├── router/
│   ├── routes.ts                # 统一路由注册表（key / path / aliases / title / lazy component）
│   └── AppRouter.tsx            # History 路径解析、标题同步、body 类名切换、加载态与 404 兜底
└── pages/
    ├── home/                    # 绚丽星空导航首页（/）
    │   ├── index.tsx
    │   ├── home.css
    │   └── components/
    │       └── StarlightCanvas.tsx
    ├── christmas/               # 独立页面 1：3D 圣诞夜（/christmas）
    │   ├── index.tsx            # 页面主组件
    │   ├── christmas.css        # 圣诞页面专属样式（作用域挂载于 body.route-christmas）
    │   ├── components/
    │   │   └── Modals.tsx
    │   ├── scene/
    │   │   ├── ChristmasScene.ts
    │   │   └── shaders.ts
    │   ├── types/
    │   │   └── christmas.ts
    │   └── utils/
    │       ├── musicBox.ts
    │       └── proceduralTextures.ts
    └── welcome/                 # 独立页面 2：归途倒计时 H5
        ├── index.tsx            # 页面主组件
        ├── welcome.css          # 专属浪漫样式与动效
        ├── data.ts              # 集中配置（车票抬头、称呼、接风信文案与 7 张照片元数据）
        ├── assets/              # 页面专属 7 张实拍照片（photo-01 ~ photo-07）
        ├── components/
        │   ├── AmbientBackdrop.tsx  # 冬日暖暮微光星尘背景 + 粒子爆发特效
        │   ├── CountdownHero.tsx    # 归途专列车票卡 + 三阶段状态视图 + 铁轨进度条
        │   ├── LoveLetterCard.tsx   # 可拆封火漆信笺 + 隔空抱抱彩蛋弹窗
        │   └── PolaroidGallery.tsx  # 7 张拍立得照片流 + 全屏胶片灯箱轮播 + 点赞飘心
        └── utils/
            ├── countdown.ts         # 东八区基准时间引擎与 ?stage= 预览参数解析
            └── warmSynth.ts         # 基于 Web Audio API 的冬日柔音轻音乐合成器
    └── Eat/                     # 独立页面 3：今天吃什么美食盲盒（/eat）
        ├── index.tsx
        ├── eat.css
        ├── data.ts
        ├── assets/
        └── components/
            ├── FloatingBall.tsx
            └── MenuModal.tsx
```

> 后续新增任意 H5 页面，只需在 `src/pages/<name>/` 新建独立目录，并在 `src/router/routes.ts` 追加一条路由配置即可。

### 3.3 路由规则与页面生命周期
- **导航首页**：`"/"` 渲染 `pages/home`。
- **3D 圣诞夜**：`"/christmas"` 渲染 `pages/christmas`。
- **迎接归来页**：`"/welcome"` 渲染 `pages/welcome`。
- **今天吃什么**：`"/eat"`（兼容 `/Eat` 自动纠偏）渲染 `pages/Eat`。
- **动态标题与类名同步**：切换路由时由 `AppRouter` 自动更新 `document.title`，并在 `body` 上切换 `route-<key>` 类名以隔离视口滚动规则；构建产物中 `/christmas`、`/welcome` 与 `/eat` 目录入口亦各自预设了专属 `<title>`。
- **页面资源释放**：离开页面卸载组件时，首页停止 Canvas 动画循环，圣诞夜页面自动调用 `scene.dispose()` 并停止八音盒音乐，迎接页自动清理定时器并停止轻音乐，Eat 页面清理抽选与飘字定时器。

---

## 4. 「迎接归来」H5 页面设计（`/welcome`）

### 4.1 视觉基调
- **冬日暖暮胶片感**：深天鹅绒暮色背景（暖紫暗夜 `#130d1a` 过渡至暖棕 `#231726`）搭配细腻飘落的暖金星尘，衬托米白纸质拍立得框与奶油金点缀（`#f6d38b` / `#fff8ee`）。
- **移动端优先**：单列居中最宽布局配合手机端安全区适配，兼顾桌面端与微信内置浏览器体验。

### 4.2 页面纵向结构（冬日归途专列主题）
1. **极简悬浮顶栏**：左侧显示「首页」返回胶囊与「T1556 · 归途专列」胶囊，右侧为背景轻音乐开关按钮。
2. **列车车票倒计时主卡**：上下分栏配合半圆撕口虚线，上部展示「思念那头（10:48 发车）→ 我的怀抱（12:06 抵达）」站段与乘客「琪琪宝贝」；下部展示 4 格大号衬线倒计时、动态铁轨小火车进度条与贴心车厢短语；到达基准时间后切换为重逢正计时与「ARRIVED · 12.29」印章。
3. **7 张拍立得相片流**：微倾错落的奶油相纸卡片随滚动渐入（支持快滚自动显影），每张含专属故事标题、配文与左下/右下角小红心点赞持久化（`localStorage`）；点击任意相片可进入全屏胶片灯箱，支持左右按钮切图、触屏滑动与 `Esc` 关闭。
4. **接风信笺与抱抱彩蛋**：可点击火漆印拆封/收起的接风长信，底部交互按钮可触发全屏暖金星光与爱心粒子爆发及彩蛋回执弹窗（无表单或打卡勾选干扰）。

### 4.3 核心时间状态机与预览参数
- **发车与基准目标时间**：发车时刻 `new Date('2026-12-29T10:48:00+08:00').getTime()`，到达时刻固定锁定东八区 `new Date('2026-12-29T12:06:00+08:00').getTime()`，不随访问设备系统时区偏移。
- **进度条起点**：`new Date('2026-12-24T00:00:00+08:00').getTime()`。
- **三个时间阶段**：
  1. **倒数期**（`now < 2026-12-29 00:00:00+08:00`）：显示 `天 / 时 / 分 / 秒` 倒计时与实时列车进度百分比。
  2. **当天抵达前**（`2026-12-29 00:00:00+08:00 <= now < 2026-12-29 12:06:00+08:00`）：进入高光提示样式，并根据是否已过 `10:48` 自动区分“即将启程”与“T1556 行驶中”文案。
  3. **已抵达期**（`now >= 2026-12-29 12:06:00+08:00`）：切换为「终点站『我的怀抱』已到达」徽章与重逢正计时，并在初次进入该状态时自动触发一次暖金粒子爆发。
- **预览调试参数**：支持 `/welcome?stage=countdown`、`/welcome?stage=today`、`/welcome?stage=arrived` 直接模拟不同时间状态，未带参数时默认使用真实系统时钟。
