# 03 · 视频虚拟剪辑页

> 对应参数：`01（2）. 支持视频的虚拟剪辑`
> 页面文件：`videoVirtualEditing.html`（与本文件同目录）
> 页面类型：配置 / 剪辑工作台（L-06）
> 展示方式：全屏 100% 视图，无顶部导航栏与左侧功能栏
> 视频素材：../copdLectureVideo.mp4（30:13，640×360）

---

## 一、页面需求简述

本页解决"长视频按课程要求截取片段"的问题，核心是双端时间点选取与非破坏性片段管理。

| 参数要求 | 页面落点 |
|---|---|
| 拖动视频起始点、终止点完成剪辑 | 双滑块时间轴，左右手柄分别控制开始 / 结束 |
| 也可手动输入时间点 | 起止时间输入框 + "应用时间点"，校验 mm:ss 与最小时长 |
| 不破坏教师原有视频 | 源视频标记"只读"，全程只记录时间区间；说明卡强调非破坏性 |
| 同一视频可重复多次剪辑 | 同一源视频下可生成多个片段，右侧列表独立管理 |
| 片段按课程要求成适当长度 | 实时展示片段时长（分/秒），生成时校验 ≥ 5 秒 |

**演示目标**：评审可拖动两个手柄、手动输入时间、预览选区、生成新片段并删除片段。

---

## 二、UI 主题规范

复用 `02.UI主题内容/skills/polymas-ui/assets/pm-ui.css`。

| 项目 | 规范 |
|---|---|
| 主色 | `--pm-color-primary` #1546f2，用于选区、主按钮、当前片段 |
| 成功色 | `--pm-color-success`，标记"原视频未被修改 / 只读" |
| 页面底 | `--pm-bg-page`，面板纯白 12px 圆角 |
| 标题 | H1 40px / 700，单页唯一 |
| 控件 | 输入 / 按钮 38px；时间输入 34px；胶囊按钮 |
| 时间轴 | 轨道 6px、手柄 18px 白底蓝描边，符合品牌控件语言 |
| 间距 | 4px 栅格：8 / 12 / 16 / 20 / 24 |
| 布局 | 内容区最大宽度 1680px 居中，页面内边距 24 / 28px，无顶栏与侧栏 |
| 危险操作 | 删除片段使用 `--pm-color-danger` 并二次确认 |

---

## 三、页面布局结构

```
pm-page（全屏，无顶部导航与左侧功能栏）
├─ vc-head            标题 + 重置选区 / 生成片段
├─ vc-work
│  ├─ 左栏 vc-panel
│  │  ├─ vc-stage       视频预览（高度随视口收敛），右上角片段区间，右下角时间码
│  │  ├─ vc-timeline    双滑块时间轴 + 选区高亮 + 刻度
│  │  ├─ vc-manual      起始 / 终止时间输入 + 应用
│  │  ├─ vc-duration    实时片段时长与区间
│  │  └─ vc-previewbar  预览当前片段
│  └─ 右栏 vc-panel
│     ├─ 源视频卡片（只读）
│     ├─ vc-clips       已生成片段列表（预览 / 删除）
│     └─ 复用提示
└─ vc-notes           非破坏性 / 可重复 / 精确到秒 三张说明卡
```

- 桌面端：左剪辑区自适应，右片段栏 380px。
- `<1200px`：单栏，片段列表下移，说明卡改单列。
- `<768px`：手动输入三列改单列。

---

## 四、交互控件说明

