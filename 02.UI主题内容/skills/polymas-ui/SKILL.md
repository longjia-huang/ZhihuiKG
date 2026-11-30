---
name: "polymas-ui"
description: "用 Polymas（AI 教学中心）设计规范生成教育类 SaaS 的 HTML 页面。当需要制作北海卫生学校智能体课程 Demo、AI 智慧课程中心、课程列表、学习资源库、课程主页、运行数据看板、作业/考试配置页，或要求沿用该套蓝色教育科技风格时使用。提供 Design Token、组件类名、页面骨架、拼装规则与自检清单。"
---

# Polymas UI · 教育课程页面生成规范

把「AI 教学中心（教师端）」的视觉体系固化为可执行的页面生成规范：浅灰画布 + 纯白面板、品牌蓝主操作、大圆角、胶囊控件、扁平卡片。生成页面时直接使用本目录的 CSS 与图标，不要重新发明样式。

## 边界

- ✅ 适用：课程中心首页、资源/题库列表、课程主页、数据看板、创建作业/考试/智能体等配置页、登录页。
- ✅ 输出：纯静态单文件 HTML + CSS（可含少量原生 JS），可离线打开。
- ❌ 不做：真实后端 / 数据库 / 第三方 UI 框架 / 引入外部字体或图标库。
- 本技能仅保存在本项目 `skills/polymas-ui/`，不安装到全局，不影响其他任务。

## 资源位置

| 文件 | 用途 |
|---|---|
| `assets/pm-ui.css` | 全部 Token + 组件 + 页面骨架样式，整份复制或 `<link>` 引入 |
| `assets/icons.svg` | 21 个内联 SVG symbol（1.8px 描边、currentColor），放入 `<body>` 顶部一次 |
| `../../UI模板库.html` | 可视化规范页：所有组件预览、可复制代码、完整说明 |

生成页面时：读取 `assets/pm-ui.css` 与 `assets/icons.svg`，按下方骨架拼装，不额外写色值。

## 生成流程

1. **判定页型**：首页 / 列表 / 详情 / 看板 / 配置 / 登录。
2. **套应用框架**：`.pm-shell`（80px 侧栏 + 右侧主列 + 56px 顶栏 + `.pm-page`）。
3. **写页头**：40px `.pm-page__title` + 一句副标题（可选）+ 工具栏。
4. **填内容**：按页型选择 `.pm-grid` / `.pm-list` / `.pm-table` / `.pm-panel`。
5. **补状态**：空状态、加载骨架、Toast、危险操作确认弹窗；再跑自检清单。

## 不可变规则（硬约束）

1. 颜色、圆角、间距、阴影只能引用 `--pm-*` 变量，禁止写死十六进制。
2. 单页只有一个 40px 主标题；标题字体 `DingTalk JinBuTi`，缺失时回退 `PingFang SC` 700。
3. 按钮、输入框、搜索框高度统一 38px；大按钮 40px、小按钮 34px、极小 24px。
4. 卡片圆角 8px，面板/弹窗 12px，标签 4px，胶囊 100px。
5. 卡片默认无阴影，仅 hover 时 `translate(1px,-2px)` + `--pm-shadow-md`。
6. 间距落在 4px 栅格：4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 / 48 / 64 / 72。
7. 卡片标题、教师名、列表标题统一单行截断（`.pm-line1`），完整信息用 Tooltip。
8. 不引入外部依赖；图标只用 `assets/icons.svg` 中的 symbol。

## Token 速查

**品牌色**：`#1546f2` 主色 · `#4080ff` hover · `#0055cc` active · `#bfdaff` disabled · `#f2f7ff` 浅底 · `#8cbcff` 浅描边

**功能色**：成功 `#00c261` / `#edfaf4`；警告 `#ffa200` / `#fffaf2`；危险 `#ff2626` / `#fff2f2`；图谱紫 `#8321ff` / `#fdf5ff`；直播粉 `#ff009a` / `#fff5f9`

**中性色**：标题 `#1d2129` · 正文 `#4e5969` · 辅助 `#86909c` · 占位 `#c9cdd4`；页面底 `#f5f5f5` · 容器 `#fff` · 浅底 `#f7f8fa` · 分隔 `#e5e6eb`

**排版**：Display 40/40/700 · H1 24/32/600 · H2 20/28/600 · H3 16/24/500 · Body 14/22/400 · Caption 12/20/400 · Micro 10/14/400

**阴影**：sm `0 2px 8px rgba(29,33,41,.06)` · md `0 6px 20px rgba(29,33,41,.08)` · lg `0 6px 36px rgba(0,0,0,.12)`

