# 04 · 考试随机组卷页

> 对应参数：`02. 发布考试支持自动随机组卷，并可设置试卷试题重复率`
> 页面文件：`examRandomPaper.html`（与本文件同目录）
> 页面类型：配置 / 表单页（L-06）
> 展示方式：全屏 100% 视图，无顶部导航栏与左侧功能栏

---

## 一、页面需求简述

本页解决"多套试卷随机组卷 + 重复率合规校验"的问题，把组卷参数与检测结果放在同一屏内，边配置边反馈。

| 参数要求 | 页面落点 |
|---|---|
| 发布考试支持自动随机组卷 | "自动随机组卷"方式卡片 + 题型 / 题量 / 抽题范围配置 |
| 组多套试卷 | 套数下拉：2 / 3 / 4 / 5 套，预览区按套数生成卷 1–N |
| 可设置重复率 0 / ≤50% / ≤80% | 三档预设卡片 + 自定义百分比 |
| 系统自动检测重复率是否达标 | 右侧检测面板：最高重复率环形图 + 两两试卷进度条 |
| 达标与否给出提示 | 绿色 / 红色提示条 + Toast，并在发布时阻断超标操作 |

**演示目标**：评审可切换 0% / 50% / 80%，观察检测由"未达标"变为"达标"，并调整套数查看检测项变化。

---

## 二、UI 主题规范

复用 `02.UI主题内容/skills/polymas-ui/assets/pm-ui.css`。

| 项目 | 规范 |
|---|---|
| 主色 | `--pm-color-primary` #1546f2，用于选中卡片、进度条、关键数字 |
| 状态色 | 达标 `--pm-color-success`；超标 `--pm-color-danger` + `--pm-color-warning` 进度 |
| 标题 | H1 40px / 700，单页唯一 |
| 卡片 | 选项卡 8px 圆角，选中蓝描边 + 3px 柔光 |
| 面板 | 12px 圆角、24px 内边距、白底 |
| 控件 | 按钮 / 输入 / 下拉 38px，小标签 24px |
| 步骤条 | 已完成绿色、进行中蓝色、未开始灰色 |
| 间距 | 主栅格 16px，组内 8 / 12px |
| 布局 | 内容区最大宽度 1680px 居中，页面内边距 24 / 28px，无顶栏与侧栏 |

---

## 三、页面布局结构

```
pm-page（全屏，无顶部导航与左侧功能栏）
├─ ex-head          标题 + 保存草稿 / 生成并发布
├─ ex-config
│  ├─ ex-steps      步骤条 + 考试基本信息摘要
│  └─ ex-main
│     ├─ 配置面板
│     │  ├─ 组卷方式（自动随机 / 手动）
│     │  ├─ 套数与重复率（2–5 套 + 0/50/80/自定义）
│     │  ├─ 题型与分值（单选 / 多选 / 判断，实时合计）
│     │  └─ 抽题范围（题库 + 章节多选）
│     └─ 检测面板（sticky）
│        ├─ 最高重复率环形图
│        ├─ 上限与达标提示条
│        ├─ 卷间重复率列表
│        └─ 重新检测
└─ 试卷预览
   ├─ 卷 1–N 选项卡
   ├─ 题量 / 满分 / 重复率三项摘要
   └─ 试题明细表
```

- 桌面端：步骤 190px + 配置自适应 + 检测 344px。
- `<1300px`：检测面板移至配置下方。
- `<992px`：隐藏步骤条，选项卡两列。

---

## 四、交互控件说明

| 控件 | 行为 |
|---|---|
| 套数下拉 | 2–5 套；同步生成卷选项卡与两两检测项 |
| 重复率卡片 | 0% / 50% / 80% / 自定义，选中即触发重新检测 |
| 自定义输入 | 0–100 整数，输入即时参与检测 |
| 题型题量 / 分值 | 输入即计算小计、总题量与单卷满分 |
| 章节 Chips | 多选切换抽题范围，更新检测（演示提示） |
| 环形图 | 展示当前最高重复率，超标时变红 |
| 检测提示条 | 达标绿色 / 未达标红色，并给出调整建议 |
| 重新检测 | 按钮进入 700ms 检测态，完成后 Toast 反馈 |
| 生成并发布 | 未达标时阻断并提示；达标时生成 N 套试卷 |
| 保存草稿 | Toast 反馈保存成功 |

