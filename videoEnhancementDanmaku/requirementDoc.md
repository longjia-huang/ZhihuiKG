# 02 · 视频增强与弹幕页

> 对应参数：`01（1）. 支持视频中插入图片、插入知识点、插入批注、插入测验、导入字幕`
> 页面文件：`videoEnhancementDanmaku.html`（与本文件同目录）
> 页面类型：配置 / 播放器增强页（L-06 + 播放器工作台）
> 展示方式：全屏 100% 视图，无顶部导航栏与左侧功能栏
> 视频素材：../copdLectureVideo.mp4（30:13，640×360）

---

## 一、页面需求简述

本页解决"视频画面之外的富媒体承载"问题：在不破坏原视频的前提下，把图片、PPT、知识点、批注、字幕挂载到指定时间点，并提供弹幕互动能力。

| 参数要求 | 页面落点 |
|---|---|
| 任意时间点插入图片或 PPT | 工具条"插入图片 / 插入 PPT"，按当前播放时间落点 |
| 插入内容可在时间轴上随意拖动 | 时间轴彩色方块可拖拽，松手即更新素材时间 |
| PPT 可任意拖动位置 | 视频画布内 PPT 浮层支持指针拖拽，边界自动约束 |
| PPT 与视频窗口切换 | "PPT 窗口切换"按钮进入全屏讲解，支持"切回视频" |
| 支持弹幕功能 | 弹幕开关、输入框发送、画布内滚动弹幕 |
| 插入知识点、批注、字幕 | 工具条独立入口，素材库按类型筛选与管理 |
| 插入测验 | 工具条保留"插入测验"入口，跳转 01 页完成题目配置 |

**演示目标**：评审可拖动 PPT 浮层、拖动时间轴素材点、切换 PPT / 视频窗口，并发送一条弹幕。

---

## 二、UI 主题规范

复用 `02.UI主题内容/skills/polymas-ui/assets/pm-ui.css`，页面级样式仅做布局与动效补充。

| 项目 | 规范 |
|---|---|
| 主色 | `--pm-color-primary` #1546f2；素材类型用功能色区分 |
| 类型色 | PPT 紫 `--pm-color-purple`、图片绿 `--pm-color-success`、知识点蓝、批注橙 `--pm-color-warning` |
| 标题 | H1 40px / 700，单页唯一 |
| 面板 | 白色、12px 圆角、24px 内边距；卡片 8px 圆角 |
| 控件 | 按钮 / 输入 38px，小按钮 34px，Tab 胶囊 |
| 间距 | 16px 主栅格，8 / 12px 次级间距 |
| 布局 | 内容区最大宽度 1680px 居中，页面内边距 24 / 28px，无顶栏与侧栏 |
| 动效 | 弹幕 6–8s 线性滚动；过渡 200ms ease |
| 图标 | 复用 `icons.svg` 内联 symbol，禁止外部图标库 |

---

## 三、页面布局结构

```
pm-page（全屏，无顶部导航与左侧功能栏）
├─ en-head       标题 + 学生端预览 / 保存配置
├─ en-toolbar    插入图片、PPT、知识点、批注、字幕
├─ en-work
│  ├─ 左栏 en-panel
│  │  ├─ en-stage          视频画布（高度随视口收敛）
│  │  │  ├─ 视频信息层
│  │  │  ├─ en-float       可拖动 PPT 浮层
│  │  │  ├─ en-fullpp      PPT 全屏讲解层（覆盖）
│  │  │  ├─ en-dm          弹幕层
│  │  │  └─ en-subtitle    底部字幕
│  │  ├─ en-controls       播放键 + 时间轴（素材标记可拖）+ 时间码
│  │  └─ en-dmbar          弹幕开关 / 输入 / 发送 / PPT 切换
│  └─ 右栏 en-panel
│     ├─ 类型筛选 Tabs（全部 / PPT / 图片 / 知识点 / 批注 / 字幕）
│     ├─ 素材列表（图标、标题、时间、展示开关）
│     └─ 上传素材
└─ 插入内容清单 pm-table（时间点 / 类型 / 素材 / 展示方式 / 状态 / 操作）
```

- 桌面端：左画布自适应，右素材栏 348px。
- `<1200px`：单栏，素材栏下移。
- 弹幕、字幕、PPT 浮层均在 `en-stage` 内绝对定位，保证视频画面内不溢出。

---

## 四、交互控件说明