## 组件类名

### 按钮
`.pm-btn`（38px） + `--primary` / `--secondary` / `--ghost` / `--text` / `--danger` / `--success`；尺寸 `--lg` `--sm` `--xs`；`--pill` 胶囊；`disabled` 禁用。图标按钮 `.pm-icon-btn`。

### 输入
`.pm-field` > `.pm-label`（`--required`）+ `.pm-input` / `.pm-textarea` / `.pm-select-wrap` > `.pm-select`；搜索 `.pm-search` > `input` + `.pm-search__btn`；说明 `.pm-help`。

### 标签
`.pm-tag` + `--primary` `--success` `--warning` `--danger` `--purple` `--pink` `--dark` `--pill` `--sm` `--full`；状态点 `.pm-dot`（`--warning` / `--danger` / `--muted`）。

### 卡片
`.pm-card`（基础，`--hover`）· `.pm-course-card`（216px，含 `__cover` `__term` `__title` `__footer` `__teacher` `__foot`）· `.pm-stat-card`（`__label` `__value` `__trend`）。

### 导航
`.pm-shell` > `.pm-sidebar`（`.pm-nav-item` + `.is-active`，`__icon`，`.pm-sidebar__bottom`，`.pm-avatar`）+ `.pm-shell__main` > `.pm-topbar`（`.pm-breadcrumb`）+ `.pm-page`。二级导航 `.pm-subnav` > `.pm-subnav__item`。

### 选项卡
`.pm-tabs` > `.pm-tab` + `.is-active`；下划线式加 `.pm-tabs--line`；交互加 `data-tabs` 并复用模板库 JS。

### 弹窗/提示
`.pm-mask.is-open` > `.pm-dialog`（`__head` `__title` `__body` `__foot`）；轻提示 `.pm-toast`；提示条 `.pm-alert--info/success/warning/danger`。

### 表格/分页
`.pm-table` + `.pm-pagination` > `.pm-page`（`.is-active`）+ `.pm-pagination__total`。

### 表单
`.pm-switch`（`.is-on`）· `.pm-check`（原生 checkbox/radio，accent-color 已设）。

### 状态
`.pm-empty`（`__icon` `__title` `__desc`）· `.pm-skeleton`（`--text` `--title`）· `.pm-progress` > `.pm-progress__bar`。

### 列表
`.pm-list` > `.pm-list-row`（`__icon` `__main` `__title` `__meta`）。

## 页面骨架

### L-01 应用框架（所有页面外层）

```html
<div class="pm-shell">
  <aside class="pm-sidebar">
    <div class="pm-sidebar__logo"><img src="logo.png" alt=""></div>
    <a class="pm-nav-item is-active" href="#">
      <span class="pm-nav-item__icon"><svg class="pm-icon"><use href="#i-book"></use></svg></span>课程
    </a>
    <div class="pm-sidebar__bottom"><span class="pm-avatar">黄</span></div>
  </aside>
  <div class="pm-shell__main">
    <header class="pm-topbar">
      <div class="pm-breadcrumb">
        <a>课程</a><span class="pm-breadcrumb__sep">/</span>
        <span class="pm-breadcrumb__current">AI智慧课程中心</span>
      </div>
    </header>
    <main class="pm-page"><!-- 页面内容 --></main>
  </div>
</div>
```

### L-02 首页 / 课程中心

```html
<main class="pm-page">
  <h1 class="pm-page__title">AI智慧课程中心</h1>
  <div class="pm-page__head">
    <div class="pm-tabs"><button class="pm-tab is-active">校内课程</button><button class="pm-tab">共享课程</button></div>
    <div class="pm-page__actions">
      <div class="pm-select-wrap" style="width:132px"><select class="pm-select"><option>全部学期</option></select><svg class="pm-icon"><use href="#i-chevron"></use></svg></div>
      <div class="pm-search" style="width:220px"><input placeholder="请输入课程名称"><button class="pm-search__btn"><svg class="pm-icon"><use href="#i-search"></use></svg></button></div>
      <button class="pm-btn pm-btn--secondary pm-btn--pill">归档课程</button>
      <button class="pm-btn pm-btn--primary pm-btn--pill"><svg class="pm-icon"><use href="#i-plus"></use></svg>创建课程</button>
    </div>
  </div>
  <div class="pm-grid">
    <article class="pm-course-card">…</article>
  </div>
</main>
```

### L-03 列表 / 资源管理

