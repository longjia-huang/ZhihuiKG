# 05 · 人脸识别认证页

> 对应参数：`03. 具体参数：※（评审项1）人脸识别 —— 学生课程学习过程需人脸识别，通过认证才可学习`
> 页面文件：`faceRecognitionAuth.html`（与本文件同目录）
> 页面类型：学生端认证 / 学习前置页（L-04 变体）
> 展示方式：全屏 100% 视图，无顶部导航栏与左侧功能栏
> 视频素材：../copdLectureVideo.mp4（30:13，640×360）

---

## 一、页面需求简述

本页把"认证前置"做成明确的学习门槛：未认证时课程画面锁定，认证通过后自动解锁并可开始学习，同时保留认证记录与隐私说明，便于评审核验。

| 参数要求 | 页面落点 |
|---|---|
| 课程学习过程需进行人脸识别 | 右侧认证卡片：摄像头取景、活体检测、人脸比对三步 |
| 通过认证才可学习课程内容 | 左侧课程画面锁定遮罩，认证通过后自动移除 |
| 认证过程可感知 | 扫描线动画、三步状态、百分比进度条 |
| 认证结果可追溯 | 底部"最近认证记录"表（通过 / 未通过） |
| 学习过程持续核验 | 提示"2 小时有效、每 15 分钟随机复检"，并在学习状态条呈现 |

**演示目标**：点击"开始人脸识别"，约 3 秒完成三步认证，课程解锁；再点击"开始学习课程"观察进度增长。

---

## 二、UI 主题规范

复用 `02.UI主题内容/skills/polymas-ui/assets/pm-ui.css`。

| 项目 | 规范 |
|---|---|
| 主色 | `--pm-color-primary` #1546f2，用于认证主按钮、步骤进行态 |
| 成功色 | `--pm-color-success`，扫描线、认证通过、已完成步骤 |
| 警示色 | `--pm-color-warning`，评审项标签、等待状态点 |
| 标题 | H1 40px / 700，单页唯一 |
| 面板 | 白色 12px 圆角；课程画面 8px 圆角 |
| 控件 | 主按钮 40px（lg），普通按钮 38px，小按钮 34px |
| 间距 | 16px 栅格，卡内 12 / 16px |
| 布局 | 内容区最大宽度 1680px 居中，页面内边距 24 / 28px，无顶栏与侧栏 |
| 动效 | 扫描线 1.4s 往复；状态点 1s 闪烁；过渡 200ms |

---

## 三、页面布局结构

```
pm-page（全屏，无顶部导航与左侧功能栏）
├─ fc-head          标题 + "评审项 1 · 人脸识别"标签
├─ fc-work
│  ├─ 左栏 fc-panel
│  │  ├─ fc-stage       课程画面（高度随视口收敛，含锁屏遮罩 / 解锁播放）
│  │  ├─ fc-course      课程名称、讲次、学习进度条
│  │  └─ pm-alert       认证有效期与复检说明
│  └─ 右栏 fc-panel fc-card
│     ├─ 摄像头取景区（人脸轮廓、虚线取景框、扫描线）
│     ├─ 三步认证状态（活体检测 / 人脸比对 / 认证完成）
│     ├─ 认证进度条
│     ├─ 开始认证 / 开始学习 / 重新识别
│     └─ 隐私提示
└─ fc-lower
   ├─ 最近认证记录表（时间 / 课程 / 方式 / 结果）
   └─ 认证与隐私说明（加密存储 / 本人核验 / 合规使用）
```

- 桌面端：左课程自适应，右认证卡 400px 且 sticky。
- `<1200px`：认证卡下移，不再吸顶。
- `<768px`：课程信息换行，进度条独占一行。

---

## 四、交互控件说明

| 控件 | 行为 |
|---|---|
| 开始人脸识别 | 启动扫描动画，进度 0→100%，依次切换三步状态 |
| 活体检测 / 人脸比对比对 | 进度 34% / 67% 时自动切换为进行中、已完成 |
| 认证完成 | 摄像头显示对勾，课程锁屏解除，写入一条认证记录 |
| 开始学习课程 | 认证后出现，播放状态切换，学习进度按秒增长 |
| 重新识别 | 重置认证状态并自动重新发起识别 |
| 课程播放按钮 | 仅认证解锁后可见，控制学习模拟进度 |
| 课程锁屏遮罩 | 未认证时覆盖画面，提示"完成人脸识别后开始学习" |
| 认证记录 | 表格展示历史结果，通过绿色 / 未通过红色标签 |