| 控件 | 行为 |
|---|---|
| 起始手柄 | 拖动实时更新选区；不允许晚于终止点前 5 秒 |
| 终止手柄 | 拖动实时更新选区；不允许早于起始点后 5 秒 |
| 起止时间输入 | 失焦校验 mm:ss；应用按钮统一生效并定位预览时间 |
| 片段时长 | 随选区实时计算，按"X 分 XX 秒"展示 |
| 预览当前片段 | 从起始点播放至终止点自动停止；再次点击暂停 |
| 生成片段 | 以当前选区新增片段，自动编号并加入列表 |
| 片段卡片 | 点击载入对应区间；预览按钮直接播放；删除按钮二次确认 |
| 重置选区 | 恢复为完整视频 00:00 - 30:13 |
| 删除确认弹窗 | 遮罩 / 取消 / ESC 关闭；确认后从列表移除，不影响源视频 |

---

## 五、HTML / CSS 代码

- 基础样式：`../02.UI主题内容/skills/polymas-ui/assets/pm-ui.css`
- 双滑块使用原生 `input[type=range]` 叠加，不引入第三方组件
- 完整代码：
```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>视频虚拟剪辑 · AI 教学中心</title>
<link rel="stylesheet" href="../02.UI主题内容/skills/polymas-ui/assets/pm-ui.css">
<style>
  /* 页面级样式（仅使用 pm- 设计变量） */
  /* 修正 pm-ui.css 中分页 .pm-page 与主容器同名造成的居中冲突 */
  main.pm-page{align-items:stretch;justify-content:flex-start;height:auto;min-width:0;width:100%;max-width:1680px;margin:0 auto;
    padding:24px 28px 28px;background:var(--pm-bg-page);border-radius:0;cursor:default;color:var(--pm-text-title)}

  .vc-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:0}
  .vc-actions{display:flex;align-items:center;gap:12px}
  .vc-work{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:16px;margin-top:20px;align-items:start}
  .vc-panel{background:var(--pm-bg-container);border-radius:var(--pm-radius-xl);padding:20px}

  /* 预览 */
  .vc-stage{position:relative;aspect-ratio:16/9;border-radius:var(--pm-radius-lg);overflow:hidden;
    background:var(--pm-text-title);color:#fff}
  .vc-video{position:absolute;inset:0;z-index:0;width:100%;height:100%;object-fit:cover;background:var(--pm-text-title)}
  .vc-stage__shade{position:absolute;inset:0;z-index:1;background:linear-gradient(135deg,rgba(10,30,80,.88),rgba(21,70,242,.5));
    transition:opacity .3s ease}
  .vc-stage.has-started .vc-stage__shade{opacity:0}
  .vc-stage.has-started .vc-stage__inner{opacity:0;pointer-events:none}
  .vc-stage__inner{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;justify-content:center;padding:6% 8%;
    transition:opacity .3s ease}
  .vc-stage__tag{align-self:flex-start;height:24px;padding:0 10px;border-radius:var(--pm-radius-sm);
    background:rgba(255,255,255,.18);font-size:12px;line-height:24px;margin-bottom:12px}
  .vc-stage__title{margin:0;font-size:24px;line-height:34px;font-weight:600}
  .vc-stage__desc{margin:8px 0 0;font-size:13px;color:rgba(255,255,255,.78)}
  .vc-stage__clock{position:absolute;right:18px;bottom:16px;z-index:3;padding:4px 10px;border-radius:var(--pm-radius-pill);
    background:rgba(29,33,41,.42);font-size:12px;font-variant-numeric:tabular-nums}
  .vc-stage__trim{position:absolute;left:18px;top:16px;z-index:3;display:flex;align-items:center;gap:6px;padding:4px 10px;
    border-radius:var(--pm-radius-pill);background:rgba(29,33,41,.42);font-size:12px}

  /* 双滑块时间轴 */
  .vc-timeline{margin-top:20px}
  .vc-timeline__head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px}
  .vc-timeline__name{font-size:13px;color:var(--pm-text-content);display:flex;align-items:center;gap:6px}
  .vc-timeline__name .pm-icon{width:15px;height:15px;color:var(--pm-text-sub)}
  .vc-range{position:relative;height:36px;margin-top:4px}
  .vc-rail{position:absolute;left:0;right:0;top:15px;height:6px;border-radius:var(--pm-radius-pill);background:var(--pm-bg-profound)}
  .vc-sel{position:absolute;top:15px;height:6px;border-radius:var(--pm-radius-pill);background:var(--pm-color-primary)}
  .vc-sel::before,.vc-sel::after{content:"";position:absolute;top:50%;width:2px;height:16px;background:var(--pm-color-primary);
    transform:translateY(-50%);border-radius:2px}
  .vc-sel::before{left:0}
  .vc-sel::after{right:0}
  .vc-range input[type=range]{position:absolute;left:0;top:0;width:100%;height:36px;margin:0;background:transparent;
    -webkit-appearance:none;appearance:none;pointer-events:none;outline:none}
  .vc-range input[type=range]::-webkit-slider-runnable-track{height:36px;background:transparent}
  .vc-range input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:18px;height:18px;
    margin-top:9px;border-radius:50%;background:#fff;border:3px solid var(--pm-color-primary);cursor:grab;
    pointer-events:auto;box-shadow:0 1px 4px rgba(29,33,41,.2)}
  .vc-range input[type=range]::-webkit-slider-thumb:active{cursor:grabbing;border-color:var(--pm-color-primary-hover)}
  .vc-range input[type=range]::-moz-range-track{height:36px;background:transparent;border:0}
  .vc-range input[type=range]::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:#fff;
    border:3px solid var(--pm-color-primary);cursor:grab;pointer-events:auto}
  .vc-ticks{display:flex;justify-content:space-between;margin-top:2px;font-size:11px;color:var(--pm-text-sub);
    font-variant-numeric:tabular-nums}

  /* 手动输入 */
  .vc-manual{display:grid;grid-template-columns:1fr 1fr auto;gap:12px;align-items:end;margin-top:16px;
    padding:16px;border-radius:var(--pm-radius-lg);background:var(--pm-bg-shallow)}
  .vc-manual .pm-label{font-size:12px;margin-bottom:6px}
  .vc-manual .pm-input{height:34px;background:#fff}
  .vc-duration{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:16px;padding:12px 16px;
    border-radius:var(--pm-radius-lg);background:var(--pm-color-primary-bg)}
  .vc-duration__label{font-size:13px;color:var(--pm-color-primary-deep)}
  .vc-duration__value{font-size:20px;font-weight:700;color:var(--pm-color-primary);font-variant-numeric:tabular-nums;line-height:1.2}
  .vc-duration__value small{font-size:12px;font-weight:400;color:var(--pm-text-sub);margin-left:4px}

  .vc-previewbar{display:flex;align-items:center;gap:12px;margin-top:16px}
  .vc-previewbar .pm-btn{flex:none}
  .vc-previewbar__hint{font-size:12px;color:var(--pm-text-sub);line-height:18px}

  /* 右侧片段 */
  .vc-source{display:flex;align-items:center;gap:12px;padding:12px;border-radius:var(--pm-radius-lg);background:var(--pm-bg-shallow)}
  .vc-source__cover{width:64px;height:40px;flex:none;border-radius:var(--pm-radius-md);
    background:linear-gradient(135deg,var(--pm-color-primary-dark),var(--pm-color-primary));
    display:grid;place-items:center;color:#fff}
  .vc-source__cover .pm-icon{width:18px;height:18px}
  .vc-source__main{flex:1;min-width:0}
  .vc-source__name{font-size:13px;color:var(--pm-text-title);font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .vc-source__meta{font-size:11px;color:var(--pm-text-sub);margin-top:2px}

  .vc-clips{display:flex;flex-direction:column;gap:10px;margin-top:12px;max-height:430px;overflow:auto}
  .vc-clip{position:relative;padding:12px 14px;border:1px solid var(--pm-border-default);border-radius:var(--pm-radius-lg);cursor:pointer;
    transition:border-color var(--pm-transition),background-color var(--pm-transition)}
  .vc-clip:hover{border-color:var(--pm-color-primary-border);background:var(--pm-bg-shallow)}
  .vc-clip.is-active{border-color:var(--pm-color-primary);background:var(--pm-color-primary-bg)}
  .vc-clip__head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}
  .vc-clip__title{font-size:13px;font-weight:500;color:var(--pm-text-title);margin:0 0 8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .vc-clip__range{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--pm-text-sub);font-variant-numeric:tabular-nums}
  .vc-clip__range b{color:var(--pm-text-title);font-weight:500}
  .vc-clip__dur{margin-left:auto;color:var(--pm-color-primary);font-weight:500}
  .vc-clip__foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px;padding-top:10px;
    border-top:1px dashed var(--pm-border-default)}
  .vc-clip__use{font-size:11px;color:var(--pm-text-sub)}

  /* 说明卡 */
  .vc-notes{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:16px}
  .vc-note{background:var(--pm-bg-container);border-radius:var(--pm-radius-xl);padding:20px;display:flex;gap:12px}
  .vc-note__icon{width:38px;height:38px;flex:none;border-radius:var(--pm-radius-lg);display:grid;place-items:center;
    background:var(--pm-color-primary-bg);color:var(--pm-color-primary)}
  .vc-note__title{font-size:14px;font-weight:500;margin:0 0 4px}
  .vc-note__desc{font-size:12px;line-height:20px;color:var(--pm-text-sub);margin:0}

  .toast-wrap{position:fixed;left:50%;top:72px;z-index:2000;transform:translateX(-50%);opacity:0;transition:opacity .2s ease;pointer-events:none}
  .toast-wrap.is-open{opacity:1}

  @media(max-width:1200px){
    .vc-work{grid-template-columns:minmax(0,1fr)}
    .vc-notes{grid-template-columns:1fr}
  }
  @media(max-width:768px){
    .vc-manual{grid-template-columns:1fr}
    .vc-head{align-items:flex-start;flex-direction:column}
    .vc-stage__title{font-size:18px;line-height:26px}
  }
  /* 100% 缩放下按视口高度收敛画面，保证首屏完整 */
  .vc-stage{aspect-ratio:auto;height:clamp(340px,calc(100vh - 500px),540px)}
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
      <div class="vc-head">
        <div>
          <h1 class="pm-page__title">视频虚拟剪辑</h1>
          <p class="pm-page__sub">拖动起始点与终止点即可完成在线剪辑，也可手动输入时间点；不改动原始视频，同一视频可反复剪出不同片段。</p>
        </div>
        <div class="vc-actions">
          <button class="pm-btn pm-btn--secondary pm-btn--pill" id="resetBtn">重置选区</button>
          <button class="pm-btn pm-btn--primary pm-btn--pill" id="createBtn">
            <svg class="pm-icon"><use href="#i-plus"></use></svg>生成片段
          </button>
        </div>
      </div>

      <div class="vc-work">
        <!-- 左：预览 + 时间轴 -->
        <section class="vc-panel">
          <div class="vc-stage" id="stage">
            <video class="vc-video" id="lessonVideo" src="../copdLectureVideo.mp4" poster="../videoPoster.jpg" preload="metadata" playsinline></video>
            <div class="vc-stage__shade"></div>
            <div class="vc-stage__inner">
              <span class="vc-stage__tag">源视频 · 第 3 讲</span>
              <h2 class="vc-stage__title">阻塞性肺疾病（COPD）</h2>
              <p class="vc-stage__desc">北海卫生学校 · 内科学课程 · 30:13</p>
            </div>
            <span class="vc-stage__trim">
              <svg class="pm-icon" style="width:14px;height:14px"><use href="#i-play"></use></svg>
              片段预览 <b id="stageRange">00:30 - 04:00</b>
            </span>
            <span class="vc-stage__clock" id="stageClock">00:30 / 04:00</span>
          </div>

          <div class="vc-timeline">
            <div class="vc-timeline__head">
              <span class="vc-timeline__name">
                <svg class="pm-icon"><use href="#i-play"></use></svg>
                剪辑时间轴 · 原视频 30:13
              </span>
              <span class="pm-tag pm-tag--success pm-tag--sm">
                <span class="pm-dot"></span>原视频未被修改
              </span>
            </div>

            <div class="vc-range">
              <div class="vc-rail"></div>
              <div class="vc-sel" id="sel"></div>
              <input type="range" id="startRange" min="0" max="1813" value="30" aria-label="起始点">
              <input type="range" id="endRange" min="0" max="1813" value="240" aria-label="终止点">
            </div>
            <div class="vc-ticks">
              <span>00:00</span><span>07:33</span><span>15:06</span><span>22:39</span><span>30:13</span>
            </div>
          </div>

          <div class="vc-manual">
            <div>
              <label class="pm-label">起始时间点</label>
              <input class="pm-input" id="startInput" value="00:30" placeholder="mm:ss">
            </div>
            <div>
              <label class="pm-label">终止时间点</label>
              <input class="pm-input" id="endInput" value="04:00" placeholder="mm:ss">
            </div>
            <button class="pm-btn pm-btn--secondary" id="applyInput">应用时间点</button>
          </div>

          <div class="vc-duration">
            <div>
              <div class="vc-duration__label">当前片段时长</div>
              <div class="vc-duration__value" id="durationText">3<small>分</small>30<small>秒</small></div>
            </div>
            <div style="text-align:right">
              <div class="vc-duration__label">片段区间</div>
              <div style="font-size:13px;color:var(--pm-text-title);font-variant-numeric:tabular-nums;margin-top:2px" id="rangeText">00:30 - 04:00</div>
            </div>
          </div>

          <div class="vc-previewbar">
            <button class="pm-btn pm-btn--primary pm-btn--pill" id="previewBtn">
              <svg class="pm-icon"><use href="#i-play"></use></svg>
              <span id="previewLabel">预览当前片段</span>
            </button>
            <span class="vc-previewbar__hint">预览只播放选区范围，到达终止点自动停止；不产生新文件，也不影响原视频。</span>
          </div>
        </section>

        <!-- 右：片段列表 -->
        <aside class="vc-panel">
          <div class="pm-panel__head" style="margin-bottom:12px">
            <h2 class="pm-panel__title">已生成片段</h2>
            <span class="pm-tag pm-tag--primary pm-tag--sm" id="clipCount">3 个</span>
          </div>

          <div class="vc-source">
            <span class="vc-source__cover"><svg class="pm-icon"><use href="#i-play"></use></svg></span>
            <span class="vc-source__main">
              <span class="vc-source__name">copdLectureVideo.mp4</span>
              <span class="vc-source__meta">30:13 · 133 MB · 原始文件</span>
            </span>
            <span class="pm-tag pm-tag--success pm-tag--sm">只读</span>
          </div>

          <div class="vc-clips" id="clipList"></div>

          <div class="pm-alert pm-alert--info" style="margin-top:14px">
            <svg class="pm-icon"><use href="#i-spark"></use></svg>
            <span>同一源视频可生成多个片段，分别用于不同课程章节，互不影响。</span>
          </div>
        </aside>
      </div>

      <!-- 说明 -->
      <div class="vc-notes">
        <div class="vc-note">
          <span class="vc-note__icon"><svg class="pm-icon"><use href="#i-archive"></use></svg></span>
          <div>
            <p class="vc-note__title">非破坏性剪辑</p>
            <p class="vc-note__desc">只记录起止时间点，不转码、不切割源文件，原视频始终保持完整。</p>
          </div>
        </div>
        <div class="vc-note">
          <span class="vc-note__icon"><svg class="pm-icon"><use href="#i-spark"></use></svg></span>
          <div>
            <p class="vc-note__title">可重复复用</p>
            <p class="vc-note__desc">同一视频可剪出多个时间段片段，分别挂载到不同课程与章节。</p>
          </div>
        </div>
        <div class="vc-note">
          <span class="vc-note__icon"><svg class="pm-icon"><use href="#i-settings"></use></svg></span>
          <div>
            <p class="vc-note__title">精确到秒</p>
            <p class="vc-note__desc">拖动滑块或手动输入 mm:ss，片段时长实时计算，支持随时调整。</p>
          </div>
        </div>
      </div>
    </main>
  </div>
</div>

<!-- 删除确认 -->
<div class="pm-mask" id="delDialog">
  <div class="pm-dialog" style="width:420px" role="dialog" aria-modal="true" aria-label="删除片段">
    <div class="pm-dialog__head">
      <span class="pm-dialog__title">删除片段</span>
      <button class="pm-icon-btn" data-close-del><svg class="pm-icon"><use href="#i-close"></use></svg></button>
    </div>
    <div class="pm-dialog__body">
      <p style="margin:0">确定删除 <b id="delName">片段</b> 吗？删除后不影响原始视频，但该片段将从课程引用中移除。</p>
    </div>
    <div class="pm-dialog__foot">
      <button class="pm-btn pm-btn--ghost" data-close-del>取消</button>
      <button class="pm-btn pm-btn--danger" id="delConfirm">删除片段</button>
    </div>
  </div>
</div>

<div class="toast-wrap" id="toastWrap">
  <div class="pm-toast"><svg class="pm-icon"><use href="#i-check"></use></svg><span id="toastText">操作成功</span></div>
</div>

<script>
(function(){
  'use strict';
  var video = document.getElementById('lessonVideo');
  var DURATION = 1813;
  var start = 30, end = 240;
  var current = 30;
  var previewing = false;
  var activeClip = 1;
  var seq = 4;
  var pendingDelete = null;

  var clips = [
    { id: 1, name: '阻塞性肺疾病 · 概念与病因', start: 30, end: 240, used: '《内科学》呼吸系统章节' },
    { id: 2, name: 'COPD 临床表现与检查', start: 600, end: 900, used: '《内科学》实训单元' },
    { id: 3, name: 'COPD 治疗与护理要点', start: 1150, end: 1450, used: '《临床护理》第 5 章' }
  ];

  var $ = function(s){ return document.querySelector(s); };
  var $$ = function(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); };
  function pad(n){ return n < 10 ? '0' + n : '' + n; }
  function fmt(s){ s = Math.max(0, Math.min(DURATION, Math.round(s))); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); }
  function parse(str){
    var m = String(str).trim().match(/^(\d{1,2}):(\d{2})$/);
    if(!m) return null;
    var sec = parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
    return sec <= DURATION ? sec : null;
  }
  function fmtDur(sec){
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return (m < 10 ? '0' + m : m) + ':' + pad(s);
  }

  function syncUI(){
    var left = start / DURATION * 100;
    var width = (end - start) / DURATION * 100;
    var sel = $('#sel');
    sel.style.left = left + '%';
    sel.style.width = width + '%';
    $('#startRange').value = start;
    $('#endRange').value = end;
    $('#startInput').value = fmt(start);
    $('#endInput').value = fmt(end);
    $('#stageRange').textContent = fmt(start) + ' - ' + fmt(end);
    $('#stageClock').textContent = fmt(current) + ' / ' + fmt(end);
    $('#rangeText').textContent = fmt(start) + ' - ' + fmt(end);
    var sec = end - start;
    $('#durationText').innerHTML = Math.floor(sec / 60) + '<small>分</small>' + pad(sec % 60) + '<small>秒</small>';
  }

  function seekVideo(t){
    current = Math.max(0, Math.min(DURATION, t));
    if(video.readyState >= 1){ try { video.currentTime = current; } catch(e) {} }
    syncUI();
  }

  function clampStart(v){
    start = Math.max(0, Math.min(v, end - 5));
    if(current < start) current = start;
    syncUI();
    if(!previewing) seekVideo(start);
  }
  function clampEnd(v){
    end = Math.min(DURATION, Math.max(v, start + 5));
    if(current > end) current = end;
    syncUI();
    if(!previewing) seekVideo(start);
  }

  $('#startRange').addEventListener('input', function(){ clampStart(parseInt(this.value, 10)); });
  $('#endRange').addEventListener('input', function(){ clampEnd(parseInt(this.value, 10)); });

  $('#startInput').addEventListener('change', function(){
    var v = parse(this.value);
    if(v === null){ showToast('起始时间格式应为 mm:ss'); this.value = fmt(start); return; }
    if(v >= end - 4){ showToast('起始点需比终止点至少早 5 秒'); this.value = fmt(start); return; }
    start = v; if(current < start) current = start;
    syncUI();
    if(!previewing) seekVideo(start);
  });
  $('#endInput').addEventListener('change', function(){
    var v = parse(this.value);
    if(v === null){ showToast('终止时间格式应为 mm:ss'); this.value = fmt(end); return; }
    if(v <= start + 4){ showToast('终止点需比起始点至少晚 5 秒'); this.value = fmt(end); return; }
    end = v; if(current > end) current = end;
    syncUI();
    if(!previewing) seekVideo(start);
  });
  $('#applyInput').addEventListener('click', function(){
    var s = parse($('#startInput').value);
    var e = parse($('#endInput').value);
    if(s === null || e === null){ showToast('请输入 mm:ss 格式的时间点'); return; }
    if(e - s < 5){ showToast('片段时长至少 5 秒'); return; }
    start = s; end = e; current = s;
    syncUI();
    if(!previewing) seekVideo(s);
    showToast('已应用手动输入的时间点');
  });

  /* ---------- 片段列表 ---------- */
  function renderClips(){
    var box = $('#clipList');
    box.innerHTML = '';
    $('#clipCount').textContent = clips.length + ' 个';
    clips.slice().sort(function(a,b){ return a.start - b.start; }).forEach(function(c, i){
      var div = document.createElement('div');
      div.className = 'vc-clip' + (c.id === activeClip ? ' is-active' : '');
      div.innerHTML =
        '<div class="vc-clip__head">' +
          '<span class="pm-tag pm-tag--primary pm-tag--sm">片段 ' + pad(i + 1) + '</span>' +
          '<span class="vc-clip__dur">' + fmtDur(c.end - c.start) + '</span>' +
        '</div>' +
        '<p class="vc-clip__title" title="' + c.name + '">' + c.name + '</p>' +
        '<div class="vc-clip__range"><b>' + fmt(c.start) + '</b> - <b>' + fmt(c.end) + '</b></div>' +
        '<div class="vc-clip__foot">' +
          '<span class="vc-clip__use pm-line1">' + c.used + '</span>' +
          '<span style="display:flex;gap:2px;flex:none">' +
            '<button class="pm-btn pm-btn--text pm-btn--sm" data-use="' + c.id + '">预览</button>' +
            '<button class="pm-btn pm-btn--text pm-btn--sm" data-del="' + c.id + '" style="color:var(--pm-color-danger)">删除</button>' +
          '</span>' +
        '</div>';
      div.addEventListener('click', function(e){
        if(e.target.closest('button')) return;
        activeClip = c.id;
        start = c.start; end = c.end; current = c.start;
        syncUI(); renderClips(); seekVideo(c.start);
        showToast('已载入片段区间 ' + fmt(c.start) + ' - ' + fmt(c.end));
      });
      var useBtn = div.querySelector('[data-use]');
      useBtn.addEventListener('click', function(e){
        e.stopPropagation();
        activeClip = c.id;
        start = c.start; end = c.end; current = c.start;
        syncUI(); renderClips();
        playPreview();
      });
      var delBtn = div.querySelector('[data-del]');
      delBtn.addEventListener('click', function(e){
        e.stopPropagation();
        pendingDelete = c;
        $('#delName').textContent = c.name;
        $('#delDialog').classList.add('is-open');
      });
      box.appendChild(div);
    });
  }

  /* ---------- 播放预览 ---------- */
  function playPreview(){
    stopPreview();
    current = start;
    previewing = true;
    $('#previewLabel').textContent = '暂停预览';
    if(video.readyState >= 1){ try { video.currentTime = start; } catch(e) {} }
    syncUI();
    var p = video.play();
    if(p && p.catch){ p.catch(function(){ showToast('请点击视频区域开始播放'); }); }
  }
  function stopPreview(){
    previewing = false;
    video.pause();
    $('#previewLabel').textContent = '预览当前片段';
  }
  video.addEventListener('play', function(){ $('#stage').classList.add('has-started'); });
  video.addEventListener('timeupdate', function(){
    if(!previewing) return;
    current = video.currentTime;
    syncUI();
    if(current >= end - 0.15){
      current = end;
      syncUI();
      stopPreview();
      showToast('片段预览结束');
    }
  });
  video.addEventListener('loadedmetadata', function(){
    DURATION = Math.round(video.duration) || DURATION;
    $('#startRange').max = DURATION;
    $('#endRange').max = DURATION;
    var ticks = $$('.vc-ticks span');
    [0, 0.25, 0.5, 0.75, 1].forEach(function(r, i){
      if(ticks[i]) ticks[i].textContent = fmt(DURATION * r);
    });
    syncUI();
    try { video.currentTime = start; } catch(e) {}
  });
  $('#previewBtn').addEventListener('click', function(){
    if(previewing){ stopPreview(); showToast('已暂停片段预览'); }
    else { playPreview(); showToast('开始预览 ' + fmt(start) + ' - ' + fmt(end)); }
  });

  /* ---------- 生成片段 ---------- */
  $('#createBtn').addEventListener('click', function(){
    if(end - start < 5){ showToast('片段时长至少 5 秒'); return; }
    var name = '阻塞性肺疾病 · 片段 ' + clips.length + 1;
    var c = { id: seq++, name: name, start: start, end: end, used: '未引用 · 可挂载课程' };
    clips.push(c);
    activeClip = c.id;
    renderClips();
    showToast('已生成片段 ' + fmt(start) + ' - ' + fmt(end));
  });

  $('#resetBtn').addEventListener('click', function(){
    start = 0; end = DURATION; current = 0;
    stopPreview();
    syncUI();
    seekVideo(0);
    showToast('已重置为完整视频区间');
  });

  /* ---------- 删除确认 ---------- */
  function closeDel(){ $('#delDialog').classList.remove('is-open'); pendingDelete = null; }
  $$('[data-close-del]').forEach(function(b){ b.addEventListener('click', closeDel); });
  $('#delDialog').addEventListener('click', function(e){ if(e.target === this) closeDel(); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeDel(); });
  $('#delConfirm').addEventListener('click', function(){
    if(!pendingDelete) return;
    var name = pendingDelete.name;
    clips = clips.filter(function(c){ return c.id !== pendingDelete.id; });
    closeDel();
    renderClips();
    showToast('已删除 ' + name);
  });

  /* ---------- Toast ---------- */
  var toastTimer = null;
  function showToast(msg){
    $('#toastText').textContent = msg;
    $('#toastWrap').classList.add('is-open');
    if(toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ $('#toastWrap').classList.remove('is-open'); }, 1800);
  }

  /* ---------- 初始化 ---------- */
  syncUI();
  renderClips();
  if(video.readyState >= 1){
    DURATION = Math.round(video.duration) || DURATION;
    syncUI();
    try { video.currentTime = start; } catch(e) {}
  }
})();
</script>
</body>
</html>
```
