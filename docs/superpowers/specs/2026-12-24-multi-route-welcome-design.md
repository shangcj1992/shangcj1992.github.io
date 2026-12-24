# 多路由页面拆分与「迎接归来」倒计时 H5 设计文档

## 1. 背景与目标

当前项目为单页 Vite + React 19 + TypeScript 应用，全部源码直接平铺在 `src/` 根目录下，直接渲染 3D 圣诞树。

本次工作包含两个目标：
1. **多页面路由重构**：将原有 3D 圣诞树完整迁移至独立路由文件夹，建立按页面模块隔离的 `src/pages/` 架构，方便后续持续新增其他独立 H5 页面，且互不污染样式与打包体积。
2. **新增迎接女友倒计时 H5 页面**：以 **2026-12-29 12:00（北京时间 UTC+8）** 为基准时间，面向手机端微信打开场景，打造一个浪漫、有仪式感、能优雅整合多张照片与专属文案的迎接页面。

## 2. 约束与非目标

### 硬性约束
- **GitHub Pages 静态托管**：现有构建通过 `.github/workflows/deploy.yml` 发布 `./dist`，且 `vite.config.ts` 配置了 `base: './'`。为保证微信转发或直接刷新路由不出现 404，采用 **Hash 路由**（如 `#/welcome`）。
- **严格类型与校验规范**：必须通过 `tsc -b`（`tsconfig.app.json` 启用了 `verbatimModuleSyntax`、`erasableSyntaxOnly`、`noUnusedLocals`、`noUnusedParameters`）、`npm run lint`（`oxlint`）与 `npm run build`。
- **老页面零回归**：3D 圣诞树迁移后，现有功能、交互、移动端/横屏适配与外观必须保持完整一致。

### 非目标
- 不引入服务端或数据库（页面互动状态如勾选清单、点赞爱心仅通过 `localStorage` 本地存储）。
- 暂不开发复杂的统一后台或编辑器，照片与文案通过独立页面内的结构化配置文件维护。
- 不强行在 3D 圣诞树页面增加突兀的跳转广告，除非用户明确需要入口联动。

## 3. 多路由目录架构设计（方案 A）

### 3.1 技术选型
- **零依赖轻量 Hash 路由器**：不额外安装 `react-router-dom`，自建轻量路由器（基于 `window.location.hash` + `hashchange` 监听 + `React.lazy` / `Suspense` 懒加载），符合 KISS 原则且避免重型依赖。
- **按页面懒加载分包**：`three` 及 3D 场景逻辑仅在访问 3D 圣诞树路由时加载；打开 `#/welcome` 等轻量化 H5 页面时首屏零 Three.js 体积，确保手机端秒开。
- **样式作用域彻底隔离**：
  - `src/index.css` 仅保留 `box-sizing`、字体基线与基础 reset，**移除**全局写死的 `overflow: hidden`、`user-select: none` 和 `#040b1a` 背景色。
  - 原圣诞树样式迁入 `src/pages/christmas/christmas.css`，在圣诞树页容器（及页面激活时挂载的根节点类名，如 `body.route-christmas`）中锁定 `100dvh` 与 `overflow: hidden`。
  - 新 H5 页面拥有独立 CSS，支持自然竖向滚动、安全区适配（`env(safe-area-inset-*)`）。

### 3.2 目录结构规划

```text
src/
├── main.tsx                     # 应用入口，挂载 App
├── App.tsx                      # 根壳子：渲染 HashRouter
├── index.css                    # 极简全局样式 reset
├── router/
│   ├── routes.ts                # 统一路由注册表（path / title / lazy component）
│   └── HashRouter.tsx           # Hash 解析、标题同步、Suspense 加载态与 404 兜底
└── pages/
    ├── christmas/               # 独立页面 1：原 3D 圣诞树
    │   ├── index.tsx            # 原 App.tsx 逻辑迁入
    │   ├── christmas.css        # 原 index.css 中的圣诞页面专属样式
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
    └── welcome/                 # 独立页面 2：迎接女友倒计时 H5
        ├── index.tsx            # 页面主组件
        ├── welcome.css          # 专属浪漫样式与动效
        ├── data.ts              # 集中数据配置（车票抬头、称呼、文案与 7 张照片）
        ├── assets/              # 本页面专属 7 张实拍照片（photo-01 ~ photo-07）
        └── components/
            ├── CountdownHero.tsx    # 归途专列车票卡 + 三阶段倒计时 + 铁轨进度条
            ├── PolaroidGallery.tsx  # 7 张拍立得照片流 + 点击全屏灯箱轮播 + 点赞飘心
            ├── LoveLetterCard.tsx   # 可拆封接风信笺（致琪琪宝贝）+ 抱抱彩蛋弹窗
            └── AmbientBackdrop.tsx  # 冬日暖暮微光星尘背景 + 粒子爆发特效
```

> 后续新增任意 H5 页面，只需在 `src/pages/<name>/` 新建独立文件夹，并在 `src/router/routes.ts` 追加一条路由注册即可。

- **路由切换与标题同步**：
  - 默认根路由 `""` / `"/"` / `"#/christmas"` -> 渲染 `pages/christmas`。
  - `"#/welcome"` -> 渲染 `pages/welcome`（路由名待用户确认，若无特别要求默认 `#/welcome`）。
  - 路由切换时由 `HashRouter` 自动更新 `document.title`，并在 `body` 上切换页面级 class（如 `route-christmas` / `route-welcome`）以隔离视口滚动规则。
  - **既定权衡（已确认）**：采用单 `index.html` + Hash 路由方案，接受微信外链静态抓取读到 `index.html` 默认 `<title>` 的特性；将 `index.html` 默认静态标题调整为温柔中性的合集标题（如 `星光礼物盒 · Starlight`），进页面后由 JS 同步为各页专属标题。