| 控件 | 行为 |
|---|---|
| 时间轴 | 点击定位播放时间；彩色方块按下后可左右拖动，实时改变素材时间 |
| 播放 / 暂停 | 时间码每 0.5s 推进，进度条同步 |
| PPT 浮层 | 按住拖动，自动限制在画布内；位置变更后 Toast 提示 |
| PPT 窗口切换 | 打开全屏 PPT 讲解层并暂停视频；"切回视频"恢复画布 |
| 弹幕开关 | 关闭后隐藏弹幕层并阻止发送 |
| 弹幕输入 / 发送 | 回车或按钮发送，40 字上限，弹幕从右向左滚动 |
| 类型 Tabs | 过滤右侧素材列表，并更新数量角标 |
| 素材展示开关 | 控制该素材是否在学生端展示，状态同步到底部清单 |
| 插入按钮 | 以当前播放时间为落点新增素材，时间轴即时出现标记 |
| 上传素材 | 打开上传入口（演示提示） |

---

## 五、HTML / CSS 代码

- 基础样式：`../02.UI主题内容/skills/polymas-ui/assets/pm-ui.css`
- 页面级 `<style>` 仅新增布局、PPT 浮层、弹幕动画，颜色全部引用 `--pm-*`
- 完整代码：
```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>视频增强与弹幕 · AI 教学中心</title>
<link rel="stylesheet" href="../02.UI主题内容/skills/polymas-ui/assets/pm-ui.css">
<style>
  /* 页面级样式（仅使用 pm- 设计变量） */
  /* 修正 pm-ui.css 中分页 .pm-page 与主容器同名造成的居中冲突 */
  main.pm-page{align-items:stretch;justify-content:flex-start;height:auto;min-width:0;width:100%;max-width:1680px;margin:0 auto;
    padding:24px 28px 28px;background:var(--pm-bg-page);border-radius:0;cursor:default;color:var(--pm-text-title)}

  .en-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:0}
  .en-actions{display:flex;align-items:center;gap:12px}
  .en-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:16px}
  .en-toolbar__right{margin-left:auto;display:flex;align-items:center;gap:8px;font-size:13px;color:var(--pm-text-sub)}

  .en-work{display:grid;grid-template-columns:minmax(0,1fr) 348px;gap:16px;margin-top:16px;align-items:start}
  .en-panel{background:var(--pm-bg-container);border-radius:var(--pm-radius-xl);padding:16px}

  /* 播放器 */
  .en-stage{position:relative;aspect-ratio:16/9;border-radius:var(--pm-radius-lg);overflow:hidden;
    background:var(--pm-text-title);color:#fff}
  .en-video{position:absolute;inset:0;z-index:0;width:100%;height:100%;object-fit:cover;background:var(--pm-text-title)}
  .en-stage__shade{position:absolute;inset:0;z-index:1;background:linear-gradient(135deg,rgba(10,30,80,.88),rgba(21,70,242,.5));
    transition:opacity .3s ease}
  .en-stage.has-started .en-stage__shade{opacity:0}
  .en-stage.has-started .en-stage__inner{opacity:0;pointer-events:none}
  .en-stage__inner{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;justify-content:center;padding:7% 8%;
    transition:opacity .3s ease}
  .en-stage__tag{position:relative;align-self:flex-start;height:24px;padding:0 10px;border-radius:var(--pm-radius-sm);
    background:rgba(255,255,255,.18);font-size:12px;line-height:24px;margin-bottom:14px}
  .en-stage__title{position:relative;margin:0;font-size:26px;line-height:36px;font-weight:600}
  .en-stage__desc{position:relative;margin:8px 0 0;font-size:13px;color:rgba(255,255,255,.78)}
  .en-stage__badge{position:absolute;left:24px;top:24px;z-index:3;display:flex;align-items:center;gap:6px;height:26px;
    padding:0 10px;border-radius:var(--pm-radius-pill);background:rgba(29,33,41,.42);font-size:12px}
  .en-stage__badge .pm-dot{background:var(--pm-color-success)}

  /* 可拖动 PPT 浮层 */
  .en-float{position:absolute;left:44%;top:20%;z-index:4;width:38%;min-width:180px;padding:10px 12px 12px;
    background:#fff;border-radius:var(--pm-radius-md);box-shadow:var(--pm-shadow-lg);color:var(--pm-text-title);
    cursor:move;user-select:none;touch-action:none;transition:box-shadow var(--pm-transition)}
  .en-float:hover{box-shadow:0 10px 40px rgba(29,33,41,.24)}
  .en-float__bar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;cursor:move}
  .en-float__name{font-size:11px;color:var(--pm-text-sub);display:flex;align-items:center;gap:4px}
  .en-float__name .pm-icon{width:12px;height:12px}
  .en-float__dots{display:flex;gap:3px}
  .en-float__dots i{width:5px;height:5px;border-radius:50%;background:var(--pm-bg-profound)}
  .en-float__title{font-size:13px;font-weight:600;margin:0 0 8px}
  .en-line{height:5px;border-radius:var(--pm-radius-pill);background:var(--pm-bg-sub);margin-bottom:6px}
  .en-line--w70{width:70%}
  .en-line--w45{width:45%}
  .en-float__chart{display:flex;align-items:flex-end;gap:6px;height:38px;margin-top:10px;padding:6px;border-radius:var(--pm-radius-sm);background:var(--pm-color-primary-bg)}
  .en-float__chart i{flex:1;border-radius:2px 2px 0 0;background:var(--pm-color-primary-border)}

  /* PPT 全屏切换 */
  .en-fullpp{position:absolute;inset:0;z-index:8;display:none;flex-direction:column;background:var(--pm-bg-container);color:var(--pm-text-title);padding:24px 28px}
  .en-fullpp.is-open{display:flex}
  .en-fullpp__head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
  .en-fullpp__title{font-size:18px;font-weight:600;margin:0}
  .en-fullpp__meta{font-size:12px;color:var(--pm-text-sub);margin:4px 0 0}
  .en-fullpp__body{flex:1;display:flex;flex-direction:column;justify-content:center;gap:10px;padding:8px 0}
  .en-fullpp__body .en-line{height:10px;background:var(--pm-bg-sub)}
  .en-fullpp__foot{display:flex;align-items:center;justify-content:space-between;font-size:12px;color:var(--pm-text-sub)}

  /* 弹幕 */
  .en-dm{position:absolute;inset:0;z-index:5;overflow:hidden;pointer-events:none}
  .en-dm__item{position:absolute;left:100%;white-space:nowrap;padding:2px 10px;border-radius:var(--pm-radius-pill);
    background:rgba(29,33,41,.34);font-size:13px;line-height:22px;color:#fff;will-change:transform;
    animation:dm-move linear forwards}
  @keyframes dm-move{from{transform:translateX(0)}to{transform:translateX(-1400px)}}
  .en-subtitle{position:absolute;left:50%;bottom:18px;z-index:4;transform:translateX(-50%);max-width:80%;
    padding:6px 14px;border-radius:var(--pm-radius-md);background:rgba(29,33,41,.55);font-size:13px;line-height:20px;
    color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

  /* 播放控制 */
  .en-controls{display:flex;align-items:center;gap:12px;margin-top:14px}
  .en-play{width:34px;height:34px;flex:none;border:0;border-radius:50%;background:var(--pm-color-primary-bg);
    color:var(--pm-color-primary);display:grid;place-items:center;cursor:pointer}
  .en-play:hover{background:var(--pm-color-primary-border)}
  .en-track{position:relative;flex:1;height:6px;border-radius:var(--pm-radius-pill);background:var(--pm-bg-profound);cursor:pointer}
  .en-track__played{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:inherit;background:var(--pm-color-primary)}
  .en-mark{position:absolute;top:50%;z-index:2;width:12px;height:12px;padding:0;border-radius:3px;border:2px solid #fff;
    transform:translate(-50%,-50%);cursor:grab;box-shadow:0 0 0 1px var(--pm-border-emphasis)}
  .en-mark:active{cursor:grabbing}
  .en-mark--ppt{background:var(--pm-color-purple)}
  .en-mark--image{background:var(--pm-color-success)}
  .en-mark--point{background:var(--pm-color-primary)}
  .en-mark--note{background:var(--pm-color-warning)}
  .en-time{flex:none;min-width:92px;text-align:right;font-size:12px;color:var(--pm-text-sub);font-variant-numeric:tabular-nums}

  /* 弹幕输入 */
  .en-dmbar{display:flex;align-items:center;gap:8px;margin-top:12px;padding:10px 12px;border-radius:var(--pm-radius-lg);background:var(--pm-bg-shallow)}
  .en-dmbar .pm-input{height:34px;background:#fff}
  .en-dmbar__switch{display:flex;align-items:center;gap:8px;flex:none;font-size:12px;color:var(--pm-text-sub)}

  /* 右侧素材面板 */
  .en-side__tabs{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0 4px}
  .en-tab{height:28px;padding:0 10px;border:1px solid var(--pm-border-default);border-radius:var(--pm-radius-pill);
    background:#fff;color:var(--pm-text-sub);font-size:12px;cursor:pointer;transition:all var(--pm-transition)}
  .en-tab:hover{border-color:var(--pm-color-primary-border);color:var(--pm-color-primary)}
  .en-tab.is-active{border-color:var(--pm-color-primary);background:var(--pm-color-primary-bg);color:var(--pm-color-primary);font-weight:500}
  .en-mat{display:flex;align-items:center;gap:10px;padding:10px 8px;border-radius:var(--pm-radius-lg)}
  .en-mat:hover{background:var(--pm-bg-shallow)}
  .en-mat__icon{width:34px;height:34px;flex:none;border-radius:var(--pm-radius-lg);display:grid;place-items:center;font-size:0}
  .en-mat__icon--ppt{background:var(--pm-color-purple-bg);color:var(--pm-color-purple)}
  .en-mat__icon--image{background:var(--pm-color-success-bg);color:var(--pm-color-success)}
  .en-mat__icon--point{background:var(--pm-color-primary-bg);color:var(--pm-color-primary)}
  .en-mat__icon--note{background:var(--pm-color-warning-bg);color:var(--pm-color-warning)}
  .en-mat__icon--subtitle{background:var(--pm-bg-sub);color:var(--pm-text-content)}
  .en-mat__main{flex:1;min-width:0}
  .en-mat__title{font-size:13px;line-height:20px;color:var(--pm-text-title);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .en-mat__meta{font-size:11px;line-height:16px;color:var(--pm-text-sub);margin-top:2px}
  .en-mat__time{flex:none;font-size:11px;color:var(--pm-color-primary);font-variant-numeric:tabular-nums}
  .en-empty{padding:24px 8px;text-align:center;font-size:12px;color:var(--pm-text-sub)}

  /* 清单表格 */
  .en-table{margin-top:16px}
  .en-type{display:inline-flex;align-items:center;gap:6px}
  .en-type__dot{width:8px;height:8px;border-radius:2px}
  .en-type__dot--ppt{background:var(--pm-color-purple)}
  .en-type__dot--image{background:var(--pm-color-success)}
  .en-type__dot--point{background:var(--pm-color-primary)}
  .en-type__dot--note{background:var(--pm-color-warning)}
  .en-type__dot--subtitle{background:var(--pm-text-sub)}

  .toast-wrap{position:fixed;left:50%;top:72px;z-index:2000;transform:translateX(-50%);opacity:0;transition:opacity .2s ease;pointer-events:none}
  .toast-wrap.is-open{opacity:1}

  @media(max-width:1200px){.en-work{grid-template-columns:minmax(0,1fr)}}
  @media(max-width:768px){
    .en-stage__title{font-size:19px;line-height:27px}
    .en-float{width:46%;left:36%;top:16%}
    .en-head{align-items:flex-start;flex-direction:column}
  }
  /* 100% 缩放下按视口高度收敛画面，保证首屏完整 */
  .en-stage{aspect-ratio:auto;height:clamp(340px,calc(100vh - 420px),600px)}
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
      <div class="en-head">
        <div>
          <h1 class="pm-page__title">视频增强与弹幕</h1>
          <p class="pm-page__sub">在视频任意时间点插入图片、PPT、知识点、批注与字幕；PPT 浮层可自由拖动并与视频窗口切换，学生观看时支持弹幕互动。</p>
        </div>
        <div class="en-actions">
          <button class="pm-btn pm-btn--secondary pm-btn--pill" id="previewBtn">学生端预览</button>
          <button class="pm-btn pm-btn--primary pm-btn--pill" id="saveBtn">
            <svg class="pm-icon"><use href="#i-check"></use></svg>保存配置
          </button>
        </div>
      </div>

      <div class="en-toolbar">
        <button class="pm-btn pm-btn--primary pm-btn--sm" data-add="image"><svg class="pm-icon"><use href="#i-plus"></use></svg>插入图片</button>
        <button class="pm-btn pm-btn--secondary pm-btn--sm" data-add="ppt"><svg class="pm-icon"><use href="#i-doc"></use></svg>插入 PPT</button>
        <button class="pm-btn pm-btn--secondary pm-btn--sm" data-add="point"><svg class="pm-icon"><use href="#i-spark"></use></svg>插入知识点</button>
        <button class="pm-btn pm-btn--secondary pm-btn--sm" data-add="note"><svg class="pm-icon"><use href="#i-chat"></use></svg>插入批注</button>
        <button class="pm-btn pm-btn--secondary pm-btn--sm" data-add="subtitle"><svg class="pm-icon"><use href="#i-upload"></use></svg>导入字幕</button>
        <a class="pm-btn pm-btn--secondary pm-btn--sm" href="../videoInteractiveQuiz/videoInteractiveQuiz.html"><svg class="pm-icon"><use href="#i-check"></use></svg>插入测验</a>
        <span class="pm-tag pm-tag--primary" style="margin-left:auto">时间轴素材 6 项</span>
      </div>

      <div class="en-work">
        <!-- 左：视频 + 浮层 + 弹幕 -->
        <section class="en-panel">
          <div class="en-stage" id="stage">
            <video class="en-video" id="lessonVideo" src="../copdLectureVideo.mp4" poster="../videoPoster.jpg" preload="metadata" playsinline></video>
            <div class="en-stage__shade"></div>
            <div class="en-stage__badge"><span class="pm-dot"></span>视频增强模式</div>
            <div class="en-stage__inner">
              <span class="en-stage__tag">第 3 讲 · 内科学</span>
              <h2 class="en-stage__title">阻塞性肺疾病（COPD）</h2>
              <p class="en-stage__desc">北海卫生学校 · 智慧课程中心 · 30:13</p>
            </div>

            <!-- 可拖动 PPT 浮层 -->
            <div class="en-float" id="pptFloat">
              <div class="en-float__bar">
                <span class="en-float__name"><svg class="pm-icon"><use href="#i-doc"></use></svg>气道解剖结构.pptx</span>
                <span class="en-float__dots"><i></i><i></i><i></i></span>
              </div>
              <p class="en-float__title">上气道解剖与生理功能</p>
              <div class="en-line"></div>
              <div class="en-line en-line--w70"></div>
              <div class="en-line en-line--w45"></div>
              <div class="en-float__chart"><i style="height:40%"></i><i style="height:70%"></i><i style="height:52%"></i><i style="height:88%"></i><i style="height:64%"></i></div>
            </div>

            <!-- PPT 全屏切换 -->
            <div class="en-fullpp" id="fullPpt">
              <div class="en-fullpp__head">
                <div>
                  <p class="en-fullpp__title">上气道解剖与生理功能</p>
                  <p class="en-fullpp__meta">气道解剖结构.pptx · 第 3 页 / 共 18 页</p>
                </div>
                <button class="pm-btn pm-btn--secondary pm-btn--sm" id="backVideoBtn">
                  <svg class="pm-icon"><use href="#i-play"></use></svg>切回视频
                </button>
              </div>
              <div class="en-fullpp__body">
                <div class="en-line" style="width:86%"></div>
                <div class="en-line" style="width:74%"></div>
                <div class="en-line" style="width:64%"></div>
                <div class="en-line" style="width:48%"></div>
              </div>
              <div class="en-fullpp__foot"><span>教师可在此页直接讲解，视频进度自动暂停</span><span>03 / 18</span></div>
            </div>

            <div class="en-dm" id="dmLayer"></div>
            <div class="en-subtitle" id="subtitle">吸痰前应评估患者的呼吸频率、血氧饱和度与痰液性状。</div>
          </div>

          <div class="en-controls">
            <button class="en-play" id="playBtn" title="播放 / 暂停"><svg class="pm-icon"><use href="#i-play"></use></svg></button>
            <div class="en-track" id="track">
              <div class="en-track__played" id="played"></div>
            </div>
            <span class="en-time" id="timeLabel">00:00 / 30:13</span>
          </div>

          <div class="en-dmbar">
            <span class="en-dmbar__switch">弹幕
              <button class="pm-switch is-on" id="dmSwitch" aria-label="弹幕开关"></button>
            </span>
            <input class="pm-input" id="dmInput" placeholder="发一条弹幕，和大家一起讨论…" maxlength="40">
            <button class="pm-btn pm-btn--primary pm-btn--sm" id="dmSend">发送</button>
            <button class="pm-btn pm-btn--secondary pm-btn--sm" id="pptToggle">PPT 窗口切换</button>
          </div>

          <div class="pm-alert pm-alert--info" style="margin-top:12px">
            <svg class="pm-icon"><use href="#i-spark"></use></svg>
            <span>拖动画布中的 PPT 浮层可自由摆放位置；时间轴上的彩色方块可拖动调整素材出现时间，原视频文件不会被修改。</span>
          </div>
        </section>

        <!-- 右：素材库 -->
        <aside class="en-panel">
          <div class="pm-panel__head" style="margin-bottom:0">
            <h2 class="pm-panel__title">嵌入素材</h2>
            <span class="pm-tag pm-tag--primary pm-tag--sm" id="matCount">6</span>
          </div>
          <div class="en-side__tabs" id="matTabs">
            <button class="en-tab is-active" data-tab="all">全部</button>
            <button class="en-tab" data-tab="ppt">PPT</button>
            <button class="en-tab" data-tab="image">图片</button>
            <button class="en-tab" data-tab="point">知识点</button>
            <button class="en-tab" data-tab="note">批注</button>
            <button class="en-tab" data-tab="subtitle">字幕</button>
          </div>
          <div id="matList"></div>
          <button class="pm-btn pm-btn--secondary pm-btn--pill" style="width:100%;margin-top:12px" id="uploadBtn">
            <svg class="pm-icon"><use href="#i-upload"></use></svg>上传素材
          </button>
        </aside>
      </div>

      <!-- 插入内容清单 -->
      <section class="pm-panel en-table">
        <div class="pm-panel__head">
          <h2 class="pm-panel__title">插入内容清单</h2>
          <span class="pm-muted" style="font-size:12px">同一视频可重复使用，素材按时间点挂载</span>
        </div>
        <table class="pm-table">
          <thead>
            <tr>
              <th style="width:90px">时间点</th>
              <th style="width:110px">类型</th>
              <th>素材内容</th>
              <th style="width:150px">展示方式</th>
              <th style="width:100px">状态</th>
              <th style="width:90px">操作</th>
            </tr>
          </thead>
          <tbody id="matTbody"></tbody>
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
  var video = document.getElementById('lessonVideo');
  var DURATION = 1813;
  var current = 0;
  var playing = false;
  var activeTab = 'all';
  var dmOn = true;
  var dmSeed = 0;

  var TYPES = {
    ppt:      { label: 'PPT',    icon: 'i-doc',    mode: '浮层 / 切换' },
    image:    { label: '图片',   icon: 'i-folder', mode: '浮层' },
    point:    { label: '知识点', icon: 'i-spark',  mode: '侧边卡片' },
    note:     { label: '批注',   icon: 'i-chat',   mode: '浮层' },
    subtitle: { label: '字幕',   icon: 'i-doc',    mode: '底部字幕' }
  };

  var materials = [
    { id: 1, type: 'ppt', time: 145, title: '气道解剖结构.pptx', mode: '浮层 / 切换', on: true },
    { id: 2, type: 'image', time: 400, title: '呼吸系统示意图.png', mode: '浮层', on: true },
    { id: 3, type: 'point', time: 690, title: '知识点：血氧饱和度判读', mode: '侧边卡片', on: true },
    { id: 4, type: 'note', time: 1000, title: '批注：注意吸引负压', mode: '浮层', on: true },
    { id: 5, type: 'subtitle', time: 0, title: '呼吸系统评估.srt', mode: '底部字幕', on: true },
    { id: 6, type: 'ppt', time: 1300, title: '吸痰操作流程.pptx', mode: '切换', on: false }
  ];

  var $ = function(s){ return document.querySelector(s); };
  var $$ = function(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); };
  function pad(n){ return n < 10 ? '0' + n : '' + n; }
  function fmt(s){ s = Math.max(0, Math.min(DURATION, Math.round(s))); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); }

  /* ---------- 播放 ---------- */
  function updateTime(){
    $('#played').style.width = (current / DURATION * 100) + '%';
    $('#timeLabel').textContent = fmt(current) + ' / ' + fmt(DURATION);
  }
  function setPlaying(on){
    if(on){
      var p = video.play();
      if(p && p.catch){ p.catch(function(){ showToast('请点击视频区域开始播放'); }); }
    } else {
      video.pause();
    }
  }
  function syncPlayIcon(){
    $('#playBtn').innerHTML = '<svg class="pm-icon"><use href="#i-' + (playing ? 'close' : 'play') + '"></use></svg>';
  }
  video.addEventListener('play', function(){
    playing = true;
    $('#stage').classList.add('has-started');
    syncPlayIcon();
  });
  video.addEventListener('pause', function(){ playing = false; syncPlayIcon(); });
  video.addEventListener('ended', function(){ playing = false; syncPlayIcon(); showToast('视频播放完毕'); });
  video.addEventListener('timeupdate', function(){
    current = video.currentTime;
    updateTime();
  });
  video.addEventListener('loadedmetadata', function(){
    DURATION = Math.round(video.duration) || DURATION;
    updateTime();
    try { video.currentTime = 0.2; } catch(e) {}
  });
  $('#stage').addEventListener('click', function(e){
    if(e.target.closest('.en-float') || e.target.closest('.en-fullpp') || e.target.closest('.en-dm')) return;
    setPlaying(video.paused);
  });
  $('#playBtn').addEventListener('click', function(e){ e.stopPropagation(); setPlaying(video.paused); });
  $('#track').addEventListener('click', function(e){
    var r = this.getBoundingClientRect();
    current = Math.max(0, Math.min(DURATION, (e.clientX - r.left) / r.width * DURATION));
    if(video.readyState >= 1){ try { video.currentTime = current; } catch(err) {} }
    updateTime();
  });

  /* ---------- 时间轴素材标记（可拖动） ---------- */
  function renderMarks(){
    $$('.en-mark').forEach(function(el){ el.remove(); });
    materials.filter(function(m){ return m.time > 0; }).forEach(function(m){
      var b = document.createElement('button');
      b.className = 'en-mark en-mark--' + m.type;
      b.style.left = (m.time / DURATION * 100) + '%';
      b.title = fmt(m.time) + ' · ' + TYPES[m.type].label + ' · ' + m.title;
      b.addEventListener('pointerdown', function(e){
        e.preventDefault();
        e.stopPropagation();
        var track = $('#track');
        var rect = track.getBoundingClientRect();
        var moved = false;
        function move(ev){
          var ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
          m.time = Math.round(ratio * DURATION);
          b.style.left = (ratio * 100) + '%';
          moved = true;
        }
        function up(){
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerup', up);
          if(moved){
            if(video.readyState >= 1){ try { video.currentTime = m.time; } catch(err) {} }
            renderList(); renderTable();
            showToast(TYPES[m.type].label + ' 已移动到 ' + fmt(m.time));
          }
        }
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
      });
      b.addEventListener('click', function(e){
        e.stopPropagation();
        current = m.time;
        if(video.readyState >= 1){ try { video.currentTime = m.time; } catch(err) {} }
        updateTime();
        showToast('已定位到 ' + TYPES[m.type].label + ' · ' + fmt(m.time));
      });
      $('#track').appendChild(b);
    });
  }

  /* ---------- 素材列表 ---------- */
  function renderList(){
    var box = $('#matList');
    var list = materials.filter(function(m){ return activeTab === 'all' || m.type === activeTab; });
    $('#matCount').textContent = list.length;
    if(!list.length){
      box.innerHTML = '<div class="en-empty">该类型下暂无素材，点击上方按钮插入</div>';
      return;
    }
    box.innerHTML = '';
    list.slice().sort(function(a,b){ return a.time - b.time; }).forEach(function(m){
      var row = document.createElement('div');
      row.className = 'en-mat';
      row.innerHTML =
        '<span class="en-mat__icon en-mat__icon--' + m.type + '"><svg class="pm-icon"><use href="#' + TYPES[m.type].icon + '"></use></svg></span>' +
        '<span class="en-mat__main">' +
          '<span class="en-mat__title pm-line1" title="' + m.title + '">' + m.title + '</span>' +
          '<span class="en-mat__meta">' + TYPES[m.type].label + ' · ' + m.mode + '</span>' +
        '</span>' +
        '<span class="en-mat__time">' + (m.time ? fmt(m.time) : '全程') + '</span>' +
        '<button class="pm-switch ' + (m.on ? 'is-on' : '') + '" data-mat-on="' + m.id + '" aria-label="显示开关"></button>';
      row.querySelector('[data-mat-on]').addEventListener('click', function(e){
        e.stopPropagation();
        m.on = !m.on;
        this.classList.toggle('is-on', m.on);
        renderTable();
        showToast(m.on ? '已开启展示' : '已关闭展示');
      });
      row.addEventListener('click', function(){
        if(m.time){ current = m.time; updateTime(); }
        showToast('已预览：' + m.title);
      });
      box.appendChild(row);
    });
  }

  function renderTable(){
    var tbody = $('#matTbody');
    tbody.innerHTML = '';
    materials.slice().sort(function(a,b){ return a.time - b.time; }).forEach(function(m){
      var tr = document.createElement('tr');
      tr.innerHTML =
        '<td><span style="font-variant-numeric:tabular-nums;color:var(--pm-color-primary);font-weight:500">' + (m.time ? fmt(m.time) : '全程') + '</span></td>' +
        '<td><span class="en-type"><i class="en-type__dot en-type__dot--' + m.type + '"></i>' + TYPES[m.type].label + '</span></td>' +
        '<td class="pm-line1" style="max-width:380px" title="' + m.title + '">' + m.title + '</td>' +
        '<td class="pm-muted">' + m.mode + '</td>' +
        '<td><span class="pm-tag ' + (m.on ? 'pm-tag--success' : '') + ' pm-tag--sm">' + (m.on ? '展示中' : '已隐藏') + '</span></td>' +
        '<td><button class="pm-btn pm-btn--text pm-btn--sm" data-locate="' + m.id + '">定位</button></td>';
      tr.querySelector('[data-locate]').addEventListener('click', function(){
        if(m.time){ current = m.time; updateTime(); }
        showToast('已定位到 ' + (m.time ? fmt(m.time) : '视频开头'));
      });
      tbody.appendChild(tr);
    });
  }

  /* ---------- 标签筛选 ---------- */
  $$('#matTabs .en-tab').forEach(function(btn){
    btn.addEventListener('click', function(){
      $$('#matTabs .en-tab').forEach(function(b){ b.classList.remove('is-active'); });
      btn.classList.add('is-active');
      activeTab = btn.dataset.tab;
      renderList();
    });
  });

  /* ---------- 插入素材 ---------- */
  var seq = 7;
  $$('[data-add]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var type = btn.dataset.add;
      var names = {
        ppt: '新增教学课件.pptx', image: '新增示意图.png', point: '知识点：呼吸评估要点',
        note: '批注：操作要点提醒', subtitle: '新增字幕.srt'
      };
      materials.push({
        id: seq++, type: type, time: Math.round(current), title: names[type],
        mode: type === 'point' ? '侧边卡片' : type === 'subtitle' ? '底部字幕' : '浮层', on: true
      });
      renderMarks(); renderList(); renderTable();
      showToast(TYPES[type].label + '已插入 ' + fmt(current));
    });
  });

  /* ---------- PPT 浮层拖动 ---------- */
  (function(){
    var el = $('#pptFloat');
    var stage = $('#stage');
    var dragging = false, sx = 0, sy = 0, ox = 0, oy = 0;
    el.addEventListener('pointerdown', function(e){
      if(e.target.tagName === 'BUTTON') return;
      dragging = true;
      var er = el.getBoundingClientRect();
      var sr = stage.getBoundingClientRect();
      ox = er.left - sr.left; oy = er.top - sr.top;
      sx = e.clientX; sy = e.clientY;
      el.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    el.addEventListener('pointermove', function(e){
      if(!dragging) return;
      var sr = stage.getBoundingClientRect();
      var er = el.getBoundingClientRect();
      var nx = ox + (e.clientX - sx);
      var ny = oy + (e.clientY - sy);
      nx = Math.max(8, Math.min(sr.width - er.width - 8, nx));
      ny = Math.max(8, Math.min(sr.height - er.height - 8, ny));
      el.style.left = nx + 'px';
      el.style.top = ny + 'px';
    });
    el.addEventListener('pointerup', function(){
      if(!dragging) return;
      dragging = false;
      showToast('PPT 浮层位置已更新');
    });
  })();

  $('#pptToggle').addEventListener('click', function(){
    var full = $('#fullPpt');
    var isOpen = full.classList.toggle('is-open');
    if(isOpen){ setPlaying(false); showToast('已切换为 PPT 讲解窗口'); }
    else { showToast('已切回视频窗口'); }
  });
  $('#backVideoBtn').addEventListener('click', function(){
    $('#fullPpt').classList.remove('is-open');
    showToast('已切回视频窗口');
  });

  /* ---------- 弹幕 ---------- */
  function addDanmaku(text){
    if(!dmOn){ showToast('弹幕已关闭，请先开启'); return; }
    var layer = $('#dmLayer');
    var item = document.createElement('span');
    item.className = 'en-dm__item';
    item.textContent = text;
    var tops = [12, 20, 28, 36, 12, 20, 28];
    item.style.top = tops[dmSeed % tops.length] + '%';
    item.style.animationDuration = (6 + (dmSeed % 3)) + 's';
    layer.appendChild(item);
    dmSeed++;
    setTimeout(function(){ if(item.parentNode) item.parentNode.removeChild(item); }, 10000);
  }

  $('#dmSwitch').addEventListener('click', function(){
    dmOn = !dmOn;
    this.classList.toggle('is-on', dmOn);
    $('#dmLayer').style.display = dmOn ? '' : 'none';
    showToast(dmOn ? '弹幕已开启' : '弹幕已关闭');
  });

  function sendDanmaku(){
    var input = $('#dmInput');
    var text = input.value.trim();
    if(!text){ showToast('请输入弹幕内容'); return; }
    if(text.length > 40){ showToast('弹幕最多 40 字'); return; }
    addDanmaku(text);
    input.value = '';
  }
  $('#dmSend').addEventListener('click', sendDanmaku);
  $('#dmInput').addEventListener('keydown', function(e){ if(e.key === 'Enter') sendDanmaku(); });

  /* ---------- Toast ---------- */
  var toastTimer = null;
  function showToast(msg){
    $('#toastText').textContent = msg;
    $('#toastWrap').classList.add('is-open');
    if(toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ $('#toastWrap').classList.remove('is-open'); }, 1800);
  }

  $('#saveBtn').addEventListener('click', function(){ showToast('视频增强配置已保存'); });
  $('#previewBtn').addEventListener('click', function(){ showToast('已切换到学生端预览视角'); });
  $('#uploadBtn').addEventListener('click', function(){ showToast('已打开素材上传面板（演示）'); });

  /* ---------- 初始化 ---------- */
  updateTime();
  if(video.readyState >= 1){
    DURATION = Math.round(video.duration) || DURATION;
    updateTime();
    try { video.currentTime = 0.2; } catch(e) {}
  }
  renderMarks();
  renderList();
  renderTable();
  ['这个浮层 PPT 好清晰', '老师，吸痰负压是多少？', '字幕可以调大一点吗', '已收藏，复习再看'].forEach(function(t, i){
    setTimeout(function(){ addDanmaku(t); }, i * 1200);
  });
})();
</script>
</body>
</html>
```