说明：演示环境以定时器模拟活体检测与人脸比对，不调用真实摄像头，避免浏览器权限阻塞评审。

---

## 五、HTML / CSS 代码

- 基础样式：`../02.UI主题内容/skills/polymas-ui/assets/pm-ui.css`
- 页面级样式仅新增取景框、扫描动画、锁屏遮罩
- 完整代码：
```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>人脸识别认证 · AI 教学中心</title>
<link rel="stylesheet" href="../02.UI主题内容/skills/polymas-ui/assets/pm-ui.css">
<style>
  /* 页面级样式（仅使用 pm- 设计变量） */
  /* 修正 pm-ui.css 中分页 .pm-page 与主容器同名造成的居中冲突 */
  main.pm-page{align-items:stretch;justify-content:flex-start;height:auto;min-width:0;width:100%;max-width:1680px;margin:0 auto;
    padding:24px 28px 28px;background:var(--pm-bg-page);border-radius:0;cursor:default;color:var(--pm-text-title)}

  .fc-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:0}
  .fc-work{display:grid;grid-template-columns:minmax(0,1fr) 400px;gap:16px;margin-top:20px;align-items:start}
  .fc-panel{background:#fff;border-radius:var(--pm-radius-xl);padding:20px}

  /* 课程视频锁屏 */
  .fc-stage{position:relative;aspect-ratio:16/9;border-radius:var(--pm-radius-lg);overflow:hidden;
    background:var(--pm-text-title);color:#fff}
  .fc-video{position:absolute;inset:0;z-index:0;width:100%;height:100%;object-fit:cover;background:var(--pm-text-title);
    transition:filter .3s ease,opacity .3s ease}
  .fc-stage.is-locked .fc-video{filter:blur(2px);opacity:.72}
  .fc-stage__shade{position:absolute;inset:0;z-index:1;background:linear-gradient(135deg,rgba(10,30,80,.86),rgba(21,70,242,.5));
    transition:opacity .3s ease}
  .fc-stage.has-started .fc-stage__shade{opacity:0}
  .fc-stage.has-started .fc-stage__inner{opacity:0;pointer-events:none}
  .fc-stage__inner{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;justify-content:center;padding:7% 8%;
    transition:filter .3s ease,opacity .3s ease}
  .fc-stage.is-locked .fc-stage__inner{filter:blur(3px);opacity:.62}
  .fc-stage__tag{align-self:flex-start;height:24px;padding:0 10px;border-radius:var(--pm-radius-sm);
    background:rgba(255,255,255,.18);font-size:12px;line-height:24px;margin-bottom:12px}
  .fc-stage__title{margin:0;font-size:25px;line-height:35px;font-weight:600}
  .fc-stage__desc{margin:8px 0 0;font-size:13px;color:rgba(255,255,255,.78)}
  .fc-stage__lock{position:absolute;inset:0;z-index:3;display:none;flex-direction:column;align-items:center;justify-content:center;
    text-align:center;background:rgba(29,33,41,.42);padding:24px}
  .fc-stage.is-locked .fc-stage__lock{display:flex}
  .fc-lock__icon{width:56px;height:56px;border-radius:50%;display:grid;place-items:center;margin-bottom:14px;
    background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.32)}
  .fc-lock__icon .pm-icon{width:26px;height:26px}
  .fc-lock__title{margin:0;font-size:16px;font-weight:600}
  .fc-lock__desc{margin:6px 0 0;font-size:12px;color:rgba(255,255,255,.78)}
  .fc-stage__play{position:absolute;right:24px;bottom:20px;z-index:4;width:48px;height:48px;border:0;border-radius:50%;
    background:rgba(255,255,255,.92);color:var(--pm-color-primary);display:grid;place-items:center;cursor:pointer;
    box-shadow:var(--pm-shadow-md);transition:transform var(--pm-transition)}
  .fc-stage__play:hover{transform:scale(1.06)}
  .fc-stage.is-locked .fc-stage__play{display:none}
  .fc-stage__badge{position:absolute;left:20px;bottom:20px;z-index:4;display:none;align-items:center;gap:6px;
    padding:5px 12px;border-radius:var(--pm-radius-pill);background:rgba(255,255,255,.18);font-size:12px}
  .fc-stage.is-ok .fc-stage__badge{display:flex}

  .fc-course{display:flex;align-items:center;gap:16px;margin-top:16px}
  .fc-course__main{flex:1;min-width:0}
  .fc-course__name{font-size:14px;font-weight:500;margin:0 0 6px}
  .fc-course__meta{font-size:12px;color:var(--pm-text-sub)}
  .fc-course__progress{width:180px;flex:none}
  .fc-course__progress .pm-progress{margin-top:6px}

  /* 认证卡片 */
  .fc-card{position:sticky;top:16px}
  .fc-card__head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}
  .fc-card__title{margin:0;font-size:17px;font-weight:600;display:flex;align-items:center;gap:8px}
  .fc-card__title .pm-icon{color:var(--pm-color-primary)}

  .fc-camera{position:relative;height:240px;border-radius:var(--pm-radius-xl);overflow:hidden;
    background:linear-gradient(160deg,var(--pm-text-title),var(--pm-color-primary-dark) 60%,var(--pm-color-primary-dark));
    color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center}
  .fc-cam-video{position:absolute;inset:0;z-index:0;width:100%;height:100%;object-fit:cover;background:#0b1220;
    transform:scaleX(-1);opacity:0;transition:opacity .3s ease}
  .fc-camera.has-stream .fc-cam-video{opacity:1}
  .fc-camera.has-stream .fc-face{display:none}
  .fc-camera.has-stream .fc-camera__oval{border-color:rgba(255,255,255,.62);border-style:solid}
  .fc-camera.has-stream .fc-camera__hint{text-shadow:0 1px 4px rgba(0,0,0,.65)}
  .fc-camera__oval{position:absolute;left:50%;top:46%;width:128px;height:160px;transform:translate(-50%,-50%);
    border:2px dashed rgba(255,255,255,.34);border-radius:50%;z-index:1}
  .fc-face{width:96px;height:96px;color:rgba(255,255,255,.5);position:relative;z-index:1;margin-top:8px}
  .fc-face svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round}
  .fc-scan{position:absolute;left:12%;right:12%;top:20%;height:2px;background:var(--pm-color-success);z-index:2;
    box-shadow:0 0 12px var(--pm-color-success);opacity:0;border-radius:2px}
  .fc-camera.is-scanning .fc-scan{opacity:1;animation:fc-scan 1.4s ease-in-out infinite}
  @keyframes fc-scan{0%,100%{top:22%}50%{top:72%}}
  .fc-camera__hint{position:absolute;left:0;right:0;bottom:18px;text-align:center;font-size:12px;color:rgba(255,255,255,.74);z-index:3}
  .fc-camera__status{position:absolute;left:50%;top:14px;transform:translateX(-50%);z-index:3;display:flex;align-items:center;gap:6px;
    padding:4px 12px;border-radius:var(--pm-radius-pill);background:rgba(255,255,255,.14);font-size:11px;white-space:nowrap}
  .fc-camera__status .pm-dot{background:var(--pm-color-warning)}
  .fc-camera.is-scanning .fc-camera__status .pm-dot{background:var(--pm-color-success);animation:fc-blink 1s infinite}
  @keyframes fc-blink{50%{opacity:.25}}
  .fc-camera.is-ok{border:1px solid var(--pm-color-success-border)}
  .fc-camera.is-ok .fc-camera__status .pm-dot{background:var(--pm-color-success)}
  .fc-camera__check{display:none;width:64px;height:64px;border-radius:50%;background:var(--pm-color-success);
    color:#fff;place-items:center;position:relative;z-index:4}
  .fc-camera__check .pm-icon{width:30px;height:30px}
  .fc-camera.is-ok .fc-camera__check{display:grid}
  .fc-camera.is-ok .fc-cam-video{opacity:.5}
  .fc-camera.is-ok .fc-face,.fc-camera.is-ok .fc-camera__oval{display:none}

  .fc-cam-badge .pm-dot{background:var(--pm-color-success)}
  .fc-cam-badge.is-off{background:var(--pm-color-warning-bg);color:var(--pm-color-warning)}
  .fc-cam-badge.is-off .pm-dot{background:var(--pm-color-warning)}

  .fc-steps{display:flex;flex-direction:column;gap:2px;margin:16px 0 12px}
  .fc-step{display:flex;align-items:center;gap:10px;padding:6px 0;font-size:13px;color:var(--pm-text-sub)}
  .fc-step__dot{width:20px;height:20px;flex:none;border-radius:50%;background:var(--pm-bg-sub);color:var(--pm-text-sub);
    display:grid;place-items:center;font-size:10px;font-weight:600;transition:all var(--pm-transition)}
  .fc-step__dot .pm-icon{width:11px;height:11px;display:none}
  .fc-step.is-active{color:var(--pm-color-primary);font-weight:500}
  .fc-step.is-active .fc-step__dot{background:var(--pm-color-primary);color:#fff}
  .fc-step.is-done{color:var(--pm-text-content)}
  .fc-step.is-done .fc-step__dot{background:var(--pm-color-success-bg);color:var(--pm-color-success)}
  .fc-step.is-done .fc-step__dot .pm-icon{display:block}
  .fc-step__state{margin-left:auto;font-size:11px;color:var(--pm-text-sub)}
  .fc-step.is-done .fc-step__state{color:var(--pm-color-success)}
  .fc-step.is-active .fc-step__state{color:var(--pm-color-primary)}

  .fc-progressline{margin:4px 0 16px}
  .fc-progressline__top{display:flex;align-items:center;justify-content:space-between;font-size:11px;color:var(--pm-text-sub);margin-bottom:6px}

  .fc-card .pm-btn--primary{width:100%}
  .fc-retry{width:100%;margin-top:8px}
  .fc-tip{display:flex;gap:8px;margin-top:14px;padding:12px;border-radius:var(--pm-radius-lg);background:var(--pm-bg-shallow);
    font-size:11px;line-height:18px;color:var(--pm-text-sub)}
  .fc-tip .pm-icon{color:var(--pm-color-primary);flex:none;width:14px;height:14px;margin-top:2px}

  /* 底部 */
  .fc-lower{display:grid;grid-template-columns:1.5fr 1fr;gap:16px;margin-top:16px}
  .fc-security{display:flex;flex-direction:column;gap:14px}
  .fc-sec{display:flex;gap:10px}
  .fc-sec__icon{width:34px;height:34px;flex:none;border-radius:var(--pm-radius-lg);background:var(--pm-color-primary-bg);
    color:var(--pm-color-primary);display:grid;place-items:center}
  .fc-sec__title{font-size:13px;font-weight:500;margin:0 0 2px}
  .fc-sec__desc{font-size:11px;line-height:18px;color:var(--pm-text-sub);margin:0}
  .fc-record__time{font-size:12px;color:var(--pm-text-sub);font-variant-numeric:tabular-nums}
  .fc-record__course{font-size:13px;color:var(--pm-text-title)}

  .toast-wrap{position:fixed;left:50%;top:72px;z-index:2000;transform:translateX(-50%);opacity:0;transition:opacity .2s ease;pointer-events:none}
  .toast-wrap.is-open{opacity:1}

  @media(max-width:1200px){.fc-work{grid-template-columns:minmax(0,1fr)}.fc-card{position:static}}
  @media(max-width:992px){.fc-lower{grid-template-columns:1fr}}
  @media(max-width:768px){
    .fc-head{align-items:flex-start;flex-direction:column}
    .fc-course{flex-wrap:wrap}
    .fc-course__progress{width:100%}
    .fc-stage__title{font-size:18px;line-height:26px}
  }
  /* 100% 缩放下按视口高度收敛画面，保证首屏完整 */
  .fc-stage{aspect-ratio:auto;height:clamp(340px,calc(100vh - 420px),600px)}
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
      <div class="fc-head">
        <div>
          <h1 class="pm-page__title">课程学习身份认证</h1>
          <p class="pm-page__sub">按平台学习规范，进入课程前需完成人脸识别；认证通过后方可播放课程内容，学习过程中将随机复检。</p>
        </div>
        <span class="pm-tag pm-tag--warning pm-tag--pill">评审项 1 · 人脸识别</span>
      </div>

      <div class="fc-work">
        <!-- 左：课程 -->
        <section class="fc-panel">
          <div class="fc-stage is-locked" id="stage">
            <video class="fc-video" id="lessonVideo" src="../copdLectureVideo.mp4" poster="../videoPoster.jpg" preload="metadata" playsinline></video>
            <div class="fc-stage__shade"></div>
            <div class="fc-stage__inner">
              <span class="fc-stage__tag">第 3 讲 · 内科学</span>
              <h2 class="fc-stage__title">阻塞性肺疾病（COPD）</h2>
              <p class="fc-stage__desc">北海卫生学校 · 智慧课程中心 · 30:13</p>
            </div>
            <div class="fc-stage__lock">
              <span class="fc-lock__icon">
                <svg class="pm-icon" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>
              </span>
              <p class="fc-lock__title">完成人脸识别后开始学习</p>
              <p class="fc-lock__desc">认证仅用于确认学习者身份，不会保存人脸照片</p>
            </div>
            <button class="fc-stage__play" id="coursePlay" title="播放课程">
              <svg class="pm-icon"><use href="#i-play"></use></svg>
            </button>
            <span class="fc-stage__badge"><span class="pm-dot"></span><span id="learnStatus">身份已认证 · 可开始学习</span></span>
          </div>

          <div class="fc-course">
            <div class="fc-course__main">
              <p class="fc-course__name">阻塞性肺疾病（COPD）</p>
              <p class="fc-course__meta">第 3 讲 / 共 8 讲 · 黄常杰 · 2026 秋季学期</p>
            </div>
            <div class="fc-course__progress">
              <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--pm-text-sub)">
                <span>学习进度</span><span id="progressText">0%</span>
              </div>
              <div class="pm-progress"><div class="pm-progress__bar" id="courseBar" style="width:0%"></div></div>
            </div>
          </div>

          <div class="pm-alert pm-alert--info" style="margin-top:16px">
            <svg class="pm-icon"><use href="#i-spark"></use></svg>
            <span>认证通过后 2 小时内有效；切换课程、刷新页面或进入考试时，系统会再次发起人脸核验。</span>
          </div>
        </section>

        <!-- 右：认证 -->
        <aside class="fc-panel fc-card">
          <div class="fc-card__head">
            <h2 class="fc-card__title">
              <svg class="pm-icon"><use href="#i-users"></use></svg>人脸识别认证
            </h2>
            <span class="pm-tag pm-tag--success pm-tag--sm fc-cam-badge is-off" id="camBadge"><span class="pm-dot"></span><span id="camBadgeText">摄像头待开启</span></span>
          </div>

          <div class="fc-camera" id="camera">
            <video class="fc-cam-video" id="camPreview" autoplay muted playsinline></video>
            <span class="fc-camera__status"><span class="pm-dot"></span><span id="cameraStatus">等待认证</span></span>
            <span class="fc-camera__oval"></span>
            <span class="fc-face">
              <svg viewBox="0 0 120 120"><circle cx="60" cy="44" r="24"/><path d="M22 108c0-21 17-34 38-34s38 13 38 34"/></svg>
            </span>
            <span class="fc-camera__check"><svg class="pm-icon"><use href="#i-check"></use></svg></span>
            <span class="fc-camera__hint" id="cameraHint">点击“开始人脸识别”后将调用摄像头</span>
          </div>

          <div class="fc-steps">
            <div class="fc-step" data-step="1">
              <span class="fc-step__dot">1<svg class="pm-icon"><use href="#i-check"></use></svg></span>
              <span>活体检测</span><span class="fc-step__state" data-state="1">待开始</span>
            </div>
            <div class="fc-step" data-step="2">
              <span class="fc-step__dot">2<svg class="pm-icon"><use href="#i-check"></use></svg></span>
              <span>人脸比对</span><span class="fc-step__state" data-state="2">待开始</span>
            </div>
            <div class="fc-step" data-step="3">
              <span class="fc-step__dot">3<svg class="pm-icon"><use href="#i-check"></use></svg></span>
              <span>认证完成</span><span class="fc-step__state" data-state="3">待开始</span>
            </div>
          </div>

          <div class="fc-progressline">
            <div class="fc-progressline__top"><span>认证进度</span><span id="authPercent">0%</span></div>
            <div class="pm-progress"><div class="pm-progress__bar" id="authBar" style="width:0%"></div></div>
          </div>

          <button class="pm-btn pm-btn--primary pm-btn--lg" id="authBtn">
            <svg class="pm-icon"><use href="#i-users"></use></svg><span id="authBtnText">开始人脸识别</span>
          </button>
          <button class="pm-btn pm-btn--secondary pm-btn--sm fc-retry" id="retryBtn" style="display:none">重新识别</button>

          <div class="fc-tip">
            <svg class="pm-icon"><use href="#i-settings"></use></svg>
            <span>摄像头画面仅在本机处理、不会上传，人脸信息经加密后仅用于本次身份核验；如多次识别失败，可联系任课教师进行人工核验。</span>
          </div>
        </aside>
      </div>

      <!-- 底部：记录 + 安全 -->
      <div class="fc-lower">
        <section class="pm-panel">
          <div class="pm-panel__head">
            <h2 class="pm-panel__title">最近认证记录</h2>
            <button class="pm-btn pm-btn--text pm-btn--sm">查看全部</button>
          </div>
          <table class="pm-table">
            <thead>
              <tr>
                <th style="width:150px">认证时间</th>
                <th>课程 / 场景</th>
                <th style="width:110px">认证方式</th>
                <th style="width:90px">结果</th>
              </tr>
            </thead>
            <tbody id="recordBody">
              <tr>
                <td class="fc-record__time">2026-11-30 09:12</td>
                <td class="fc-record__course">阻塞性肺疾病（COPD）</td>
                <td class="pm-muted">人脸识别</td>
                <td><span class="pm-tag pm-tag--success pm-tag--sm">通过</span></td>
              </tr>
              <tr>
                <td class="fc-record__time">2026-11-30 08:46</td>
                <td class="fc-record__course">期中考试 · 身份核验</td>
                <td class="pm-muted">人脸识别</td>
                <td><span class="pm-tag pm-tag--success pm-tag--sm">通过</span></td>
              </tr>
              <tr>
                <td class="fc-record__time">2026-11-29 16:20</td>
                <td class="fc-record__course">阻塞性肺疾病（COPD）</td>
                <td class="pm-muted">人脸识别</td>
                <td><span class="pm-tag pm-tag--danger pm-tag--sm">未通过</span></td>
              </tr>
              <tr>
                <td class="fc-record__time">2026-11-29 15:58</td>
                <td class="fc-record__course">基础护理学 · 第 2 讲</td>
                <td class="pm-muted">人脸识别</td>
                <td><span class="pm-tag pm-tag--success pm-tag--sm">通过</span></td>
              </tr>
            </tbody>
          </table>
        </section>

        <section class="pm-panel">
          <div class="pm-panel__head">
            <h2 class="pm-panel__title">认证与隐私</h2>
          </div>
          <div class="fc-security">
            <div class="fc-sec">
              <span class="fc-sec__icon"><svg class="pm-icon"><use href="#i-settings"></use></svg></span>
              <div>
                <p class="fc-sec__title">加密存储</p>
                <p class="fc-sec__desc">人脸特征值加密保存，不存储原始照片，仅用于身份比对。</p>
              </div>
            </div>
            <div class="fc-sec">
              <span class="fc-sec__icon"><svg class="pm-icon"><use href="#i-users"></use></svg></span>
              <div>
                <p class="fc-sec__title">本人核验</p>
                <p class="fc-sec__desc">活体检测可有效防止照片、视频等代刷行为，保障学习过程真实有效。</p>
              </div>
            </div>
            <div class="fc-sec">
              <span class="fc-sec__icon"><svg class="pm-icon"><use href="#i-check"></use></svg></span>
              <div>
                <p class="fc-sec__title">合规使用</p>
                <p class="fc-sec__desc">认证记录可用于学习行为审计，学生可申请查询与删除个人认证数据。</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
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
  var authed = false;
  var scanning = false;
  var progressTimer = null;
  var progress = 0;
  var learning = false;
  var learnSeconds = 0;
  var DURATION = 1813;
  var camPreview = document.getElementById('camPreview');
  var camStream = null;
  var camToken = 0;

  var $ = function(s){ return document.querySelector(s); };
  var $$ = function(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); };
  function pad(n){ return n < 10 ? '0' + n : '' + n; }
  function fmt(s){ s = Math.max(0, Math.floor(s)); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); }
  function toast(msg){
    $('#toastText').textContent = msg;
    $('#toastWrap').classList.add('is-open');
    clearTimeout(toast._t);
    toast._t = setTimeout(function(){ $('#toastWrap').classList.remove('is-open'); }, 1800);
  }

  function setStep(n, state){
    var step = document.querySelector('[data-step="' + n + '"]');
    var text = document.querySelector('[data-state="' + n + '"]');
    step.classList.remove('is-active', 'is-done');
    if(state === 'active'){ step.classList.add('is-active'); text.textContent = '检测中'; }
    else if(state === 'done'){ step.classList.add('is-done'); text.textContent = '已完成'; }
    else { text.textContent = '待开始'; }
  }

  function setCamBadge(ok, text){
    var badge = $('#camBadge');
    badge.classList.toggle('is-off', !ok);
    $('#camBadgeText').textContent = text || (ok ? '摄像头已连接' : '摄像头待开启');
  }

  function stopCamera(){
    if(camStream){
      camStream.getTracks().forEach(function(t){ t.stop(); });
      camStream = null;
    }
  }

  function openCamera(done){
    function fail(msg){
      setCamBadge(false);
      done(false, msg);
    }
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
      fail('当前浏览器不支持调用摄像头，已切换模拟识别'); return;
    }
    if(!window.isSecureContext){
      fail('需通过 https 或 localhost 访问才能调用摄像头，已切换模拟识别'); return;
    }
    navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' }, audio: false })
      .then(function(stream){
        camStream = stream;
        camPreview.srcObject = stream;
        var p = camPreview.play();
        if(p && p.catch){ p.catch(function(){}); }
        $('#camera').classList.add('has-stream');
        setCamBadge(true);
        done(true, '');
      })
      .catch(function(err){
        var name = err && err.name;
        var msg = name === 'NotAllowedError' ? '摄像头权限被拒绝，已切换模拟识别'
                : name === 'NotFoundError' ? '未检测到摄像头设备，已切换模拟识别'
                : '无法访问摄像头，已切换模拟识别';
        fail(msg);
      });
  }

  function resetAuth(){
    camToken++;
    stopCamera();
    if(progressTimer){ clearInterval(progressTimer); progressTimer = null; }
    scanning = false;
    authed = false;
    progress = 0;
    setProgress(0);
    [1, 2, 3].forEach(function(n){ setStep(n, 'wait'); });
    $('#camera').classList.remove('is-scanning', 'is-ok', 'has-stream');
    setCamBadge(false);
    $('#cameraStatus').textContent = '等待认证';
    $('#cameraHint').textContent = '点击“开始人脸识别”后将调用摄像头';
    $('#authBtn').disabled = false;
    $('#authBtnText').textContent = '开始人脸识别';
    $('#retryBtn').style.display = 'none';
    $('#stage').classList.remove('is-ok', 'has-started');
    $('#stage').classList.add('is-locked');
    video.pause();
    try { video.currentTime = 0; } catch(e) {}
    stopLearning();
    $('#learnStatus').textContent = '身份已认证 · 可开始学习';
    $('#progressText').textContent = '0%';
    $('#courseBar').style.width = '0%';
  }

  function setProgress(p){
    progress = p;
    $('#authBar').style.width = p + '%';
    $('#authPercent').textContent = Math.round(p) + '%';
  }

  function startAuth(){
    if(scanning) return;
    if(authed){ toast('已完成认证，可直接学习'); return; }
    scanning = true;
    progress = 0;
    setProgress(0);
    [1, 2, 3].forEach(function(n){ setStep(n, 'wait'); });
    setStep(1, 'active');
    $('#camera').classList.add('is-scanning');
    $('#cameraStatus').textContent = '正在连接摄像头…';
    $('#cameraHint').textContent = '请在浏览器提示中允许使用摄像头';
    $('#authBtn').disabled = true;
    $('#authBtnText').textContent = '识别中…';
    $('#retryBtn').style.display = 'none';

    var token = ++camToken;
    openCamera(function(ok, msg){
      if(token !== camToken || !scanning) return;
      if(!ok){ toast(msg); }
      $('#cameraStatus').textContent = '活体检测中';
      $('#cameraHint').textContent = ok ? '请保持面部在取景框内，不要遮挡' : '模拟识别中，请保持面部在取景框内';
      runScanProgress();
    });
  }

  function runScanProgress(){
    progressTimer = setInterval(function(){
      progress = Math.min(100, progress + 2);
      setProgress(progress);
      if(progress >= 34 && progress < 67){
        $('#cameraStatus').textContent = '人脸比对中';
        setStep(1, 'done'); setStep(2, 'active');
      }
      if(progress >= 67){
        $('#cameraStatus').textContent = '核验身份信息';
        setStep(2, 'done'); setStep(3, 'active');
        $('#cameraHint').textContent = '正在与学籍照片进行比对…';
      }
      if(progress >= 100){
        clearInterval(progressTimer); progressTimer = null;
        finishAuth(true);
      }
    }, 60);
  }

  function finishAuth(ok){
    scanning = false;
    $('#camera').classList.remove('is-scanning');
    $('#authBtn').disabled = false;
    if(!ok){ toast('认证未通过，请重新识别'); resetAuth(); return; }
    authed = true;
    var liveCam = !!camStream;
    stopCamera();
    setCamBadge(true, liveCam ? '活体核验完成' : '模拟核验完成');
    setStep(3, 'done');
    $('#camera').classList.add('is-ok');
    $('#cameraStatus').textContent = '认证通过';
    $('#cameraHint').textContent = '身份核验成功，可以开始学习';
    $('#authBtnText').textContent = '开始学习课程';
    $('#retryBtn').style.display = 'block';
    $('#stage').classList.remove('is-locked');
    $('#stage').classList.add('is-ok');
    $('#recordBody').insertAdjacentHTML('afterbegin',
      '<tr>' +
        '<td class="fc-record__time">2026-11-30 10:26</td>' +
        '<td class="fc-record__course">阻塞性肺疾病（COPD）</td>' +
        '<td class="pm-muted">人脸识别</td>' +
        '<td><span class="pm-tag pm-tag--success pm-tag--sm">通过</span></td>' +
      '</tr>');
    toast('人脸识别通过，课程已解锁');
  }

  $('#authBtn').addEventListener('click', function(){
    if(authed){ startLearning(); return; }
    startAuth();
  });
  $('#retryBtn').addEventListener('click', function(){
    resetAuth();
    setTimeout(startAuth, 200);
  });
  window.addEventListener('pagehide', stopCamera);

  /* ---------- 课程学习 ---------- */
  function updateLearningUI(){
    learnSeconds = video.currentTime || 0;
    $('#learnStatus').textContent = '学习中 · ' + fmt(learnSeconds);
    var pct = Math.round(learnSeconds / DURATION * 100);
    $('#progressText').textContent = pct + '%';
    $('#courseBar').style.width = pct + '%';
  }
  function startLearning(){
    if(!authed) return;
    if(video.paused){
      var p = video.play();
      if(p && p.catch){ p.catch(function(){ toast('请点击播放按钮开始学习'); }); }
      toast('开始学习，系统将每 15 分钟随机复检');
    } else {
      video.pause();
    }
  }
  function stopLearning(){
    learning = false;
    video.pause();
    $('#coursePlay').innerHTML = '<svg class="pm-icon"><use href="#i-play"></use></svg>';
  }
  video.addEventListener('play', function(){
    learning = true;
    $('#stage').classList.add('has-started');
    $('#coursePlay').innerHTML = '<svg class="pm-icon"><use href="#i-close"></use></svg>';
    updateLearningUI();
  });
  video.addEventListener('pause', function(){
    learning = false;
    $('#coursePlay').innerHTML = '<svg class="pm-icon"><use href="#i-play"></use></svg>';
  });
  video.addEventListener('timeupdate', function(){
    if(authed) updateLearningUI();
  });
  video.addEventListener('ended', function(){
    $('#learnStatus').textContent = '本节课程已学完';
    $('#progressText').textContent = '100%';
    $('#courseBar').style.width = '100%';
    toast('本节课程已学完');
  });
  video.addEventListener('loadedmetadata', function(){
    DURATION = Math.round(video.duration) || DURATION;
    try { video.currentTime = 0.5; } catch(e) {}
  });
  if(video.readyState >= 1){
    DURATION = Math.round(video.duration) || DURATION;
    try { video.currentTime = 0.5; } catch(e) {}
  }
  $('#coursePlay').addEventListener('click', startLearning);

  /* ---------- 初始化 ---------- */
  resetAuth();
  $('#authPercent').textContent = '0%';
})();
</script>
</body>
</html>
```
