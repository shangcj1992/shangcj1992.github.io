# 星光礼物盒 · Starlight Moments

基于 **React 19 + TypeScript + Vite 8 + Three.js** 构建的多页面浪漫交互站点，使用零依赖 History 路径路由搭配静态目录入口，消除地址中的 `#` 号并保持各页面样式与分包隔离，适用于 **GitHub Pages** 托管部署（[shangcj1992.github.io](https://shangcj1992.github.io/)）。

---

## 页面与路由一览

| 路由地址 | 页面名称 | 核心特性 |
| :--- | :--- | :--- |
| `/` | **星光礼物盒 · 导航首页** | 动态 Canvas 星空粒子连线、极光流光氛围，公开展示 `Christmas` 与 `Eat` 两张玻璃拟态实时卡片（`/welcome` 隐藏于首页，需通过直达路由访问） |
| `/christmas` | **星辰圣诞夜 · 3D 粒子奇境** | Three.js 粒子圣诞树、螺旋灯带与彩球、粒子绽放/聚拢切换、3 套极光主题（翡翠极光 / 星云紫夜 / 暖冬金红）、中英双语切换、悬浮回忆相框（支持上传本地照片替换）、4 种礼物盒惊喜、许愿流星弹幕、Web Audio 八音盒音效 |
| `/welcome` | **归途专列 · 倒计时 H5（隐藏直达路由）** | 不在首页公开展示，直接通过 `/welcome` 访问；以 T1556 次列车（`2026-12-29 10:48` 发车、`12:06` 抵达我的怀抱，UTC+8）为基准的归途车票卡与铁轨动态进度条、三阶段倒计时状态机、7 张拍立得相片流（滚动渐入、`localStorage` 点赞收藏、全屏灯箱轮播）、可拆封火漆信笺、抱抱粒子爆发彩蛋、Web Audio 柔音轻音乐 |
| `/eat` | **今天吃什么 · 美食盲盒** | 迁移自 `whatEat` 项目，保留背景与 Logo 素材、支持 57 道默认菜品弹幕飘字随机抽选、`localStorage` 持久化自定义菜单（空格分隔）及恢复默认 |

*(支持大小写自动纠偏，例如访问 `/Welcome`、`/Eat` 会自动跳转至 `/welcome`、`/eat`；历史 `#/welcome` 链接亦兼容自动替换为无 `#` 路径。)*

### 欢迎页状态预览参数

`/welcome` 默认按系统当前时间与 `2026-12-29 12:06:00 (UTC+8)`（T1556 抵达时刻）实时计算，也可通过 URL 参数直接预览三种阶段样式：

- `/welcome?stage=countdown`：正常倒数阶段
- `/welcome?stage=today`：抵达当日阶段（`2026-12-29 00:00 ~ 12:06`，含 `10:48` 发车前后动态文案）
- `/welcome?stage=arrived`：到达基准后正计时纪念阶段（`>= 2026-12-29 12:06`）

---

## 技术栈

- **前端框架**：React 19.3 + TypeScript ~7.0
- **构建工具**：Vite 8.4（`base: '/'`，构建阶段自动生成 `/christmas`、`/welcome`、`/eat` 目录静态入口以直出 HTTP 200）
- **3D 渲染**：Three.js 0.187（独立懒加载分包，访问 `/welcome` 时首屏不加载 3D 资源）
- **图标与音频**：Lucide React 1.94 + 原生 Web Audio API（无外部音频依赖）
- **代码检查**：Oxlint 1.97（规则配置见 [`.oxlintrc.json`](./.oxlintrc.json)）

---

## 目录结构

```text
.
├── .github/workflows/
│   └── deploy.yml                # GitHub Actions 自动构建并发布 ./dist 至 GitHub Pages
├── docs/
│   └── superpowers/
│       ├── specs/                # 多路由架构与页面设计说明
│       └── plans/                # 实施记录与验收清单
├── public/
│   ├── 404.html                  # 大小写路径自动纠偏与异常路径中文兜底页
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── main.tsx                  # 应用入口
│   ├── App.tsx                   # 根组件，挂载 AppRouter
│   ├── index.css                 # 全局基础样式基线
│   ├── router/
│   │   ├── routes.ts             # 路由注册表（路径、别名、页面标题与 React.lazy 懒加载）
│   │   └── AppRouter.tsx         # History 路径解析、body 路由类名隔离、加载态与 404 兜底页
│   └── pages/
│       ├── home/                 # 绚丽导航首页（/）
│       │   ├── index.tsx
│       │   ├── home.css
│       │   └── components/StarlightCanvas.tsx
│       ├── christmas/            # 3D 圣诞夜页面模块（/christmas）
│       │   ├── index.tsx
│       │   ├── christmas.css
│       │   ├── components/Modals.tsx
│       │   ├── scene/
│       │   │   ├── ChristmasScene.ts
│       │   │   └── shaders.ts
│       │   ├── types/christmas.ts
│       │   └── utils/
│       │       ├── musicBox.ts
│       │       └── proceduralTextures.ts
│       └── welcome/              # 归途倒计时 H5 页面模块
│           ├── index.tsx
│           ├── welcome.css
│           ├── data.ts           # 车票文案、信笺内容与拍立得照片数据配置
│           ├── assets/           # 页面专属照片资源（photo-01 ~ photo-07）
│           ├── components/
│           │   ├── AmbientBackdrop.tsx
│           │   ├── CountdownHero.tsx
│           │   ├── LoveLetterCard.tsx
│           │   └── PolaroidGallery.tsx
│           └── utils/
│               ├── countdown.ts
│               └── warmSynth.ts
│       └── Eat/                  # 今天吃什么美食盲盒模块（/eat）
│           ├── index.tsx
│           ├── eat.css
│           ├── data.ts           # 默认菜单与 localStorage 持久化
│           ├── assets/           # 背景图与 Logo（bg.jpg、logo.png）
│           └── components/
│               ├── FloatingBall.tsx
│               └── MenuModal.tsx
├── index.html                    # 单页入口 HTML
├── package.json                  # 依赖与脚本配置
├── tsconfig.json                 # TypeScript 根配置
├── tsconfig.app.json             # 应用 TS 编译选项（启用严格语法与未使用检查）
├── tsconfig.node.json            # Vite 配置 TS 编译选项
└── vite.config.ts                # Vite 构建配置
```

---

## 本地开发与校验

需要 **Node.js 22+**（与 CI 工作流一致）：

```bash
# 安装依赖
npm ci

# 启动本地开发服务器（默认开启 --host 方便局域网手机真机预览）
npm run dev

# 执行代码规范检查（Oxlint）
npm run lint

# 类型检查并打包生产产物到 dist/
npm run build

# 本地预览生产构建结果
npm run preview
```

---

## 新增页面指南

1. 在 `src/pages/<页面名>/` 下创建独立目录，存放页面组件、独立样式文件与静态资源。
2. 在 [`src/router/routes.ts`](./src/router/routes.ts) 的 `ROUTES` 数组中追加一项懒加载路由配置（包含 `key`、`path`、`title` 与 `lazy()` 导入）。
3. 在 [`vite.config.ts`](./vite.config.ts) 的 `STATIC_ROUTE_ENTRIES` 中追加对应目录名与页面标题，使 GitHub Pages 直接访问该路径时返回 HTTP 200 与独立网页标题（若需大小写容错可同步写入 [`public/404.html`](./public/404.html)）。
4. 如需专属页面级容器样式，可在页面 CSS 中配合 `body.route-<key>` 作用域编写，避免影响其它路由页面。

---

## GitHub Pages 部署说明

仓库已配置 [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml)，当代码推送至 `master` 或 `main` 分支时会自动执行：

1. 使用 Node.js 22 运行 `npm ci` 与 `npm run build` 生成 `./dist`。
2. 上传构建产物并自动部署到 GitHub Pages。

> 请确保仓库 **Settings → Pages → Build and deployment → Source** 已设为 **GitHub Actions**，否则站点不会读取工作流构建出的 `./dist` 产物。

---

## 相关文档

- [多路由页面拆分与「迎接归来」倒计时 H5 设计文档](./docs/superpowers/specs/2026-12-24-multi-route-welcome-design.md)
- [多路由拆分与「琪琪宝贝归途倒计时」H5 实施记录](./docs/superpowers/plans/2026-12-24-multi-route-welcome-plan.md)
