# 06 · 门户访问统计页

> 对应参数：`04. 具体参数：5. 访问统计（PV / UV / 明细 / 设备 / 模块 / 资源排行）`
> 页面文件：`portalAccessStatistics.html`（与本文件同目录）
> 页面类型：数据看板（L-05）
> 展示方式：全屏 100% 视图，无顶部导航栏与左侧功能栏

---

## 一、页面需求简述

本页把门户访问数据集中到一个看板中，时间范围统一控制，满足"可自定义时间段查看"的共性要求。

| 参数要求 | 页面落点 |
|---|---|
| 统计门户访问 PV，可自定义时间段 | 顶部指标卡 PV + 今日 / 近 7 天 / 近 30 天 / 自定义区间 |
| 统计访问明细，可按 IP 查询 | 底部"门户访问明细"表 + IP 模糊搜索 |
| 统计访客数 UV，可自定义时间段 | 指标卡 UV + PV/UV 双轴趋势图 |
| 统计访问设备占比 | 环形图 + PC / 移动端 / 平板图例 |
| 统计门户内模块访问数据 | 模块访问横向条形图，随区间标签联动 |
| 统计资源条目访问与排行榜 | 资源访问排行表（名称 / 类型 / 访问量 / 趋势） |

**演示目标**：切换时间范围观察指标、趋势、设备占比变化；输入 `10.24` 过滤访问明细。

---

## 二、UI 主题规范

复用 `02.UI主题内容/skills/polymas-ui/assets/pm-ui.css`。

| 项目 | 规范 |
|---|---|
| 主色 | `--pm-color-primary` #1546f2，PV 曲线、主模块、排行前三 |
| 辅助色 | UV 绿 `--pm-color-success`、设备橙 `--pm-color-warning` |
| 标题 | H1 40px / 700，单页唯一 |
| 指标卡 | 白底 8px 圆角，数值 30px / 700 |
| 面板 | 白底 12px 圆角、24px 内边距 |
| 控件 | 胶囊 Tabs 38px，搜索框胶囊，日期输入 34px |
| 图表 | 折线 2–2.4px、面积渐变 22%→0、环形图 18px 内环 |
| 间距 | 16px 主栅格，24px 面板内边距 |
| 布局 | 内容区最大宽度 1680px 居中，页面内边距 24 / 28px，无顶栏与侧栏 |

---

## 三、页面布局结构

```
pm-page（全屏，无顶部导航与左侧功能栏）
├─ st-head        标题 + 导出报表
├─ st-toolbar     时间范围 Tabs + 自定义日期 + 当前区间标签
├─ st-stats       4 张指标卡（PV / UV / 人均访问 / 平均停留）
├─ st-charts
│  ├─ PV / UV 趋势（SVG 双轴折线 + 面积）
│  └─ 设备占比（conic-gradient 环形图 + 图例）
├─ st-grid
│  ├─ 模块访问数据（横向进度条）
│  └─ 资源访问排行（表格）
└─ 门户访问明细
   ├─ IP 搜索
   └─ 明细表（时间 / 访客 / IP / 设备 / 模块 / 停留 / 来源）
```

- 桌面端：趋势图 1.7fr、设备图 1fr；模块与排行等分。
- `<1200px`：指标卡两列，图表与双栏改单列。
- `<768px`：指标卡单列，搜索框通栏。

---

## 四、交互控件说明

| 控件 | 行为 |
|---|---|
| 今日 / 近7天 / 近30天 | 切换数据集，更新指标、趋势、设备占比、区间标签 |
| 自定义 | 展开起止日期输入，应用后按自定义区间展示 |
| PV / UV 趋势图 | 左轴 PV、右轴 UV；PV 面积 + 实线，UV 虚线，节点白底描边 |
| 设备环形图 | 随区间更新三段占比与中心总访客数 |
| 模块访问 | 展示各模块占比与进度条，标签随区间变化 |
| 资源排行 | 前三名高亮，趋势上升绿 / 下降红 |
| IP 搜索 | 输入即过滤明细，支持网段模糊匹配，无结果给出空状态 |
| 导出报表 | Toast 反馈导出任务 |
| 查看全部 | 展开完整资源排行的占位入口 |