- **两页关系（既定默认）**：为保证 3D 圣诞树零回归风险且界面纯净，两页默认通过独立链接访问，不在 3D 圣诞树内强加跳转入口（若用户确认需要低调彩蛋入口再追加）。
- 清理确认未被引用的 Vite 初始模板残留文件：`src/App.css`、`src/assets/hero.png`、`src/assets/react.svg`、`src/assets/vite.svg`（执行前须再次全仓反查零引用）。

## 4. 「迎接归来」H5 页面详细设计（`#/welcome`）

### 4.1 视觉基调
- **冬日暖暮胶片感**：深天鹅绒暮色背景（暖紫暗夜 `#130d1a` 过渡至深邃暖棕 `#231726`）配合细腻飘落的暖金星尘，衬托米白纸质拍立得框与奶油金点缀（`#f6d38b` / `#fff8ee`）。整体感觉像冬夜回家时门后亮着的暖黄小灯。
- **移动端优先**：内容单列居中最宽 `480px`（PC 端居中呈现精致手机画框感，手机端铺满），适配 iOS/Android 安全区。

### 4.2 页面纵向结构（冬日归途专属列车车票主题）

页面自上而下依次为：
1. 极简悬浮顶栏：左侧「G1229 · 归途专列」胶囊，右侧独立柔音背景轻音乐开关。
2. 列车车票倒计时主卡：上下分栏配合半圆撕口虚线，上部显示「思念那头 -> 我身边」站段与乘客「琪琪宝贝」；下部展示 4 格大号衬线倒计时、动态铁轨小火车进度条和贴心车厢短语（`arrived` 状态切换为到达纪念正计时与金色盖章）。
3. 7 张拍立得相片流：微倾错落的奶油相纸卡片随滚动渐入（支持快滚自动显影），每张含专属故事标题配文、右下角小红心点赞收藏；点击相片打开全屏高清胶片灯箱（左右切图、触屏滑动、Esc 关闭）。
4. 致琪琪宝贝接风信笺与互动：可点击火漆印拆开的接风长信 + 底部“先收下抱抱 / 到站抱抱”按钮触发满屏爱心星光粒子与彩蛋回执弹窗（不含无后台表单或打卡勾选）。

### 4.3 核心时间状态机与验证参数
- **基准目标时间**：固定使用毫秒时间戳 `new Date('2026-12-29T12:00:00+08:00').getTime()`（精确锁定北京时间 2026-12-29 12:00:00，不随设备本地时区偏移误算）。
- **进度条起点**：`new Date('2026-12-24T00:00:00+08:00').getTime()`。
- **三个时间阶段**：
  1. **倒数期**（`now < 当天 00:00`）：正常显示 `DD 天 HH 时 MM 分 SS 秒` 与实时进度百分比。
  2. **当天上午期**（`2026-12-29 00:00:00+08:00 <= now < 2026-12-29 12:00:00+08:00`）：进入高光“就是今天”模式，高亮小时与分钟倒数，文案切换为归来当日的期待感提示。
  3. **已抵达 / 归零后**（`now >= 2026-12-29 12:00:00+08:00`）：倒计时区域切换为「欢迎回家 · 终于等到你」专属徽章，自动释放一次暖金星光彩蛋，下方展示“已回到身边的时间”或重逢纪念状态。
- **预览调试支持**：支持 URL query 参数（如 `#/welcome?stage=today`、`#/welcome?stage=arrived`）直接模拟不同时间阶段，方便开发验证与提前预览全状态，正式链接 `#/welcome` 默认走真实时钟。

### 4.4 照片整合与叙事策略
- **真实素材接入**：从用户提供的目录导入 7 张照片至 `src/pages/welcome/assets/photo-01..07`，通过静态 ES import 在 `data.ts` 中集中维护 `id`、`src`、`tag`、`title`、`caption`、`tiltDeg`、`objectPosition`（人像偏上对焦避免切头）。
- **画质与适配**：拍立得卡片采用 `aspect-ratio: 4 / 5` + `object-fit: cover` 配合微倾角度呈现整齐手帐感；点击任意卡片进入全屏胶片灯箱，采用 `object-fit: contain` 保留完整原图构图。

## 5. 架构决策与已确认业务信息

### 5.1 交由实现阶段自主决定的细节
- CSS 类名、动画曲线与 `AmbientBackdrop` 飘落粒子数量和帧率控制（保证手机省电流畅）。
- `PolaroidGallery` 灯箱的触摸滑动阈值与键盘 `Esc`/左右键支持。
- 欢迎页独立轻音乐合成器（基于 Web Audio API 柔和暖冬钢琴和弦，不依赖外部音频文件）。

### 5.2 已拍板与用户确认的全部需求
- **路由与命名**：首页（`/`、`#/christmas`）保留 3D 圣诞树；新页面路由为 `#/welcome`，两页互不干扰；`index.html` 改为中性的合集标题，进入各路由后由 JS 动态改成各页专属标题。
- **交通方式与归来语义**：坐火车回来（2026-12-29 上午返程，以当日 12:00 为基准），首屏视觉采用「归途列车车票 + 铁轨动态进度条」。
- **专属称呼与纯享定位**：称呼为「琪琪宝贝」，已按用户反馈移除无后台支撑的勾选表单清单，仅保留接风长信与情感互动彩蛋。