检测口径：取任意两套试卷之间试题重复率的最大值，与上限比较；`最大值 ≤ 上限` 即达标。

---

## 五、HTML / CSS 代码

- 基础样式：`../02.UI主题内容/skills/polymas-ui/assets/pm-ui.css`
- 环形图使用 `conic-gradient`，进度条复用 `.pm-progress`
- 完整代码：
```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>考试随机组卷 · AI 教学中心</title>
<link rel="stylesheet" href="../02.UI主题内容/skills/polymas-ui/assets/pm-ui.css">
<style>
  /* 页面级样式（仅使用 pm- 设计变量） */
  /* 修正 pm-ui.css 中分页 .pm-page 与主容器同名造成的居中冲突 */
  main.pm-page{align-items:stretch;justify-content:flex-start;height:auto;min-width:0;width:100%;max-width:1680px;margin:0 auto;
    padding:24px 28px 28px;background:var(--pm-bg-page);border-radius:0;cursor:default;color:var(--pm-text-title)}

  .ex-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap}
  .ex-actions{display:flex;align-items:center;gap:12px}
  .ex-config{display:flex;gap:16px;margin-top:24px;align-items:flex-start}
  .ex-steps{width:190px;flex:none;background:#fff;border-radius:var(--pm-radius-xl);padding:20px 12px}
  .ex-step{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:var(--pm-radius-lg);
    font-size:13px;color:var(--pm-text-sub);margin-bottom:4px}
  .ex-step__num{width:22px;height:22px;flex:none;border-radius:50%;background:var(--pm-bg-profound);
    color:var(--pm-text-sub);display:grid;place-items:center;font-size:11px;font-weight:600}
  .ex-step.is-done{color:var(--pm-text-content)}
  .ex-step.is-done .ex-step__num{background:var(--pm-color-success-bg);color:var(--pm-color-success)}
  .ex-step.is-active{background:var(--pm-color-primary-bg);color:var(--pm-color-primary);font-weight:500}
  .ex-step.is-active .ex-step__num{background:var(--pm-color-primary);color:#fff}

  .ex-main{flex:1;min-width:0;display:grid;grid-template-columns:minmax(0,1fr) 344px;gap:16px;align-items:start}
  .ex-panel{background:#fff;border-radius:var(--pm-radius-xl);padding:24px}
  .ex-section + .ex-section{margin-top:24px;padding-top:24px;border-top:1px solid var(--pm-border-shallow)}
  .ex-section__head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}
  .ex-section__title{margin:0;font-size:15px;font-weight:600;color:var(--pm-text-title);display:flex;align-items:center;gap:8px}
  .ex-section__title::before{content:"";width:3px;height:14px;border-radius:2px;background:var(--pm-color-primary)}
  .ex-section__desc{font-size:12px;color:var(--pm-text-sub)}

  .ex-choices{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
  .ex-choice{position:relative;padding:12px;border:1px solid var(--pm-border-default);border-radius:var(--pm-radius-lg);
    background:#fff;text-align:left;cursor:pointer;transition:all var(--pm-transition)}
  .ex-choice:hover{border-color:var(--pm-color-primary-border)}
  .ex-choice.is-active{border-color:var(--pm-color-primary);background:var(--pm-color-primary-bg);
    box-shadow:0 0 0 3px rgba(21,70,242,.1)}
  .ex-choice__label{font-size:14px;font-weight:600;color:var(--pm-text-title);line-height:20px}
  .ex-choice.is-active .ex-choice__label{color:var(--pm-color-primary)}
  .ex-choice__desc{font-size:11px;line-height:16px;color:var(--pm-text-sub);margin-top:4px}
  .ex-choice__check{position:absolute;right:10px;top:10px;width:16px;height:16px;border-radius:50%;
    border:1px solid var(--pm-border-profound);display:grid;place-items:center;color:#fff}
  .ex-choice.is-active .ex-choice__check{background:var(--pm-color-primary);border-color:var(--pm-color-primary)}
  .ex-choice__check .pm-icon{width:10px;height:10px;opacity:0}
  .ex-choice.is-active .ex-choice__check .pm-icon{opacity:1}

  .ex-row{display:grid;grid-template-columns:1fr 120px 120px 90px;gap:12px;align-items:center;
    padding:12px 0;border-bottom:1px dashed var(--pm-border-default);font-size:13px}
  .ex-row:last-child{border-bottom:0}
  .ex-row--head{font-size:12px;color:var(--pm-text-sub);padding:0 0 8px;border-bottom:1px solid var(--pm-border-default)}
  .ex-row__type{display:flex;align-items:center;gap:8px;color:var(--pm-text-title)}
  .ex-row__type .pm-tag{flex:none}
  .ex-row .pm-input{height:34px;text-align:center}
  .ex-row__sum{text-align:right;font-weight:600;color:var(--pm-color-primary);font-variant-numeric:tabular-nums}
  .ex-total{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:14px;padding:12px 16px;
    border-radius:var(--pm-radius-lg);background:var(--pm-bg-shallow);font-size:13px;color:var(--pm-text-content)}
  .ex-total b{color:var(--pm-text-title);font-size:16px}

  .ex-chips{display:flex;flex-wrap:wrap;gap:8px}
  .ex-chip{height:30px;padding:0 12px;border:1px solid var(--pm-border-default);border-radius:var(--pm-radius-pill);
    background:#fff;color:var(--pm-text-content);font-size:12px;cursor:pointer;transition:all var(--pm-transition)}
  .ex-chip:hover{border-color:var(--pm-color-primary-border);color:var(--pm-color-primary)}
  .ex-chip.is-active{border-color:var(--pm-color-primary);background:var(--pm-color-primary-bg);
    color:var(--pm-color-primary);font-weight:500}

  /* 检测面板 */
  .ex-detect{position:sticky;top:16px}
  .ex-gauge{width:136px;height:136px;border-radius:50%;margin:8px auto 0;position:relative;
    display:grid;place-items:center;background:conic-gradient(var(--pm-color-primary) 0deg,var(--pm-color-primary) 0deg,var(--pm-bg-profound) 0deg)}
  .ex-gauge::before{content:"";position:absolute;inset:13px;border-radius:50%;background:#fff}
  .ex-gauge__inner{position:relative;text-align:center}
  .ex-gauge__value{font-size:30px;line-height:1.1;font-weight:700;color:var(--pm-text-title);font-variant-numeric:tabular-nums}
  .ex-gauge__value small{font-size:14px;font-weight:500;margin-left:1px}
  .ex-gauge__label{font-size:11px;color:var(--pm-text-sub);margin-top:4px}
  .ex-gauge.is-fail .ex-gauge__value{color:var(--pm-color-danger)}

  .ex-limit{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:14px;font-size:12px;color:var(--pm-text-sub)}
  .ex-limit b{color:var(--pm-text-title);font-weight:600}
  .ex-pairs{margin-top:16px;display:flex;flex-direction:column;gap:12px}
  .ex-pair__top{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;margin-bottom:6px}
  .ex-pair__name{color:var(--pm-text-content)}
  .ex-pair__val{font-variant-numeric:tabular-nums;color:var(--pm-text-sub)}
  .ex-pair__val.is-fail{color:var(--pm-color-danger);font-weight:600}

  .ex-note{font-size:11px;line-height:18px;color:var(--pm-text-sub);margin-top:12px}
  .ex-detect .pm-btn{width:100%;margin-top:14px}

  /* 预览 */
  .ex-preview{margin-top:16px}
  .ex-preview__stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:14px}
  .ex-mini{background:var(--pm-bg-shallow);border-radius:var(--pm-radius-lg);padding:12px 14px}
  .ex-mini__label{font-size:11px;color:var(--pm-text-sub)}
  .ex-mini__value{font-size:18px;font-weight:600;color:var(--pm-text-title);margin-top:2px;font-variant-numeric:tabular-nums}
  .ex-mini__value small{font-size:11px;font-weight:400;color:var(--pm-text-sub);margin-left:2px}

  .toast-wrap{position:fixed;left:50%;top:72px;z-index:2000;transform:translateX(-50%);opacity:0;transition:opacity .2s ease;pointer-events:none}
  .toast-wrap.is-open{opacity:1}

  @media(max-width:1300px){.ex-main{grid-template-columns:minmax(0,1fr)}.ex-detect{position:static}}
  @media(max-width:992px){
    .ex-steps{display:none}
    .ex-choices{grid-template-columns:repeat(2,1fr)}
    .ex-row{grid-template-columns:1fr 90px 90px 70px}
  }
  @media(max-width:768px){
    .ex-head{align-items:flex-start;flex-direction:column}
    .ex-preview__stats{grid-template-columns:1fr}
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
      <div class="ex-head">
        <div>
          <h1 class="pm-page__title">随机组卷配置</h1>
          <p class="pm-page__sub">发布考试时自动随机组卷，支持一次生成多套试卷，并设置试题重复率上限；系统实时检测并提示是否达标。</p>
        </div>
        <div class="ex-actions">
          <button class="pm-btn pm-btn--secondary pm-btn--pill" id="saveDraft">保存草稿</button>
          <button class="pm-btn pm-btn--primary pm-btn--pill" id="publishBtn">
            <svg class="pm-icon"><use href="#i-check"></use></svg>生成并发布试卷
          </button>
        </div>
      </div>

      <div class="ex-config">
        <!-- 步骤 -->
        <aside class="ex-steps">
          <div class="ex-step is-done"><span class="ex-step__num"><svg class="pm-icon" style="width:12px;height:12px"><use href="#i-check"></use></svg></span>基本信息</div>
          <div class="ex-step is-active"><span class="ex-step__num">2</span>组卷规则</div>
          <div class="ex-step"><span class="ex-step__num">3</span>试卷预览</div>
          <div style="margin-top:16px;padding:12px;border-radius:var(--pm-radius-lg);background:var(--pm-bg-shallow)">
            <div style="font-size:11px;color:var(--pm-text-sub);line-height:18px">考试名称</div>
            <div style="font-size:13px;color:var(--pm-text-title);margin-top:4px;font-weight:500">2026 秋季《基础护理学》期中考试</div>
            <div style="margin-top:8px"><span class="pm-tag pm-tag--primary pm-tag--sm">闭卷</span> <span class="pm-tag pm-tag--sm">90 分钟</span></div>
          </div>
        </aside>

        <div class="ex-main">
          <!-- 配置 -->
          <section class="ex-panel">
            <div class="ex-section" style="margin-top:0;padding-top:0;border-top:0">
              <div class="ex-section__head">
                <h2 class="ex-section__title">组卷方式</h2>
                <span class="pm-tag pm-tag--success pm-tag--sm">自动随机组卷</span>
              </div>
              <div class="ex-choices">
                <button class="ex-choice is-active">
                  <span class="ex-choice__check"><svg class="pm-icon"><use href="#i-check"></use></svg></span>
                  <span class="ex-choice__label">自动随机组卷</span>
                  <span class="ex-choice__desc">按题型结构从题库随机抽题</span>
                </button>
                <button class="ex-choice">
                  <span class="ex-choice__check"><svg class="pm-icon"><use href="#i-check"></use></svg></span>
                  <span class="ex-choice__label">手动选题</span>
                  <span class="ex-choice__desc">教师逐题挑选，不参与随机</span>
                </button>
              </div>
            </div>

            <div class="ex-section">
              <div class="ex-section__head">
                <h2 class="ex-section__title">试卷套数与重复率</h2>
                <span class="ex-section__desc">防止同一考场相邻考生试卷雷同</span>
              </div>
              <div class="pm-field" style="max-width:240px">
                <label class="pm-label">生成试卷套数</label>
                <div class="pm-select-wrap">
                  <select class="pm-select" id="paperCount">
                    <option value="2">2 套</option>
                    <option value="3" selected>3 套</option>
                    <option value="4">4 套</option>
                    <option value="5">5 套</option>
                  </select>
                  <svg class="pm-icon"><use href="#i-chevron"></use></svg>
                </div>
              </div>

              <label class="pm-label" style="margin:16px 0 8px;display:block">试卷间试题重复率上限</label>
              <div class="ex-choices" id="limitChoices">
                <button class="ex-choice" data-limit="0">
                  <span class="ex-choice__check"><svg class="pm-icon"><use href="#i-check"></use></svg></span>
                  <span class="ex-choice__label">0%</span>
                  <span class="ex-choice__desc">完全不允许重复</span>
                </button>
                <button class="ex-choice is-active" data-limit="50">
                  <span class="ex-choice__check"><svg class="pm-icon"><use href="#i-check"></use></svg></span>
                  <span class="ex-choice__label">不高于 50%</span>
                  <span class="ex-choice__desc">推荐，兼顾公平与题量</span>
                </button>
                <button class="ex-choice" data-limit="80">
                  <span class="ex-choice__check"><svg class="pm-icon"><use href="#i-check"></use></svg></span>
                  <span class="ex-choice__label">不高于 80%</span>
                  <span class="ex-choice__desc">适合题库题量有限时</span>
                </button>
                <button class="ex-choice" data-limit="custom">
                  <span class="ex-choice__check"><svg class="pm-icon"><use href="#i-check"></use></svg></span>
                  <span class="ex-choice__label">自定义</span>
                  <span class="ex-choice__desc">手动输入上限百分比</span>
                </button>
              </div>
              <div class="pm-field" id="customWrap" style="display:none;max-width:240px;margin-top:12px">
                <div class="pm-select-wrap" style="display:flex;gap:8px">
                  <input class="pm-input" type="number" id="customLimit" min="0" max="100" value="40" placeholder="请输入 0-100">
                  <span style="line-height:38px;color:var(--pm-text-sub)">%</span>
                </div>
                <span class="pm-help">输入 0-100 之间的整数，系统按该上限检测</span>
              </div>
            </div>

            <div class="ex-section">
              <div class="ex-section__head">
                <h2 class="ex-section__title">题型与分值结构</h2>
                <span class="ex-section__desc">单卷满分自动计算</span>
              </div>
              <div class="ex-row ex-row--head">
                <span>题型</span><span>题量</span><span>每题分值</span><span style="text-align:right">小计</span>
              </div>
              <div class="ex-row">
                <span class="ex-row__type"><span class="pm-tag pm-tag--primary pm-tag--sm">单选</span>单项选择题</span>
                <input class="pm-input" type="number" data-count="single" value="40" min="1">
                <input class="pm-input" type="number" data-score="single" value="1" min="1">
                <span class="ex-row__sum" data-sum="single">40 分</span>
              </div>
              <div class="ex-row">
                <span class="ex-row__type"><span class="pm-tag pm-tag--purple pm-tag--sm">多选</span>多项选择题</span>
                <input class="pm-input" type="number" data-count="multi" value="20" min="1">
                <input class="pm-input" type="number" data-score="multi" value="2" min="1">
                <span class="ex-row__sum" data-sum="multi">40 分</span>
              </div>
              <div class="ex-row">
                <span class="ex-row__type"><span class="pm-tag pm-tag--warning pm-tag--sm">判断</span>判断题</span>
                <input class="pm-input" type="number" data-count="judge" value="20" min="1">
                <input class="pm-input" type="number" data-score="judge" value="1" min="1">
                <span class="ex-row__sum" data-sum="judge">20 分</span>
              </div>
              <div class="ex-total">
                <span>共 <b id="totalCount">80</b> 题 · 单卷满分 <b id="totalScore">100</b> 分</span>
                <span class="pm-tag pm-tag--success pm-tag--sm">结构完整</span>
              </div>
            </div>

            <div class="ex-section">
              <div class="ex-section__head">
                <h2 class="ex-section__title">抽题范围</h2>
                <span class="ex-section__desc">范围越大，越容易满足低重复率</span>
              </div>
              <div class="pm-field" style="max-width:340px;margin-bottom:14px">
                <label class="pm-label">题库</label>
                <div class="pm-select-wrap">
                  <select class="pm-select">
                    <option>北海卫生学校 · 基础护理学题库（2,860 题）</option>
                    <option>急救护理题库（1,420 题）</option>
                  </select>
                  <svg class="pm-icon"><use href="#i-chevron"></use></svg>
                </div>
              </div>
              <label class="pm-label" style="margin-bottom:8px;display:block">章节范围（可多选）</label>
              <div class="ex-chips" id="chapters">
                <button class="ex-chip is-active">呼吸系统</button>
                <button class="ex-chip is-active">循环系统</button>
                <button class="ex-chip is-active">消化系统</button>
                <button class="ex-chip is-active">基础操作</button>
                <button class="ex-chip">急救护理</button>
                <button class="ex-chip">医院感染</button>
              </div>
              <div class="pm-alert pm-alert--info" style="margin-top:14px">
                <svg class="pm-icon"><use href="#i-spark"></use></svg>
                <span>系统按题型难度比例随机抽题，组卷完成后自动计算任意两套试卷的试题重复率，并与上限比对。</span>
              </div>
            </div>
          </section>

          <!-- 检测 -->
          <aside class="ex-panel ex-detect">
            <div class="pm-panel__head" style="margin-bottom:8px">
              <h2 class="pm-panel__title">重复率检测</h2>
              <span class="pm-tag pm-tag--primary pm-tag--sm">实时</span>
            </div>
            <div class="ex-gauge" id="gauge">
              <div class="ex-gauge__inner">
                <div class="ex-gauge__value" id="rateValue">41<small>%</small></div>
                <div class="ex-gauge__label">最高重复率</div>
              </div>
            </div>
            <div class="ex-limit">控制上限 <b id="limitText">≤ 50%</b></div>

            <div class="pm-alert pm-alert--success" id="detectAlert" style="margin-top:14px">
              <svg class="pm-icon"><use href="#i-check"></use></svg>
              <span id="detectText">检测达标：最高重复率 41%，未超过上限 50%。</span>
            </div>

            <div class="ex-pairs" id="pairs"></div>

            <button class="pm-btn pm-btn--secondary pm-btn--pill" id="detectBtn">
              <svg class="pm-icon"><use href="#i-spark"></use></svg>重新检测
            </button>
            <p class="ex-note">检测结果基于当前题库与章节范围模拟计算，仅用于页面演示。</p>
          </aside>
        </div>
      </div>

      <!-- 试卷预览 -->
      <section class="pm-panel ex-preview">
        <div class="pm-panel__head">
          <h2 class="pm-panel__title">试卷预览</h2>
          <div class="pm-tabs" id="paperTabs"></div>
        </div>
        <div class="ex-preview__stats">
          <div class="ex-mini">
            <div class="ex-mini__label">当前试卷题量</div>
            <div class="ex-mini__value" id="miniCount">80<small>题</small></div>
          </div>
          <div class="ex-mini">
            <div class="ex-mini__label">单卷满分</div>
            <div class="ex-mini__value" id="miniScore">100<small>分</small></div>
          </div>
          <div class="ex-mini">
            <div class="ex-mini__label">与其它卷最高重复率</div>
            <div class="ex-mini__value" id="miniRate">41<small>%</small></div>
          </div>
        </div>
        <table class="pm-table">
          <thead>
            <tr>
              <th style="width:70px">题号</th>
              <th style="width:90px">题型</th>
              <th>题干</th>
              <th style="width:150px">来源章节</th>
              <th style="width:70px">分值</th>
            </tr>
          </thead>
          <tbody id="previewBody"></tbody>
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
  var paperCount = 3;
  var selectedLimit = 50;
  var activePaper = 1;
  var rates = [38, 41, 35, 44, 39]; // 按试卷对依次取值
  var chapters = ['呼吸系统', '循环系统', '消化系统', '基础操作'];

  var banks = [
    '下列哪项属于上呼吸道感染最常见的病原体？',
    '为成人吸痰时，每次吸引时间应控制在多少秒以内？',
    '测量血压时，袖带下缘应位于肘窝上方多少厘米？',
    '患者发生气道异物梗阻且不能咳嗽时，首选急救方法是？',
    '正常成人安静状态下的呼吸频率为每分钟多少次？',
    '预防压疮最关键的措施是？',
    '下列哪项不是全身麻醉前的常规准备？',
    '为患者进行口腔护理时，应重点观察什么？',
    '静脉输液过程中出现空气栓塞，应立即采取的体位是？',
    '无菌操作中，取用无菌物品应使用？'
  ];

  var $ = function(s){ return document.querySelector(s); };
  var $$ = function(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); };

  function toast(msg){
    $('#toastText').textContent = msg;
    $('#toastWrap').classList.add('is-open');
    clearTimeout(toast._t);
    toast._t = setTimeout(function(){ $('#toastWrap').classList.remove('is-open'); }, 1800);
  }

  /* ---------- 组卷结构计算 ---------- */
  function updateStructure(){
    var kinds = ['single', 'multi', 'judge'];
    var totalCount = 0, totalScore = 0;
    kinds.forEach(function(k){
      var c = parseInt(document.querySelector('[data-count="' + k + '"]').value, 10) || 0;
      var s = parseInt(document.querySelector('[data-score="' + k + '"]').value, 10) || 0;
      var sum = c * s;
      document.querySelector('[data-sum="' + k + '"]').textContent = sum + ' 分';
      totalCount += c; totalScore += sum;
    });
    $('#totalCount').textContent = totalCount;
    $('#totalScore').textContent = totalScore;
    $('#miniCount').innerHTML = totalCount + '<small>题</small>';
    $('#miniScore').innerHTML = totalScore + '<small>分</small>';
  }
  $$('[data-count],[data-score]').forEach(function(inp){
    inp.addEventListener('input', updateStructure);
  });

  /* ---------- 重复率 ---------- */
  function limitValue(){
    if(selectedLimit === 'custom'){
      var v = parseInt($('#customLimit').value, 10);
      return isNaN(v) ? 0 : Math.max(0, Math.min(100, v));
    }
    return selectedLimit;
  }

  function pairList(){
    var arr = [];
    for(var i = 1; i <= paperCount; i++){
      for(var j = i + 1; j <= paperCount; j++){
        arr.push({ a: i, b: j });
      }
    }
    return arr;
  }

  function renderDetect(){
    var limit = limitValue();
    var pairs = pairList();
    var maxRate = 0;
    var box = $('#pairs');
    box.innerHTML = '';
    pairs.forEach(function(p, i){
      var rate = rates[i % rates.length];
      maxRate = Math.max(maxRate, rate);
      var fail = rate > limit;
      var div = document.createElement('div');
      div.innerHTML =
        '<div class="ex-pair__top">' +
          '<span class="ex-pair__name">卷' + p.a + ' ↔ 卷' + p.b + '</span>' +
          '<span class="ex-pair__val ' + (fail ? 'is-fail' : '') + '">' + rate + '%' + (fail ? ' · 超标' : '') + '</span>' +
        '</div>' +
        '<div class="pm-progress ' + (fail ? 'pm-progress--warning' : 'pm-progress--success') + '">' +
          '<div class="pm-progress__bar" style="width:' + rate + '%"></div>' +
        '</div>';
      box.appendChild(div);
    });

    var pass = maxRate <= limit;
    $('#rateValue').innerHTML = maxRate + '<small>%</small>';
    $('#limitText').textContent = '≤ ' + limit + '%';
    $('#miniRate').innerHTML = maxRate + '<small>%</small>';
    var gauge = $('#gauge');
    gauge.classList.toggle('is-fail', !pass);
    var color = pass ? 'var(--pm-color-primary)' : 'var(--pm-color-danger)';
    var deg = maxRate * 3.6;
    gauge.style.background = 'conic-gradient(' + color + ' 0deg, ' + color + ' ' + deg + 'deg, var(--pm-bg-profound) ' + deg + 'deg)';

    var alert = $('#detectAlert');
    alert.className = 'pm-alert ' + (pass ? 'pm-alert--success' : 'pm-alert--danger');
    alert.querySelector('use').setAttribute('href', pass ? '#i-check' : '#i-close');
    $('#detectText').textContent = pass
      ? '检测达标：最高重复率 ' + maxRate + '%，未超过上限 ' + limit + '%。'
      : '检测未达标：最高重复率 ' + maxRate + '%，超过上限 ' + limit + '%。建议扩大抽题范围或降低试卷套数。';

    renderTabs();
    renderPreview();
    return pass;
  }

  /* ---------- 试卷套数 / 上限 ---------- */
  $('#paperCount').addEventListener('change', function(){
    paperCount = parseInt(this.value, 10);
    if(activePaper > paperCount) activePaper = 1;
    renderDetect();
    toast('已调整为 ' + paperCount + ' 套试卷');
  });

  $$('#limitChoices .ex-choice').forEach(function(btn){
    btn.addEventListener('click', function(){
      $$('#limitChoices .ex-choice').forEach(function(b){ b.classList.remove('is-active'); });
      btn.classList.add('is-active');
      selectedLimit = btn.dataset.limit === 'custom' ? 'custom' : parseInt(btn.dataset.limit, 10);
      $('#customWrap').style.display = selectedLimit === 'custom' ? 'block' : 'none';
      renderDetect();
      toast('重复率上限已设为 ' + (selectedLimit === 'custom' ? $('#customLimit').value + '%' : selectedLimit + '%'));
    });
  });
  $('#customLimit').addEventListener('input', function(){
    if(selectedLimit === 'custom') renderDetect();
  });

  /* ---------- 章节 ---------- */
  $$('#chapters .ex-chip').forEach(function(chip){
    chip.addEventListener('click', function(){
      chip.classList.toggle('is-active');
      chapters = $$('#chapters .ex-chip.is-active').map(function(c){ return c.textContent; });
      renderDetect();
      toast('抽题范围：' + (chapters.length ? chapters.join('、') : '未选择章节'));
    });
  });

  /* ---------- 试卷预览 ---------- */
  function renderTabs(){
    var box = $('#paperTabs');
    box.innerHTML = '';
    for(var i = 1; i <= paperCount; i++){
      (function(n){
        var b = document.createElement('button');
        b.className = 'pm-tab' + (n === activePaper ? ' is-active' : '');
        b.textContent = '卷 ' + n;
        b.addEventListener('click', function(){ activePaper = n; renderTabs(); renderPreview(); });
        box.appendChild(b);
      })(i);
    }
  }

  function renderPreview(){
    var body = $('#previewBody');
    body.innerHTML = '';
    var offset = (activePaper - 1) * 2;
    var rows = [
      { no: '1', type: '单选', q: banks[offset % banks.length], ch: '呼吸系统', s: 1 },
      { no: '2', type: '单选', q: banks[(offset + 1) % banks.length], ch: '基础操作', s: 1 },
      { no: '3', type: '单选', q: banks[(offset + 2) % banks.length], ch: '循环系统', s: 1 },
      { no: '4', type: '多选', q: banks[(offset + 3) % banks.length], ch: '呼吸系统', s: 2 },
      { no: '5', type: '多选', q: banks[(offset + 4) % banks.length], ch: '消化系统', s: 2 },
      { no: '6', type: '判断', q: banks[(offset + 5) % banks.length], ch: '基础操作', s: 1 }
    ];
    rows.forEach(function(r){
      var tr = document.createElement('tr');
      tr.innerHTML =
        '<td class="pm-muted">' + r.no + '</td>' +
        '<td><span class="pm-tag ' + (r.type === '单选' ? 'pm-tag--primary' : r.type === '多选' ? 'pm-tag--purple' : 'pm-tag--warning') + ' pm-tag--sm">' + r.type + '</span></td>' +
        '<td class="pm-line1" style="max-width:520px" title="' + r.q + '">' + r.q + '</td>' +
        '<td class="pm-muted">' + r.ch + '</td>' +
        '<td>' + r.s + ' 分</td>';
      body.appendChild(tr);
    });
  }

  /* ---------- 检测 / 发布 ---------- */
  $('#detectBtn').addEventListener('click', function(){
    var btn = this;
    btn.disabled = true;
    btn.textContent = '检测中…';
    setTimeout(function(){
      btn.disabled = false;
      btn.innerHTML = '<svg class="pm-icon"><use href="#i-spark"></use></svg>重新检测';
      var pass = renderDetect();
      toast(pass ? '检测完成：组卷重复率达标' : '检测完成：重复率超出上限');
    }, 700);
  });

  $('#publishBtn').addEventListener('click', function(){
    var pass = renderDetect();
    if(!pass){
      toast('重复率未达标，请调整上限或抽题范围后再发布');
      return;
    }
    toast('已生成 ' + paperCount + ' 套试卷并保存为考试草稿');
  });
  $('#saveDraft').addEventListener('click', function(){ toast('组卷规则已保存为草稿'); });

  /* 组卷方式选择 */
  $$('.ex-choice').forEach(function(b){
    if(b.closest('#limitChoices')) return;
    b.addEventListener('click', function(){
      var group = b.parentNode.querySelectorAll('.ex-choice');
      Array.prototype.forEach.call(group, function(x){ x.classList.remove('is-active'); });
      b.classList.add('is-active');
    });
  });

  /* ---------- 初始化 ---------- */
  updateStructure();
  renderDetect();
})();
</script>
</body>
</html>
```