说明：数据为静态演示数据，切换区间展示不同量级；所有图表由原生 SVG / CSS 渐变绘制，无第三方图表库。

---

## 五、HTML / CSS 代码

- 基础样式：`../02.UI主题内容/skills/polymas-ui/assets/pm-ui.css`
- 页面级样式仅新增图表容器、设备环图、模块条与明细布局
- 完整代码：
```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>门户访问统计 · AI 教学中心</title>
<link rel="stylesheet" href="../02.UI主题内容/skills/polymas-ui/assets/pm-ui.css">
<style>
  /* 页面级样式（仅使用 pm- 设计变量） */
  /* 修正 pm-ui.css 中分页 .pm-page 与主容器同名造成的居中冲突 */
  main.pm-page{align-items:stretch;justify-content:flex-start;height:auto;min-width:0;width:100%;max-width:1680px;margin:0 auto;
    padding:24px 28px 28px;background:var(--pm-bg-page);border-radius:0;cursor:default;color:var(--pm-text-title)}

  .st-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap}
  .st-actions{display:flex;align-items:center;gap:12px}
  .st-toolbar{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:16px}
  .st-custom{display:none;align-items:center;gap:8px}
  .st-custom.is-open{display:flex;flex-wrap:wrap}
  .st-custom .pm-input{height:34px;width:150px}
  .st-custom .pm-textarea{height:34px;min-height:34px;width:auto;padding:6px 10px;font-size:12px}

  .st-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:16px}
  .st-stat__unit{font-size:12px;color:var(--pm-text-sub);margin-left:4px;font-weight:400}
  .st-stat__foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px;font-size:11px;color:var(--pm-text-sub)}

  .st-panel{background:#fff;border-radius:var(--pm-radius-xl);padding:24px;min-width:0}
  .st-charts{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:16px;margin-top:16px}
  .st-legend{display:flex;align-items:center;gap:16px;font-size:12px;color:var(--pm-text-sub)}
  .st-legend i{width:8px;height:8px;border-radius:2px;display:inline-block;margin-right:5px;vertical-align:1px}
  .st-chart{margin-top:12px}
  .st-chart svg{display:block;width:100%;height:auto}
  .st-legend__pct{font-size:11px;color:var(--pm-text-sub);margin-left:4px}

  .st-devices{display:flex;flex-direction:column;gap:0}
  .st-donut{width:158px;height:158px;border-radius:50%;position:relative;margin:16px auto 18px;
    background:conic-gradient(var(--pm-color-primary) 0 58%,var(--pm-color-success) 58% 94%,var(--pm-color-warning) 94% 100%)}
  .st-donut::before{content:"";position:absolute;inset:18px;border-radius:50%;background:#fff}
  .st-donut__center{position:absolute;inset:0;display:grid;place-items:center;text-align:center}
  .st-donut__value{font-size:24px;font-weight:700;line-height:1.1;color:var(--pm-text-title)}
  .st-donut__label{font-size:11px;color:var(--pm-text-sub);margin-top:3px}
  .st-dev-list{display:flex;flex-direction:column;gap:12px}
  .st-dev{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--pm-text-content)}
  .st-dev i{width:8px;height:8px;border-radius:2px;flex:none}
  .st-dev b{margin-left:auto;font-weight:600;color:var(--pm-text-title);font-variant-numeric:tabular-nums}

  .st-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;margin-top:16px}
  .st-mod{display:flex;flex-direction:column;gap:16px;margin-top:18px}
  .st-mod__row{display:grid;grid-template-columns:96px 1fr 56px;gap:12px;align-items:center}
  .st-mod__name{font-size:13px;color:var(--pm-text-content);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .st-mod__bar{height:8px;border-radius:var(--pm-radius-pill);background:var(--pm-bg-sub);overflow:hidden}
  .st-mod__fill{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,var(--pm-color-primary-border),var(--pm-color-primary));transition:width .4s ease}
  .st-mod__val{text-align:right;font-size:12px;color:var(--pm-text-title);font-variant-numeric:tabular-nums}

  .st-rank__no{width:20px;height:20px;border-radius:6px;display:grid;place-items:center;font-size:11px;font-weight:700;
    background:var(--pm-bg-sub);color:var(--pm-text-sub)}
  .st-rank__no.is-top{background:var(--pm-color-primary-bg);color:var(--pm-color-primary)}

  .st-detail{margin-top:16px}
  .st-detail__toolbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px}
  .st-detail__toolbar .pm-search{width:260px}
  .st-detail__count{font-size:12px;color:var(--pm-text-sub)}

  .toast-wrap{position:fixed;left:50%;top:72px;z-index:2000;transform:translateX(-50%);opacity:0;transition:opacity .2s ease;pointer-events:none}
  .toast-wrap.is-open{opacity:1}

  @media(max-width:1200px){
    .st-stats{grid-template-columns:repeat(2,1fr)}
    .st-charts,.st-grid{grid-template-columns:1fr}
  }
  @media(max-width:768px){
    .st-head{align-items:flex-start;flex-direction:column}
    .st-stats{grid-template-columns:1fr}
    .st-mod__row{grid-template-columns:80px 1fr 48px}
    .st-detail__toolbar .pm-search{width:100%}
  }
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute;overflow:hidden" aria-hidden="true">
  <symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
  <symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></symbol>
  <symbol id="i-archive" viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="4" rx="1"/><path d="M5 8.5V19a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8.5M10 12.5h4"/></symbol>
  <symbol id="i-more" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none"/></symbol>
  <symbol id="i-home" viewBox="0 0 24 24"><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/></symbol>
  <symbol id="i-calendar" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3.5v3M16 3.5v3M3.5 10h17"/></symbol>
  <symbol id="i-book" viewBox="0 0 24 24"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H10a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H14a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"/></symbol>
  <symbol id="i-spark" viewBox="0 0 24 24"><path d="M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/></symbol>
  <symbol id="i-chat" viewBox="0 0 24 24"><path d="M20.5 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.6a8 8 0 1 1 15.1-3.9z"/></symbol>
  <symbol id="i-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.2-3.6-8.5S9.6 5.8 12 3.5z"/></symbol>
  <symbol id="i-folder" viewBox="0 0 24 24"><path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/></symbol>
  <symbol id="i-users" viewBox="0 0 24 24"><circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c0-3 2.7-5.5 6-5.5s6 2.5 6 5.5M16 5.4a3.2 3.2 0 0 1 0 6.2M21 19.5c0-2.4-1.7-4.4-4-5.1"/></symbol>
  <symbol id="i-headset" viewBox="0 0 24 24"><path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="3.5" y="12.5" width="3.5" height="6" rx="1.6"/><rect x="17" y="12.5" width="3.5" height="6" rx="1.6"/><path d="M20 18.5v.5a3 3 0 0 1-3 3h-3"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></symbol>
  <symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></symbol>
  <symbol id="i-chevron" viewBox="0 0 24 24"><path d="M6 9.5l6 6 6-6"/></symbol>
  <symbol id="i-upload" viewBox="0 0 24 24"><path d="M12 16V4.5M8 8l4-4 4 4"/><path d="M4.5 15v4a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-4"/></symbol>
  <symbol id="i-play" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M10 8.5l6 3.5-6 3.5z"/></symbol>
  <symbol id="i-settings" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.6V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.6 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></symbol>
  <symbol id="i-bell" viewBox="0 0 24 24"><path d="M6 9.5a6 6 0 0 1 12 0c0 4 1.5 5.5 1.5 5.5h-15S6 13.5 6 9.5z"/><path d="M10 18a2 2 0 0 0 4 0"/></symbol>
  <symbol id="i-doc" viewBox="0 0 24 24"><path d="M6 3.5h7l5 5V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z"/><path d="M13 3.5v5h5M9 13h6M9 16.5h4"/></symbol>
</svg>

<div class="pm-shell">
  <div class="pm-shell__main">
    <main class="pm-page">
      <div class="st-head">
        <div>
          <h1 class="pm-page__title">门户访问统计</h1>
          <p class="pm-page__sub">统计门户 PV / UV、访问明细、设备占比、模块访问与资源访问排行，支持自定义时间段查看并按 IP 检索。</p>
        </div>
        <div class="st-actions">
          <button class="pm-btn pm-btn--secondary pm-btn--pill" id="exportBtn">
            <svg class="pm-icon"><use href="#i-upload"></use></svg>导出报表
          </button>
        </div>
      </div>

      <div class="st-toolbar">
        <div class="pm-tabs" id="rangeTabs">
          <button class="pm-tab" data-range="today">今日</button>
          <button class="pm-tab is-active" data-range="week">近 7 天</button>
          <button class="pm-tab" data-range="month">近 30 天</button>
          <button class="pm-tab" data-range="custom">自定义</button>
        </div>
        <div class="st-custom" id="customRange">
          <input class="pm-input" type="date" value="2026-11-01">
          <span style="color:var(--pm-text-sub);font-size:12px">至</span>
          <input class="pm-input" type="date" value="2026-11-30">
          <button class="pm-btn pm-btn--primary pm-btn--sm" id="applyRange">应用</button>
        </div>
        <span class="pm-tag pm-tag--primary" id="rangeTag">统计区间：2026-11-24 至 2026-11-30</span>
      </div>

      <!-- 指标卡 -->
      <div class="st-stats">
        <div class="pm-stat-card">
          <p class="pm-stat-card__label">门户访问量 PV</p>
          <div class="pm-stat-card__value" id="statPv">128,640<span class="st-stat__unit">次</span></div>
          <div class="pm-stat-card__trend" id="trendPv">↑ 12.4% 较上周期</div>
        </div>
        <div class="pm-stat-card">
          <p class="pm-stat-card__label">门户访客数 UV</p>
          <div class="pm-stat-card__value" id="statUv">8,432<span class="st-stat__unit">人</span></div>
          <div class="pm-stat-card__trend" id="trendUv">↑ 6.8% 较上周期</div>
        </div>
        <div class="pm-stat-card">
          <p class="pm-stat-card__label">人均访问次数</p>
          <div class="pm-stat-card__value" id="statAvg">15.3<span class="st-stat__unit">次</span></div>
          <div class="st-stat__foot"><span>PV / UV 计算</span><span class="pm-tag pm-tag--success pm-tag--sm">健康</span></div>
        </div>
        <div class="pm-stat-card">
          <p class="pm-stat-card__label">平均停留时长</p>
          <div class="pm-stat-card__value" id="statStay">06:42</div>
          <div class="st-stat__foot"><span>较上周期 +00:38</span><span class="pm-tag pm-tag--primary pm-tag--sm">↑</span></div>
        </div>
      </div>

      <!-- 趋势 + 设备 -->
      <div class="st-charts">
        <section class="st-panel">
          <div class="pm-panel__head" style="margin-bottom:6px">
            <h2 class="pm-panel__title">PV / UV 访问趋势</h2>
            <div class="st-legend">
              <span><i style="background:var(--pm-color-primary)"></i>PV</span>
              <span><i style="background:var(--pm-color-success)"></i>UV</span>
            </div>
          </div>
          <div class="st-chart" id="trendChart"></div>
        </section>

        <section class="st-panel">
          <div class="pm-panel__head" style="margin-bottom:0">
            <h2 class="pm-panel__title">访问设备占比</h2>
            <span class="pm-tag pm-tag--sm" id="deviceRange">近 7 天</span>
          </div>
          <div class="st-devices">
            <div class="st-donut" id="donut">
              <div class="st-donut__center">
                <div>
                  <div class="st-donut__value" id="deviceTotal">8,432</div>
                  <div class="st-donut__label">总访客数</div>
                </div>
              </div>
            </div>
            <div class="st-dev-list" id="deviceList"></div>
          </div>
        </section>
      </div>

      <!-- 模块 + 资源排行 -->
      <div class="st-grid">
        <section class="st-panel">
          <div class="pm-panel__head" style="margin-bottom:0">
            <h2 class="pm-panel__title">模块访问数据</h2>
            <span class="pm-tag pm-tag--sm" id="moduleRange">近 7 天</span>
          </div>
          <div class="st-mod" id="moduleList"></div>
        </section>

        <section class="st-panel">
          <div class="pm-panel__head" style="margin-bottom:0">
            <h2 class="pm-panel__title">资源访问排行</h2>
            <button class="pm-btn pm-btn--text pm-btn--sm" id="moreRank">查看全部</button>
          </div>
          <table class="pm-table" style="margin-top:10px">
            <thead>
              <tr>
                <th style="width:40px">#</th>
                <th>资源名称</th>
                <th style="width:80px">类型</th>
                <th style="width:80px">访问量</th>
                <th style="width:70px">趋势</th>
              </tr>
            </thead>
            <tbody id="rankBody"></tbody>
          </table>
        </section>
      </div>

      <!-- 明细 -->
      <section class="st-panel st-detail">
        <div class="pm-panel__head" style="margin-bottom:12px">
          <h2 class="pm-panel__title">门户访问明细</h2>
          <span class="st-detail__count" id="detailCount">共 8 条</span>
        </div>
        <div class="st-detail__toolbar">
          <div class="pm-search">
            <input type="text" id="ipSearch" placeholder="输入 IP 地址查询访问记录">
            <button class="pm-search__btn" type="button"><svg class="pm-icon"><use href="#i-search"></use></svg></button>
          </div>
          <span class="pm-help">支持 IP 模糊查询，如输入 10.24 即可筛选对应网段。</span>
        </div>
        <table class="pm-table">
          <thead>
            <tr>
              <th style="width:150px">访问时间</th>
              <th style="width:120px">访客标识</th>
              <th style="width:140px">IP 地址</th>
              <th style="width:120px">访问设备</th>
              <th>访问模块</th>
              <th style="width:90px">停留时长</th>
              <th style="width:110px">来源</th>
            </tr>
          </thead>
          <tbody id="detailBody"></tbody>
        </table>
      </section>
    </main>
  </div>
</div>

<div class="toast-wrap" id="toastWrap">
  <div class="pm-toast"><svg class="pm-icon"><use href="#i-check"></use></svg><span id="toastText">操作成功</span></div>
</div>

<script>
(function(){
  'use strict';
  var rangeKey = 'week';

  var DATA = {
    today: {
      tag: '统计区间：2026-11-30 00:00 - 24:00',
      pv: '12,860', uv: '2,146', avg: '6.0', stay: '04:12',
      pvTrend: '↑ 8.2% 较昨日', uvTrend: '↑ 4.1% 较昨日', pvDown: false, uvDown: false,
      device: [52, 42, 6], deviceTotal: '2,146',
      labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00'],
      pvs: [320, 180, 1560, 2840, 3120, 2680, 1450],
      uvs: [80, 42, 380, 660, 720, 610, 320]
    },
    week: {
      tag: '统计区间：2026-11-24 至 2026-11-30',
      pv: '128,640', uv: '8,432', avg: '15.3', stay: '06:42',
      pvTrend: '↑ 12.4% 较上周期', uvTrend: '↑ 6.8% 较上周期', pvDown: false, uvDown: false,
      device: [58, 36, 6], deviceTotal: '8,432',
      labels: ['11-24', '11-25', '11-26', '11-27', '11-28', '11-29', '11-30'],
      pvs: [14200, 15600, 13800, 16800, 18400, 21600, 28240],
      uvs: [1020, 1120, 980, 1210, 1320, 1380, 1402]
    },
    month: {
      tag: '统计区间：2026-11-01 至 2026-11-30',
      pv: '486,200', uv: '21,680', avg: '22.4', stay: '07:16',
      pvTrend: '↓ 2.1% 较上周期', uvTrend: '↑ 3.2% 较上周期', pvDown: true, uvDown: false,
      device: [61, 33, 6], deviceTotal: '21,680',
      labels: ['11-01', '11-04', '11-07', '11-10', '11-13', '11-16', '11-19', '11-22', '11-25', '11-30'],
      pvs: [32800, 34600, 31200, 38500, 41200, 36800, 45200, 48600, 52800, 64400],
      uvs: [1680, 1740, 1580, 1920, 2050, 1880, 2210, 2380, 2560, 3020]
    }
  };
  DATA.custom = Object.assign({}, DATA.week);

  var DEVICE_NAMES = [
    { name: 'PC 端', color: 'var(--pm-color-primary)' },
    { name: '移动端', color: 'var(--pm-color-success)' },
    { name: '平板 / 其它', color: 'var(--pm-color-warning)' }
  ];

  var MODULES = [
    { name: '课程中心', pct: 42, pv: '54,028' },
    { name: '学习资源', pct: 26, pv: '33,446' },
    { name: '考试中心', pct: 15, pv: '19,296' },
    { name: '直播课堂', pct: 10, pv: '12,864' },
    { name: '个人中心', pct: 7, pv: '9,006' }
  ];

  var RANK = [
    { name: '阻塞性肺疾病（COPD）精讲', type: '视频', pv: '6,842', trend: '+18.2%' },
    { name: '基础护理操作规范（PPT）', type: '课件', pv: '5,216', trend: '+12.6%' },
    { name: '护理学基础题库', type: '题库', pv: '4,508', trend: '+9.4%' },
    { name: '静脉输液操作演示', type: '视频', pv: '3,986', trend: '+6.1%' },
    { name: '医院感染防控手册', type: '文档', pv: '3,124', trend: '-2.3%' }
  ];

  var DETAILS = [
    { time: '2026-11-30 10:26:18', uid: 'U-20861', ip: '10.24.18.35', device: 'PC 端', module: '课程中心 / 呼吸系统评估', stay: '32:16', from: '校内门户' },
    { time: '2026-11-30 10:21:04', uid: 'U-20855', ip: '10.24.18.72', device: '移动端', module: '学习资源 / 护理课件', stay: '18:42', from: '微信分享' },
    { time: '2026-11-30 10:14:52', uid: 'U-20842', ip: '10.24.19.08', device: 'PC 端', module: '考试中心 / 期中考试', stay: '46:08', from: '校内门户' },
    { time: '2026-11-30 10:02:31', uid: 'U-20837', ip: '10.24.18.35', device: 'PC 端', module: '课程中心 / 课程详情', stay: '12:05', from: '收藏夹' },
    { time: '2026-11-30 09:56:47', uid: 'U-20830', ip: '172.16.4.21', device: '平板', module: '直播课堂 / 公开课', stay: '58:30', from: '二维码' },
    { time: '2026-11-30 09:48:12', uid: 'U-20818', ip: '10.24.20.16', device: '移动端', module: '学习资源 / 视频回放', stay: '24:19', from: '校内门户' },
    { time: '2026-11-30 09:32:05', uid: 'U-20807', ip: '172.16.4.33', device: 'PC 端', module: '个人中心 / 学习记录', stay: '05:44', from: '直接访问' },
    { time: '2026-11-30 09:18:22', uid: 'U-20801', ip: '10.24.20.16', device: '移动端', module: '课程中心 / 课程列表', stay: '08:53', from: '校内门户' }
  ];

  var $ = function(s){ return document.querySelector(s); };
  var $$ = function(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); };

  function toast(msg){
    $('#toastText').textContent = msg;
    $('#toastWrap').classList.add('is-open');
    clearTimeout(toast._t);
    toast._t = setTimeout(function(){ $('#toastWrap').classList.remove('is-open'); }, 1800);
  }

  function fmtK(v){
    return v >= 1000 ? (v / 1000).toFixed(v >= 10000 ? 0 : 1) + 'k' : String(v);
  }

  /* ---------- 趋势图 ---------- */
  function renderTrend(){
    var d = DATA[rangeKey];
    var W = 720, H = 246, PL = 48, PR = 48, PT = 18, PB = 30;
    var iw = W - PL - PR, ih = H - PT - PB;
    var maxPv = Math.max.apply(null, d.pvs) * 1.12;
    var maxUv = Math.max.apply(null, d.uvs) * 1.25;
    function x(i){ return PL + iw * i / (d.pvs.length - 1); }
    function yP(v){ return PT + ih - (v / maxPv) * ih; }
    function yU(v){ return PT + ih - (v / maxUv) * ih; }

    var pvPts = d.pvs.map(function(v, i){ return x(i).toFixed(1) + ',' + yP(v).toFixed(1); });
    var uvPts = d.uvs.map(function(v, i){ return x(i).toFixed(1) + ',' + yU(v).toFixed(1); });

    var grid = '';
    for(var g = 0; g <= 4; g++){
      var gy = PT + ih * g / 4;
      var pvLabel = maxPv * (1 - g / 4);
      var uvLabel = maxUv * (1 - g / 4);
      grid += '<line x1="' + PL + '" y1="' + gy + '" x2="' + (W - PR) + '" y2="' + gy + '" stroke="var(--pm-border-shallow)" stroke-width="1"/>';
      grid += '<text x="' + (PL - 8) + '" y="' + (gy + 3) + '" text-anchor="end" font-size="10" fill="var(--pm-text-sub)">' + fmtK(Math.round(pvLabel)) + '</text>';
      grid += '<text x="' + (W - PR + 8) + '" y="' + (gy + 3) + '" font-size="10" fill="var(--pm-color-success)" text-anchor="start">' + fmtK(Math.round(uvLabel)) + '</text>';
    }

    var xLabels = '';
    var step = Math.ceil(d.labels.length / 6);
    d.labels.forEach(function(label, i){
      if(i % step !== 0 && i !== d.labels.length - 1) return;
      xLabels += '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10" fill="var(--pm-text-sub)">' + label + '</text>';
    });

    var area = 'M' + x(0).toFixed(1) + ',' + (PT + ih) + ' ' +
      pvPts.map(function(p){ return 'L' + p; }).join(' ') +
      ' L' + x(d.pvs.length - 1).toFixed(1) + ',' + (PT + ih) + ' Z';

    var dots = d.pvs.map(function(v, i){
      return '<circle cx="' + x(i).toFixed(1) + '" cy="' + yP(v).toFixed(1) + '" r="3" fill="#fff" stroke="var(--pm-color-primary)" stroke-width="2"/>';
    }).join('');

    $('#trendChart').innerHTML =
      '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="PV 与 UV 访问趋势">' +
        '<defs><linearGradient id="stArea" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="var(--pm-color-primary)" stop-opacity=".22"/>' +
          '<stop offset="100%" stop-color="var(--pm-color-primary)" stop-opacity="0"/>' +
        '</linearGradient></defs>' +
        grid +
        '<path d="' + area + '" fill="url(#stArea)"/>' +
        '<polyline points="' + pvPts.join(' ') + '" fill="none" stroke="var(--pm-color-primary)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
        dots +
        '<polyline points="' + uvPts.join(' ') + '" fill="none" stroke="var(--pm-color-success)" stroke-width="2" stroke-dasharray="5 5" stroke-linecap="round" stroke-linejoin="round"/>' +
        xLabels +
      '</svg>';
  }

  /* ---------- 设备 ---------- */
  function renderDevices(){
    var d = DATA[rangeKey];
    var deg1 = d.device[0] * 3.6;
    var deg2 = (d.device[0] + d.device[1]) * 3.6;
    $('#donut').style.background =
      'conic-gradient(var(--pm-color-primary) 0deg ' + deg1 + 'deg, var(--pm-color-success) ' + deg1 + 'deg ' + deg2 + 'deg, var(--pm-color-warning) ' + deg2 + 'deg 360deg)';
    $('#deviceTotal').textContent = d.deviceTotal;
    $('#deviceList').innerHTML = DEVICE_NAMES.map(function(n, i){
      return '<div class="st-dev"><i style="background:' + n.color + '"></i><span>' + n.name + '</span><b>' + d.device[i] + '%</b></div>';
    }).join('');
  }

  /* ---------- 指标 ---------- */
  function renderStats(){
    var d = DATA[rangeKey];
    $('#statPv').innerHTML = d.pv + '<span class="st-stat__unit">次</span>';
    $('#statUv').innerHTML = d.uv + '<span class="st-stat__unit">人</span>';
    $('#statAvg').innerHTML = d.avg + '<span class="st-stat__unit">次</span>';
    $('#statStay').textContent = d.stay;
    $('#trendPv').textContent = d.pvTrend;
    $('#trendUv').textContent = d.uvTrend;
    $('#trendPv').classList.toggle('is-down', d.pvDown);
    $('#trendUv').classList.toggle('is-down', d.uvDown);
    $('#rangeTag').textContent = d.tag;
    var label = rangeKey === 'today' ? '今日' : rangeKey === 'week' ? '近 7 天' : rangeKey === 'month' ? '近 30 天' : '自定义区间';
    $('#deviceRange').textContent = label;
    $('#moduleRange').textContent = label;
  }

  /* ---------- 模块 / 排行 ---------- */
  function renderModules(){
    $('#moduleList').innerHTML = MODULES.map(function(m){
      return '<div class="st-mod__row">' +
        '<span class="st-mod__name" title="' + m.name + '">' + m.name + '</span>' +
        '<span class="st-mod__bar"><span class="st-mod__fill" style="width:' + m.pct + '%"></span></span>' +
        '<span class="st-mod__val">' + m.pct + '%</span>' +
      '</div>';
    }).join('');
  }
  function renderRank(){
    $('#rankBody').innerHTML = RANK.map(function(r, i){
      var down = r.trend.charAt(0) === '-';
      return '<tr>' +
        '<td><span class="st-rank__no ' + (i < 3 ? 'is-top' : '') + '">' + (i + 1) + '</span></td>' +
        '<td class="pm-line1" style="max-width:240px" title="' + r.name + '">' + r.name + '</td>' +
        '<td><span class="pm-tag pm-tag--sm">' + r.type + '</span></td>' +
        '<td style="font-variant-numeric:tabular-nums">' + r.pv + '</td>' +
        '<td style="color:' + (down ? 'var(--pm-color-danger)' : 'var(--pm-color-success)') + ';font-size:12px">' + r.trend + '</td>' +
      '</tr>';
    }).join('');
  }

  /* ---------- 明细 + IP 查询 ---------- */
  function renderDetail(keyword){
    keyword = (keyword || '').trim();
    var rows = DETAILS.filter(function(r){ return !keyword || r.ip.indexOf(keyword) > -1; });
    $('#detailCount').textContent = '共 ' + rows.length + ' 条';
    var body = $('#detailBody');
    if(!rows.length){
      body.innerHTML = '<tr><td colspan="7" class="pm-table__empty">未找到匹配的访问记录，请调整 IP 关键词</td></tr>';
      return;
    }
    body.innerHTML = rows.map(function(r){
      return '<tr>' +
        '<td class="pm-muted" style="font-variant-numeric:tabular-nums">' + r.time + '</td>' +
        '<td>' + r.uid + '</td>' +
        '<td style="font-variant-numeric:tabular-nums">' + r.ip + '</td>' +
        '<td><span class="pm-tag pm-tag--sm">' + r.device + '</span></td>' +
        '<td class="pm-line1" style="max-width:280px" title="' + r.module + '">' + r.module + '</td>' +
        '<td class="pm-muted">' + r.stay + '</td>' +
        '<td class="pm-muted">' + r.from + '</td>' +
      '</tr>';
    }).join('');
  }
  $('#ipSearch').addEventListener('input', function(){ renderDetail(this.value); });

  /* ---------- 时间范围 ---------- */
  $$('#rangeTabs .pm-tab').forEach(function(btn){
    btn.addEventListener('click', function(){
      $$('#rangeTabs .pm-tab').forEach(function(b){ b.classList.remove('is-active'); });
      btn.classList.add('is-active');
      var key = btn.dataset.range;
      if(key === 'custom'){
        $('#customRange').classList.add('is-open');
        return;
      }
      $('#customRange').classList.remove('is-open');
      rangeKey = key;
      renderAll();
      toast('已切换统计区间：' + DATA[key].tag.replace('统计区间：', ''));
    });
  });

  $('#applyRange').addEventListener('click', function(){
    rangeKey = 'custom';
    var dates = $$('#customRange input[type=date]');
    var start = dates[0].value;
    var end = dates[1].value;
    DATA.custom.tag = '统计区间：' + start + ' 至 ' + end;
    renderAll();
    toast('已按自定义时间段统计');
  });

  function renderAll(){
    renderStats();
    renderTrend();
    renderDevices();
    renderModules();
    renderRank();
  }

  $('#exportBtn').addEventListener('click', function(){ toast('访问统计报表已开始导出'); });
  $('#moreRank').addEventListener('click', function(){ toast('已展开全部资源访问排行（演示）'); });

  /* ---------- 初始化 ---------- */
  renderAll();
  renderDetail('');
})();
</script>
</body>
</html>
```