```html
<main class="pm-page">
  <div class="pm-split">
    <aside class="pm-subnav">
      <a class="pm-subnav__item is-active">教学设计</a>
      <a class="pm-subnav__item">知识图谱</a>
    </aside>
    <section class="pm-split__main">
      <div class="pm-panel">
        <div class="pm-toolbar">
          <h2 class="pm-panel__title">我的全部教学班级</h2>
          <div class="pm-toolbar__right">…搜索 / 新建分组…</div>
        </div>
        <div class="pm-list">…</div>
        <div class="pm-pagination">…</div>
      </div>
    </section>
  </div>
</main>
```

### L-04 详情 / 课程主页

```html
<main class="pm-page">
  <section class="pm-hero">
    <h1 class="pm-hero__title">验收演示</h1>
    <div class="pm-hero__meta"><span>2026年秋冬学期</span><span>北海教师、黄常杰</span><span>0 学分 · 0 学时</span></div>
  </section>
  <div style="display:grid;grid-template-columns:1.6fr 1fr;gap:16px;margin-top:16px">
    <section class="pm-panel">…功能卡片 / 任务入口…</section>
    <aside class="pm-panel">…教学计划 / 学情摘要…</aside>
  </div>
</main>
```

### L-05 控制面板

```html
<main class="pm-page">
  <div class="pm-page__head" style="margin-top:0"><h1 class="pm-page__title" style="font-size:28px">课程运行数据</h1></div>
  <div class="pm-stats">
    <div class="pm-stat-card"><p class="pm-stat-card__label">学习人数</p><div class="pm-stat-card__value">1,286<small>人</small></div><div class="pm-stat-card__trend">↑ 12.4%</div></div>
  </div>
  <div class="pm-dash">
    <section class="pm-panel"><div class="pm-chart">…</div></section>
    <aside class="pm-panel">…待办列表…</aside>
  </div>
</main>
```

### L-06 配置 / 表单页

```html
<main class="pm-page">
  <h1 class="pm-page__title">创建作业</h1>
  <div class="pm-config" style="margin-top:24px">
    <aside class="pm-steps">
      <div class="pm-step is-active"><span class="pm-step__num">1</span>基本信息</div>
      <div class="pm-step"><span class="pm-step__num">2</span>选择题目</div>
    </aside>
    <section class="pm-panel" style="flex:1">…表单…</section>
  </div>
  <div class="pm-actionbar"><button class="pm-btn pm-btn--ghost">取消</button><button class="pm-btn pm-btn--primary">保存并下一步</button></div>
</main>
```

## 拼装配方

| 页型 | 组合 |
|---|---|
| 课程中心 | L-01 + 40px 标题 + 胶囊 Tabs + 学期筛选 + 搜索 + 主按钮 + `.pm-grid` 课程卡 |
| 资源/题库 | L-01 + `.pm-subnav` + 工具栏 + `.pm-list` / `.pm-table` + 分页 |
| 课程主页 | L-01 + `.pm-hero` + 双栏 + 功能卡片 + 教学计划 |
| 运行数据 | L-01 + `.pm-stats` + 趋势图 + 待办 + 表格 |
| 创建作业/考试 | L-01 + `.pm-steps` + 表单面板 + `.pm-actionbar` + 确认弹窗 |
| 登录页 | 左右分栏：左侧品牌渐变，右侧 400px 白卡（圆角 12、主按钮通栏） |

## 交互与响应式

- 过渡 `200ms ease`；卡片 hover 300ms 位移 2px。
- 焦点：主色边框 + `0 0 0 3px rgba(21,70,242,.18)`。
- 危险操作必须二次确认；操作结果用 `.pm-toast` 反馈（约 1.8s）。
- 断点：768 / 992 / 1200 / 1530 / 1920 / 2560；`<992px` 收起侧栏，`<720px` 双栏改单栏。
- 卡片网格：`repeat(auto-fill, minmax(258px, 1fr))`，gap 16。
- 弹窗最大宽 `calc(100vw - 32px)`。

## 生成后自检

- [ ] 主色只用于主操作、选中态、关键数字
- [ ] 单页仅一个 40px 主标题，字重 ≤ 3 种
- [ ] 所有间距在 4px 栅格上
- [ ] 卡片 8px、面板/弹窗 12px，未混用
- [ ] 卡片默认无阴影
- [ ] 按钮 / 输入 / 搜索均 38px
- [ ] 课程封面 16:9、130px 高、标题单行截断
- [ ] 空状态 / 加载态 / 操作反馈齐全
- [ ] 危险操作有确认弹窗
- [ ] 992 / 720px 断点不破版

## 参考

- 可视化规范与全部代码片段：`../../UI模板库.html`
- 样式源文件：`assets/pm-ui.css`
- 图标雪碧图：`assets/icons.svg`