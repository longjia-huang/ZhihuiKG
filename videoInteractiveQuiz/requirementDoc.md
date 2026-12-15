# 01 · 视频互动测验配置页

> 对应参数：`01. 支持视频中任意时间点插入互动测验`
> 页面文件：`videoInteractiveQuiz.html`（与本文件同目录）
> 页面类型：配置 / 编辑页（L-06）
> 展示方式：全屏 100% 视图，无顶部导航栏与左侧功能栏
> 视频素材：../copdLectureVideo.mp4（30:13，640×360）

---

## 一、页面需求简述

本页面向教师端，解决"视频学习过程中的即时测评"配置问题，把测验与播放控制绑定在同一工作台内完成。

| 参数要求 | 页面落点 |
|---|---|
| 上传视频后，在任意时间点插入测试题 | 顶部"插入测验"按钮 + 点击时间轴定位 + 弹窗填写 `mm:ss` |
| 支持单选题、多选题、对错题 | 弹窗题型切换，选项控件随题型切换单选 / 多选 / 对错 |
| 支持设置答错是否允许继续观看 | 右侧"答错处理策略"下拉：允许继续 / 回看时长 / 回看时间段 / 结束学习 |
| 答错可设置回看多少分钟或回看时间段 | 选择策略后展开条件表单（分钟数、起止时间、次数上限） |
| 支持学生作答后查看答案 | "学生作答后可查看答案"开关 |
| 视频播放到时间点触发测验 | 播放器到点自动暂停，视频内弹出答题卡并即时判分 |
| 可在时间点插入知识点讲解 | 工具条"插入知识点"按钮 + 弹窗填写标题 / 内容 / 标签 / 时间点 / 展示方式 |
| 知识点随进度触发 | 暂停弹出：视频内卡片暂停讲解；浮出提示：右上角浮层不打断播放 |
| 互动点可删除 | 列表每行"删除"，二次确认后移除节点、时间轴标记与学生端配置 |
| 配置需发布后生效 | 新增 / 删除只标记"有未发布的修改"，点击"保存并发布"后才同步学生端 |

**演示目标**：评审可完整走通"插入测验 / 知识点 → 时间轴出现节点 → 播放到点自动弹题或弹知识点 → 判分 → 按策略回看 / 继续 → 删除 → 保存并发布"的闭环。

---

## 二、UI 主题规范

基础样式直接复用 `02.UI主题内容/skills/polymas-ui/assets/pm-ui.css`，不新增色值。

| 项目 | 规范 |
|---|---|
| 主色 | `--pm-color-primary` #1546f2，仅用于主操作、选中态、关键数字 |
| 页面底色 | `--pm-bg-page` #f5f5f5，内容面板纯白 |
| 标题 | H1 40px / 700 / `DingTalk JinBuTi`，单页仅一个 |
| 正文 | 14px / 22px，辅助信息 12px / 20px |
| 圆角 | 卡片 8px、面板与弹窗 12px、标签 4px、按钮胶囊 100px |
| 控件高度 | 按钮、输入、搜索统一 38px；小按钮 34px |
| 间距 | 4px 栅格：8 / 12 / 16 / 20 / 24 / 32 |
| 布局 | 内容区最大宽度 1680px 居中，页面内边距 24 / 28px，无顶栏与侧栏 |
| 阴影 | 卡片默认无阴影，弹窗使用 `--pm-shadow-lg` |
| 图标 | 复用 `icons.svg` 的 1.8px 描边 symbol，颜色继承 `currentColor` |

页面级只新增布局类（`.vd-*`），颜色、圆角、间距均引用 `--pm-*` 变量。

---

## 三、页面布局结构

```
pm-page（全屏，无顶部导航与左侧功能栏）
├─ vd-head          40px 主标题 + 副标题 + 预览 / 发布
├─ vd-toolbar       插入测验、插入图片PPT、知识点、批注、字幕
├─ vd-work          两栏工作区
│  ├─ 左栏 vd-panel
│  │  ├─ vd-stage   视频舞台（内含答题浮层、知识点卡片、知识点浮出提示）
│  │  ├─ vd-controls 播放键 + 时间轴（圆形=测验，菱形=知识点）+ 时间码
│  │  └─ pm-alert   时间轴操作提示
│  └─ 右栏 vd-side
│     ├─ 互动点详情（题型、时间、题干、选项、答案、策略）
│     └─ 测验与播放设置（查看答案、重复作答、答错策略 + 条件表单）
├─ 互动点列表 pm-panel + pm-table（时间点 / 题型 / 内容 / 策略 / 状态 / 操作）
└─ 知识点列表 pm-panel + pm-table（时间点 / 标题 / 内容摘要 / 展示方式 / 状态 / 操作）
```

- 桌面端：左视频区自适应，右设置栏固定 356px。
- `<1200px`：两栏改为单栏，设置区下移。
- `<768px`：标题区纵向排列，弹窗双列字段改单列。

---

## 四、交互控件说明

| 控件 | 位置 | 行为 |
|---|---|---|
| 插入测验 | 工具条 / 右侧设置区 | 打开弹窗，默认带入当前播放时间 |
| 题型切换 | 弹窗 | 单选 / 多选 / 对错题，选项与正确答案控件同步切换 |
| 时间轴 | 播放器下方 | 点击任意位置定位；圆形节点为互动点，可点击跳转 |
| 播放键 / 舞台播放键 | 播放器 | 播放与暂停切换，时间码同步推进 |
| 视频内答题卡 | 视频舞台浮层 | 到点自动暂停弹出；选择后提交，正确项绿色、错选项红色 |
| 答错策略 | 右侧设置 | 切换后动态显示"回看分钟数"或"回看时间段"表单 |
| 查看答案开关 | 右侧设置 | 控制提交后是否展示答案与解析（演示为开关反馈） |
| 互动点列表 | 页面底部 | 展示全部节点；"定位"跳转时间轴并同步右侧详情；"删除"二次确认后移除 |
| 插入知识点 | 工具条 | 打开弹窗，填写标题、内容、所属章节、时间点，并选择"暂停弹出 / 浮出提示" |
| 知识点卡片 | 视频舞台浮层 | 到点自动暂停并展示标题与内容，点击"继续观看"恢复播放 |
| 知识点浮出提示 | 视频舞台右上角 | 不打断播放，浮出 4.5 秒后自动收起 |
| 知识点列表 | 页面底部 | 展示时间点、标题、内容摘要、展示方式与状态，支持定位与删除 |
| 保存并发布 | 页头 | 写入配置并同步学生端；存在未发布修改时页头显示提示标签 |
| 预览学生学习效果 | 页头 | 打开学生端页面回放已发布内容 |

判分规则：单选 / 对错取单个索引，多选比较索引集合；答错后按当前节点策略展示"回看指定时长""回看指定时间段""结束学习"或"继续观看"。

---

## 五、HTML / CSS 代码

- 基础样式：`../../02.UI主题内容/skills/polymas-ui/assets/pm-ui.css`
- 页面级样式：写在 `videoInteractiveQuiz.html` 的 `<style>` 中，只使用 `--pm-*` 变量
- 图标：`icons.svg` 雪碧图已内联至页面 `<body>` 顶部
- 以下为页面完整可运行代码（与 `videoInteractiveQuiz.html` 一致）：

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>视频互动测验 · AI 教学中心</title>
<link rel="stylesheet" href="../02.UI主题内容/skills/polymas-ui/assets/pm-ui.css">
<style>
  /* 页面级样式（仅使用 pm- 设计变量） */
  /* 修正 pm-ui.css 中分页 .pm-page 与主容器同名造成的居中冲突 */
  main.pm-page{align-items:stretch;justify-content:flex-start;height:auto;min-width:0;width:100%;max-width:1680px;margin:0 auto;
    padding:24px 28px 28px;background:var(--pm-bg-page);border-radius:0;cursor:default;color:var(--pm-text-title)}

  .vd-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:0}
  .vd-head__left{min-width:0}
  .vd-actions{display:flex;align-items:center;gap:12px}
  .vd-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:16px}

  .vd-work{display:grid;grid-template-columns:minmax(0,1fr) 356px;gap:16px;margin-top:16px;align-items:start}
  .vd-panel{background:var(--pm-bg-container);border-radius:var(--pm-radius-xl);padding:16px}
  .vd-panel--pad{padding:20px 24px}

  .vd-stage{position:relative;aspect-ratio:16/9;border-radius:var(--pm-radius-lg);overflow:hidden;
    background:var(--pm-text-title);color:#fff;cursor:pointer}
  .vd-video{position:absolute;inset:0;z-index:0;width:100%;height:100%;object-fit:cover;background:var(--pm-text-title)}
  .vd-stage__shade{position:absolute;inset:0;z-index:1;background:linear-gradient(135deg,rgba(10,30,80,.88),rgba(21,70,242,.5));
    transition:opacity .3s ease}
  .vd-stage.has-started .vd-stage__shade{opacity:0}
  .vd-stage.has-started .vd-stage__inner{opacity:0;pointer-events:none}
  .vd-stage__inner{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;justify-content:center;padding:7% 8%;
    transition:opacity .3s ease}
  .vd-stage__tag{position:relative;z-index:1;align-self:flex-start;height:24px;padding:0 10px;border-radius:var(--pm-radius-sm);
    background:rgba(255,255,255,.16);font-size:12px;line-height:24px;margin-bottom:14px}
  .vd-stage__title{position:relative;z-index:1;margin:0;font-size:28px;line-height:38px;font-weight:600;letter-spacing:.5px}
  .vd-stage__desc{position:relative;z-index:1;margin:10px 0 0;font-size:14px;color:rgba(255,255,255,.78)}
  .vd-stage__play{position:absolute;right:8%;bottom:14%;z-index:3;width:56px;height:56px;border:0;border-radius:50%;
    background:rgba(255,255,255,.92);color:var(--pm-color-primary);display:grid;place-items:center;cursor:pointer;
    box-shadow:var(--pm-shadow-md);transition:transform var(--pm-transition),opacity .2s ease}
  .vd-stage__play:hover{transform:scale(1.06)}
  .vd-stage.has-started .vd-stage__play{opacity:0;pointer-events:none}
  .vd-stage__play .pm-icon{width:24px;height:24px}

  /* 视频内测验浮层 */
  .vd-overlay{position:absolute;inset:0;z-index:5;display:none;align-items:center;justify-content:center;
    background:rgba(12,20,38,.66);backdrop-filter:blur(3px);padding:24px}
  .vd-overlay.is-open{display:flex}
  .vd-overlay__card{width:100%;max-width:520px;max-height:100%;overflow:auto;background:#fff;border-radius:20px;
    padding:22px 24px 20px;color:var(--pm-text-title);box-shadow:0 24px 60px rgba(10,20,50,.28);
    animation:vd-pop .22s ease}
  @keyframes vd-pop{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}
  .vd-overlay__head{display:flex;align-items:flex-start;gap:12px;padding-bottom:14px;margin-bottom:14px;
    border-bottom:1px solid var(--pm-border-default)}
  .vd-overlay__icon{width:38px;height:38px;flex:none;border-radius:12px;display:grid;place-items:center;
    background:var(--pm-color-primary-bg);color:var(--pm-color-primary)}
  .vd-overlay__icon .pm-icon{width:18px;height:18px}
  .vd-overlay__kicker{font-size:12px;color:var(--pm-text-sub);letter-spacing:.04em}
  .vd-overlay__meta{display:flex;align-items:center;gap:8px;margin-top:4px}
  .vd-overlay__time{font-size:12px;color:var(--pm-text-sub);font-variant-numeric:tabular-nums}
  .vd-overlay__q{margin:0 0 14px;font-size:16px;line-height:26px;font-weight:600}
  .vd-opts{display:flex;flex-direction:column;gap:10px}
  .vd-opt{display:flex;align-items:center;gap:12px;min-height:46px;padding:11px 14px;border:1px solid var(--pm-border-default);
    border-radius:var(--pm-radius-lg);background:#fff;color:var(--pm-text-content);font-size:13px;line-height:20px;
    text-align:left;cursor:pointer;transition:all var(--pm-transition)}
  .vd-opt:hover{border-color:var(--pm-color-primary-border);background:var(--pm-color-primary-bg);
    box-shadow:0 2px 10px rgba(21,70,242,.08)}
  .vd-opt__key{width:24px;height:24px;flex:none;border-radius:50%;background:var(--pm-bg-sub);color:var(--pm-text-sub);
    display:grid;place-items:center;font-size:12px;font-weight:600;transition:all var(--pm-transition)}
  .vd-opt.is-picked{border-color:var(--pm-color-primary);background:var(--pm-color-primary-bg);color:var(--pm-color-primary-deep);
    box-shadow:inset 0 0 0 1px var(--pm-color-primary)}
  .vd-opt.is-picked .vd-opt__key{background:var(--pm-color-primary);color:#fff}
  .vd-opt.is-right{border-color:var(--pm-color-success-border);background:var(--pm-color-success-bg);color:#007a3d}
  .vd-opt.is-right .vd-opt__key{background:var(--pm-color-success);color:#fff}
  .vd-opt.is-wrong{border-color:var(--pm-color-danger-border);background:var(--pm-color-danger-bg);color:#b31212}
  .vd-opt.is-wrong .vd-opt__key{background:var(--pm-color-danger);color:#fff}
  .vd-opt:disabled{cursor:default}
  .vd-feedback{display:none;margin-top:16px}
  .vd-feedback.is-open{display:block}
  .vd-feedback__btns{display:flex;justify-content:flex-end;gap:8px;margin-top:12px}
  .vd-overlay__foot{display:flex;justify-content:flex-end;margin-top:18px}

  /* 知识点卡片 */
  .vd-kpcard__card{width:100%;max-width:480px;max-height:100%;overflow:auto;background:#fff;border-radius:20px;
    padding:20px 22px 18px;color:var(--pm-text-title);box-shadow:0 24px 60px rgba(10,20,50,.28);
    border-top:3px solid var(--pm-color-purple);animation:vd-pop .22s ease}
  .vd-kpcard__head{display:flex;align-items:flex-start;gap:12px;padding-bottom:12px;margin-bottom:12px;
    border-bottom:1px dashed var(--pm-border-default)}
  .vd-kpcard__icon{width:36px;height:36px;flex:none;border-radius:12px;display:grid;place-items:center;
    background:var(--pm-color-purple-bg);color:var(--pm-color-purple)}
  .vd-kpcard__icon .pm-icon{width:18px;height:18px}
  .vd-kpcard__kicker{font-size:12px;color:var(--pm-color-purple)}
  .vd-kpcard__title{margin-top:4px;font-size:16px;line-height:24px;font-weight:600}
  .vd-kpcard__content{margin:0;font-size:13px;line-height:22px;color:var(--pm-text-content)}
  .vd-kpcard__foot{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:16px}
  .vd-kpcard__hint{font-size:12px;color:var(--pm-text-sub)}

  /* 知识点浮出提示 */
  .vd-kptip{position:absolute;right:18px;top:18px;z-index:7;display:none;align-items:flex-start;gap:10px;max-width:320px;
    padding:12px 14px;border-radius:var(--pm-radius-lg);background:rgba(255,255,255,.96);
    border-left:3px solid var(--pm-color-purple);box-shadow:var(--pm-shadow-lg);color:var(--pm-text-title);
    animation:vd-kptip-in .24s ease}
  .vd-kptip.is-open{display:flex}
  @keyframes vd-kptip-in{from{opacity:0;transform:translateX(12px)}to{opacity:1;transform:none}}
  .vd-kptip .pm-icon{width:16px;height:16px;flex:none;margin-top:2px;color:var(--pm-color-purple)}
  .vd-kptip__title{font-size:13px;font-weight:600;line-height:20px}
  .vd-kptip__desc{font-size:12px;line-height:18px;color:var(--pm-text-sub);margin-top:2px;
    display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}

  /* 播放控制 */
  .vd-controls{display:flex;align-items:center;gap:12px;margin-top:14px}
  .vd-controls__play{width:34px;height:34px;border:0;border-radius:50%;background:var(--pm-color-primary-bg);
    color:var(--pm-color-primary);display:grid;place-items:center;cursor:pointer;flex:none}
  .vd-controls__play:hover{background:var(--pm-color-primary-border)}
  .vd-track{position:relative;flex:1;height:6px;border-radius:var(--pm-radius-pill);background:var(--pm-bg-profound);cursor:pointer}
  .vd-track__played{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:inherit;
    background:linear-gradient(90deg,var(--pm-color-primary-hover),var(--pm-color-primary))}
  .vd-mark{position:absolute;top:50%;z-index:2;width:13px;height:13px;padding:0;border-radius:50%;border:3px solid #fff;
    background:var(--pm-color-primary);transform:translate(-50%,-50%);cursor:pointer;box-shadow:0 0 0 1px var(--pm-color-primary);
    transition:transform var(--pm-transition)}
  .vd-mark:hover{transform:translate(-50%,-50%) scale(1.18)}
  .vd-mark.is-active{background:var(--pm-color-warning);box-shadow:0 0 0 3px rgba(255,162,0,.22)}
  /* 知识点节点：菱形，区别于测验圆点 */
  .vd-mark--kp{width:12px;height:12px;border-radius:2px;border-width:2px;background:var(--pm-color-purple);
    box-shadow:0 0 0 1px var(--pm-color-purple);transform:translate(-50%,-50%) rotate(45deg)}
  .vd-mark--kp:hover{transform:translate(-50%,-50%) rotate(45deg) scale(1.18)}
  .vd-mark--kp.is-active{background:var(--pm-color-purple);box-shadow:0 0 0 3px rgba(131,33,255,.22)}
  .vd-time{flex:none;min-width:92px;text-align:right;font-size:12px;color:var(--pm-text-sub);font-variant-numeric:tabular-nums}

  /* 右侧设置 */
  .vd-quiz{border:1px solid var(--pm-border-default);border-radius:var(--pm-radius-lg);
    background:var(--pm-bg-shallow);padding:14px;margin-top:12px}
  .vd-quiz__head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
  .vd-quiz__q{margin:0 0 10px;font-size:14px;line-height:22px;color:var(--pm-text-title);font-weight:500}
  .vd-quiz__opt{display:flex;align-items:flex-start;gap:8px;padding:6px 10px;border-radius:var(--pm-radius-md);
    font-size:12px;line-height:20px;color:var(--pm-text-content);margin-bottom:4px;background:#fff}
  .vd-quiz__opt.is-right{background:var(--pm-color-success-bg);color:#007a3d}
  .vd-quiz__meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:10px;padding-top:10px;
    border-top:1px dashed var(--pm-border-default);font-size:12px;color:var(--pm-text-sub)}
  .vd-set-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;
    border-bottom:1px dashed var(--pm-border-default)}
  .vd-set-row:last-of-type{border-bottom:0}
  .vd-set-row__label{font-size:13px;color:var(--pm-text-title)}
  .vd-set-row__desc{font-size:11px;color:var(--pm-text-sub);margin-top:2px;line-height:16px}
  .vd-cond{display:none;padding:12px;margin-top:10px;border-radius:var(--pm-radius-lg);background:var(--pm-bg-shallow)}
  .vd-cond.is-on{display:block}

  /* 列表 */
  .vd-table-wrap{margin-top:16px}
  .vd-table__time{font-variant-numeric:tabular-nums;color:var(--pm-color-primary);font-weight:500}
  .vd-table__time--kp{color:var(--pm-color-purple)}
  .vd-row-actions{display:flex;align-items:center;gap:4px}

  /* 弹窗表单 */
  .dlg-grid{display:grid;gap:16px}
  .dlg-types{display:flex;gap:8px}
  .dlg-type{height:32px;padding:0 14px;border:1px solid var(--pm-border-default);border-radius:var(--pm-radius-pill);
    background:#fff;color:var(--pm-text-content);font-size:13px;cursor:pointer;transition:all var(--pm-transition)}
  .dlg-type.is-active{border-color:var(--pm-color-primary);background:var(--pm-color-primary-bg);color:var(--pm-color-primary);font-weight:500}
  .dlg-opts{display:flex;flex-direction:column;gap:8px}
  .dlg-opt{display:flex;align-items:center;gap:8px}
  .dlg-opt .pm-input{height:34px}
  .dlg-opt__flag{display:flex;align-items:center;gap:4px;flex:none;font-size:12px;color:var(--pm-text-sub);cursor:pointer;white-space:nowrap}
  .dlg-opt__flag input{accent-color:var(--pm-color-primary);cursor:pointer}
  .dlg-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  .vd-del-text{margin:0;font-size:13px;line-height:22px;color:var(--pm-text-content)}
  .vd-del-text b{color:var(--pm-text-title)}
  .vd-dirty{background:var(--pm-color-warning-bg);color:var(--pm-color-warning);white-space:nowrap}

  /* Toast 容器 */
  .toast-wrap{position:fixed;left:50%;top:72px;z-index:2000;transform:translateX(-50%);display:flex;flex-direction:column;gap:8px;
    align-items:center;pointer-events:none;opacity:0;transition:opacity .2s ease}
  .toast-wrap.is-open{opacity:1}

  @media(max-width:1200px){.vd-work{grid-template-columns:minmax(0,1fr)}}
  @media(max-width:768px){
    .vd-stage__title{font-size:20px;line-height:28px}
    .vd-head{align-items:flex-start;flex-direction:column}
    .dlg-two{grid-template-columns:1fr}
  }
  /* 100% 缩放下按视口高度收敛画面，保证首屏完整 */
  .vd-stage{aspect-ratio:auto;height:clamp(340px,calc(100vh - 420px),600px)}
</style>
</head>
<body>
<!-- 图标雪碧图（复用 polymas-ui assets/icons.svg） -->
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
      <div class="vd-head">
        <div class="vd-head__left">
          <h1 class="pm-page__title">视频互动测验</h1>
          <p class="pm-page__sub">在视频任意时间点插入单选题、多选题与对错题；配置答错后的回看策略，并允许学生作答后查看答案解析。</p>
        </div>
        <div class="vd-actions">
          <span class="pm-tag pm-tag--sm vd-dirty" id="dirtyTag" style="display:none">有未发布的修改</span>
          <button class="pm-btn pm-btn--ghost pm-btn--pill" id="previewBtn">预览学生学习效果</button>
          <button class="pm-btn pm-btn--primary pm-btn--pill" id="publishBtn">
            <svg class="pm-icon"><use href="#i-check"></use></svg>保存并发布
          </button>
        </div>
      </div>

      <!-- 工具条 -->
      <div class="vd-toolbar">
        <button class="pm-btn pm-btn--primary pm-btn--sm" id="addQuizBtn"><svg class="pm-icon"><use href="#i-plus"></use></svg>插入测验</button>
        <button class="pm-btn pm-btn--secondary pm-btn--sm" data-tip="插入图片 / PPT">
          <svg class="pm-icon"><use href="#i-folder"></use></svg>插入图片 / PPT
        </button>
        <button class="pm-btn pm-btn--secondary pm-btn--sm" id="addKpBtn">
          <svg class="pm-icon"><use href="#i-spark"></use></svg>插入知识点
        </button>
        <button class="pm-btn pm-btn--secondary pm-btn--sm" data-tip="插入批注">
          <svg class="pm-icon"><use href="#i-chat"></use></svg>插入批注
        </button>
        <button class="pm-btn pm-btn--secondary pm-btn--sm" data-tip="导入字幕">
          <svg class="pm-icon"><use href="#i-upload"></use></svg>导入字幕
        </button>
        <span class="pm-tag pm-tag--primary" id="quizCountTag" style="margin-left:auto">已插入 4 个互动点</span>
      </div>

      <div class="vd-work">
        <!-- 左：播放器 + 时间轴 -->
        <section class="vd-panel">
          <div class="vd-stage" id="stage">
            <video class="vd-video" id="lessonVideo" src="../copdLectureVideo.mp4" poster="../videoPoster.jpg" preload="metadata" playsinline></video>
            <div class="vd-stage__shade"></div>
            <div class="vd-stage__inner">
              <span class="vd-stage__tag">第 3 讲 · 内科学</span>
              <h2 class="vd-stage__title">阻塞性肺疾病（COPD）</h2>
              <p class="vd-stage__desc">北海卫生学校 · 智慧课程中心 · 30:13</p>
            </div>
            <button class="vd-stage__play" id="stagePlay" title="播放 / 暂停">
              <svg class="pm-icon"><use href="#i-play"></use></svg>
            </button>

            <!-- 视频内互动测验 -->
            <div class="vd-overlay" id="overlay">
              <div class="vd-overlay__card">
                <div class="vd-overlay__head">
                  <span class="vd-overlay__icon"><svg class="pm-icon"><use href="#i-spark"></use></svg></span>
                  <div>
                    <div class="vd-overlay__kicker">课堂互动 · 完成本题后继续观看</div>
                    <div class="vd-overlay__meta">
                      <span class="pm-tag pm-tag--primary pm-tag--sm" id="ovType">单选题</span>
                      <span class="vd-overlay__time" id="ovTime">04:14</span>
                    </div>
                  </div>
                </div>
                <p class="vd-overlay__q" id="ovQuestion">题目加载中…</p>
                <div class="vd-opts" id="ovOptions"></div>
                <div class="vd-feedback" id="ovFeedback">
                  <div class="pm-alert pm-alert--success" id="ovFeedbackBox">
                    <svg class="pm-icon"><use href="#i-check"></use></svg>
                    <span id="ovFeedbackText">回答正确</span>
                  </div>
                  <div class="vd-feedback__btns">
                    <button class="pm-btn pm-btn--secondary pm-btn--sm" id="ovReviewBtn" style="display:none">回看 2 分钟</button>
                    <button class="pm-btn pm-btn--primary pm-btn--sm" id="ovContinueBtn">继续观看</button>
                  </div>
                </div>
                <div class="vd-overlay__foot" id="ovSubmitRow">
                  <button class="pm-btn pm-btn--primary pm-btn--sm" id="ovSubmitBtn">提交答案</button>
                </div>
              </div>
            </div>

            <!-- 视频内知识点卡片 -->
            <div class="vd-overlay vd-kpcard" id="kpOverlay">
              <div class="vd-kpcard__card">
                <div class="vd-kpcard__head">
                  <span class="vd-kpcard__icon"><svg class="pm-icon"><use href="#i-spark"></use></svg></span>
                  <div style="flex:1;min-width:0">
                    <div class="vd-kpcard__kicker">知识点 · <span id="kpOvTag">第三章 · 呼吸系统</span></div>
                    <div class="vd-kpcard__title" id="kpOvTitle">知识点标题</div>
                  </div>
                  <span class="vd-overlay__time" id="kpOvTime">02:10</span>
                </div>
                <p class="vd-kpcard__content" id="kpOvContent">知识点内容</p>
                <div class="vd-kpcard__foot">
                  <span class="vd-kpcard__hint">已暂停播放，阅读后可继续</span>
                  <button class="pm-btn pm-btn--primary pm-btn--sm" id="kpOvContinue">继续观看</button>
                </div>
              </div>
            </div>

            <!-- 知识点浮出提示 -->
            <div class="vd-kptip" id="kpTip">
              <svg class="pm-icon"><use href="#i-spark"></use></svg>
              <div>
                <div class="vd-kptip__title" id="kpTipTitle">知识点标题</div>
                <div class="vd-kptip__desc" id="kpTipDesc">内容摘要</div>
              </div>
            </div>
          </div>

          <div class="vd-controls">
            <button class="vd-controls__play" id="playBtn" title="播放 / 暂停">
              <svg class="pm-icon"><use href="#i-play"></use></svg>
            </button>
            <div class="vd-track" id="track" title="点击定位时间点">
              <div class="vd-track__played" id="played"></div>
            </div>
            <span class="vd-time" id="timeLabel">00:00 / 30:13</span>
          </div>

          <div class="pm-alert pm-alert--info" style="margin-top:14px">
            <svg class="pm-icon"><use href="#i-spark"></use></svg>
            <span>点击时间轴任意位置可快速定位；圆形节点为已插入的互动测验，视频播放到节点时会自动暂停并弹出答题卡。</span>
          </div>
        </section>

        <!-- 右：设置 -->
        <aside class="vd-side">
          <section class="vd-panel vd-panel--pad">
            <div class="pm-panel__head" style="margin-bottom:4px">
              <h2 class="pm-panel__title">互动点详情</h2>
              <button class="pm-icon-btn" title="更多"><svg class="pm-icon"><use href="#i-more"></use></svg></button>
            </div>
            <div class="vd-quiz" id="quizDetail">
              <div class="vd-quiz__head">
                <span class="pm-tag pm-tag--primary" id="dtType">单选题</span>
                <span class="pm-tag" id="dtTime">01:20</span>
              </div>
              <p class="vd-quiz__q" id="dtQuestion">下列哪项属于上呼吸道感染最常见的病原体？</p>
              <div id="dtOptions"></div>
              <div class="vd-quiz__meta">
                <span class="pm-tag pm-tag--success pm-tag--sm">正确答案 B</span>
                <span id="dtStrategy">答错回看 2 分钟</span>
              </div>
            </div>
          </section>

          <section class="vd-panel vd-panel--pad">
            <div class="pm-panel__head" style="margin-bottom:4px">
              <h2 class="pm-panel__title">测验与播放设置</h2>
              <span class="pm-tag pm-tag--warning pm-tag--sm">全局生效</span>
            </div>

            <div class="vd-set-row">
              <div>
                <div class="vd-set-row__label">学生作答后可查看答案</div>
                <div class="vd-set-row__desc">提交后展示正确答案与解析</div>
              </div>
              <button class="pm-switch is-on" data-switch aria-label="学生作答后可查看答案"></button>
            </div>

            <div class="vd-set-row">
              <div>
                <div class="vd-set-row__label">允许重复作答</div>
                <div class="vd-set-row__desc">答错后可重新选择，最多 3 次</div>
              </div>
              <button class="pm-switch is-on" data-switch aria-label="允许重复作答"></button>
            </div>

            <div class="vd-set-row" style="display:block">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:12px">
                <div>
                  <div class="vd-set-row__label">答错处理策略</div>
                  <div class="vd-set-row__desc">控制答错后能否继续观看视频</div>
                </div>
              </div>
              <div class="pm-select-wrap" style="margin-top:10px">
                <select class="pm-select" id="strategySelect">
                  <option value="allow">允许继续观看</option>
                  <option value="reviewMin" selected>不允许，回看指定时长</option>
                  <option value="reviewRange">不允许，回看指定时间段</option>
                  <option value="deny">不允许，结束本次学习</option>
                </select>
                <svg class="pm-icon"><use href="#i-chevron"></use></svg>
              </div>

              <div class="vd-cond is-on" id="condMin">
                <div class="dlg-two">
                  <div class="pm-field">
                    <label class="pm-label">回看时长（分钟）</label>
                    <input class="pm-input" type="number" value="2" min="1" max="60">
                  </div>
                  <div class="pm-field">
                    <label class="pm-label">回看次数上限</label>
                    <input class="pm-input" type="number" value="3" min="1" max="10">
                  </div>
                </div>
              </div>

              <div class="vd-cond" id="condRange">
                <div class="dlg-two">
                  <div class="pm-field">
                    <label class="pm-label">回看起始时间</label>
                    <input class="pm-input" type="text" value="00:40" placeholder="mm:ss">
                  </div>
                  <div class="pm-field">
                    <label class="pm-label">回看结束时间</label>
                    <input class="pm-input" type="text" value="02:40" placeholder="mm:ss">
                  </div>
                </div>
              </div>
            </div>

            <button class="pm-btn pm-btn--secondary pm-btn--pill" style="width:100%;margin-top:16px" id="addQuizBtn2">
              <svg class="pm-icon"><use href="#i-plus"></use></svg>在当前位置插入测验
            </button>
          </section>
        </aside>
      </div>

      <!-- 互动点列表 -->
      <section class="pm-panel vd-table-wrap">
        <div class="pm-panel__head">
          <h2 class="pm-panel__title">互动点列表</h2>
          <div class="pm-toolbar__right">
            <div class="pm-search" style="width:220px">
              <input type="text" placeholder="搜索题目内容">
              <button class="pm-search__btn" type="button"><svg class="pm-icon"><use href="#i-search"></use></svg></button>
            </div>
          </div>
        </div>
        <table class="pm-table">
          <thead>
            <tr>
              <th style="width:96px">时间点</th>
              <th style="width:96px">题型</th>
              <th>题目内容</th>
              <th style="width:190px">答错策略</th>
              <th style="width:96px">状态</th>
              <th style="width:110px">操作</th>
            </tr>
          </thead>
          <tbody id="quizTbody"></tbody>
        </table>
      </section>

      <!-- 知识点列表 -->
      <section class="pm-panel vd-table-wrap">
        <div class="pm-panel__head">
          <h2 class="pm-panel__title">知识点列表</h2>
          <div class="pm-toolbar__right">
            <span class="pm-tag pm-tag--purple pm-tag--sm" id="kpCountTag">已插入 0 个知识点</span>
          </div>
        </div>
        <table class="pm-table">
          <thead>
            <tr>
              <th style="width:96px">时间点</th>
              <th style="width:230px">知识点标题</th>
              <th>内容摘要</th>
              <th style="width:110px">展示方式</th>
              <th style="width:96px">状态</th>
              <th style="width:110px">操作</th>
            </tr>
          </thead>
          <tbody id="kpTbody"></tbody>
        </table>
      </section>
    </main>
  </div>
</div>

<!-- 插入测验弹窗 -->
<div class="pm-mask" id="quizDialog">
  <div class="pm-dialog" role="dialog" aria-modal="true" aria-label="插入互动测验">
    <div class="pm-dialog__head">
      <span class="pm-dialog__title">插入互动测验</span>
      <button class="pm-icon-btn" data-close-dialog><svg class="pm-icon"><use href="#i-close"></use></svg></button>
    </div>
    <div class="pm-dialog__body">
      <div class="dlg-grid">
        <div class="pm-field">
          <label class="pm-label pm-label--required">题型</label>
          <div class="dlg-types" id="dlgTypes">
            <button class="dlg-type is-active" data-type="单选题">单选题</button>
            <button class="dlg-type" data-type="多选题">多选题</button>
            <button class="dlg-type" data-type="对错题">对错题</button>
          </div>
        </div>
        <div class="pm-field">
          <label class="pm-label pm-label--required">题干</label>
          <input class="pm-input" id="dlgQuestion" value="患者出现呼吸困难时，首选的护理措施是？" placeholder="请输入题目内容">
        </div>
        <div class="pm-field">
          <label class="pm-label pm-label--required">选项与正确答案</label>
          <div class="dlg-opts" id="dlgOptions"></div>
        </div>
        <div class="dlg-two">
          <div class="pm-field">
            <label class="pm-label pm-label--required">插入时间点</label>
            <input class="pm-input" id="dlgTime" value="05:30" placeholder="mm:ss">
            <span class="pm-help">当前播放位置：<b id="dlgCurrent">00:00</b></span>
          </div>
          <div class="pm-field">
            <label class="pm-label">答错策略</label>
            <div class="pm-select-wrap">
              <select class="pm-select" id="dlgStrategy">
                <option value="allow">允许继续观看</option>
                <option value="reviewMin" selected>回看指定时长</option>
                <option value="reviewRange">回看指定时间段</option>
                <option value="deny">结束本次学习</option>
              </select>
              <svg class="pm-icon"><use href="#i-chevron"></use></svg>
            </div>
          </div>
        </div>
        <div class="pm-alert pm-alert--info">
          <svg class="pm-icon"><use href="#i-spark"></use></svg>
          <span>插入后可在时间轴上拖动节点微调位置，不影响原始视频文件。</span>
        </div>
      </div>
    </div>
    <div class="pm-dialog__foot">
      <button class="pm-btn pm-btn--ghost" data-close-dialog>取消</button>
      <button class="pm-btn pm-btn--primary" id="dlgConfirm">插入测验</button>
    </div>
  </div>
</div>

<!-- 插入知识点弹窗 -->
<div class="pm-mask" id="kpDialog">
  <div class="pm-dialog" role="dialog" aria-modal="true" aria-label="插入知识点">
    <div class="pm-dialog__head">
      <span class="pm-dialog__title">插入知识点</span>
      <button class="pm-icon-btn" data-close-kp><svg class="pm-icon"><use href="#i-close"></use></svg></button>
    </div>
    <div class="pm-dialog__body">
      <div class="dlg-grid">
        <div class="pm-field">
          <label class="pm-label pm-label--required">知识点标题</label>
          <input class="pm-input" id="kpTitle" value="COPD 的典型临床表现" placeholder="请输入知识点标题">
        </div>
        <div class="pm-field">
          <label class="pm-label pm-label--required">知识点内容</label>
          <textarea class="pm-textarea" id="kpContent" rows="4" placeholder="请输入知识点讲解内容，将展示在视频画面内的知识点卡片中">慢性咳嗽、咳痰、气短或呼吸困难是慢阻肺的标志性症状，其中进行性加重的呼吸困难是最重要的症状。</textarea>
        </div>
        <div class="dlg-two">
          <div class="pm-field">
            <label class="pm-label">所属章节 / 标签</label>
            <input class="pm-input" id="kpTag" value="第三章 · 呼吸系统" placeholder="如：第三章 · 呼吸系统">
          </div>
          <div class="pm-field">
            <label class="pm-label pm-label--required">插入时间点</label>
            <input class="pm-input" id="kpTime" value="02:10" placeholder="mm:ss">
            <span class="pm-help">当前播放位置：<b id="kpCurrent">00:00</b></span>
          </div>
        </div>
        <div class="pm-field">
          <label class="pm-label">展示方式</label>
          <div class="dlg-types" id="kpModes">
            <button class="dlg-type is-active" data-mode="pause">暂停并弹出卡片</button>
            <button class="dlg-type" data-mode="toast">右上角浮出提示</button>
          </div>
          <span class="pm-help">暂停弹出：学生看到知识点卡片后手动继续；浮出提示：不打断播放，仅在画面内短暂提示。</span>
        </div>
        <div class="pm-alert pm-alert--info">
          <svg class="pm-icon"><use href="#i-spark"></use></svg>
          <span>知识点用于补充讲解要点，不参与作答统计；发布后会同步到学生端对应时间点。</span>
        </div>
      </div>
    </div>
    <div class="pm-dialog__foot">
      <button class="pm-btn pm-btn--ghost" data-close-kp>取消</button>
      <button class="pm-btn pm-btn--primary" id="kpConfirm">插入知识点</button>
    </div>
  </div>
</div>

<div class="pm-mask" id="delDialog">
  <div class="pm-dialog" role="dialog" aria-modal="true" aria-label="删除互动点">
    <div class="pm-dialog__head">
      <span class="pm-dialog__title">删除互动点</span>
      <button class="pm-icon-btn" data-close-del><svg class="pm-icon"><use href="#i-close"></use></svg></button>
    </div>
    <div class="pm-dialog__body">
      <p class="vd-del-text" id="delText">确定删除 <b id="delTime">04:14</b> 处的互动点吗？删除后学生端将同步移除该题目，且不可恢复。</p>
    </div>
    <div class="pm-dialog__foot">
      <button class="pm-btn pm-btn--ghost" data-close-del>取消</button>
      <button class="pm-btn pm-btn--danger" id="delConfirm">确认删除</button>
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
  var DURATION = 1813; // 30:13，元数据加载后以实际时长为准
  var current = 0;
  var playing = false;
  var fired = new Set();
  var firedKp = new Set();
  var selectedId = 1;
  var selectedKpId = null;
  var activeQuiz = null;
  var answerState = []; // 用户选择
  var STORAGE_KEY = 'pm_video_quiz_config_v1';
  var useSavedTimes = false;

  var quizzes = [
    {
      id: 1, time: 254, type: '单选题',
      question: '下列哪项属于上呼吸道感染最常见的病原体？',
      options: ['肺炎链球菌', '鼻病毒', '腺病毒', '流感嗜血杆菌'],
      answer: [1], strategy: 'reviewMin', strategyText: '答错回看 2 分钟'
    },
    {
      id: 2, time: 753, type: '多选题',
      question: '评估患者呼吸功能时，需要重点观察哪些指标？',
      options: ['呼吸频率', '血氧饱和度', '瞳孔对光反射', '呼吸困难程度'],
      answer: [0, 1, 3], strategy: 'allow', strategyText: '允许继续观看'
    },
    {
      id: 3, time: 1088, type: '对错题',
      question: '为成人进行吸痰操作时，每次吸引时间应控制在 15 秒以内。',
      options: ['正确', '错误'],
      answer: [0], strategy: 'reviewRange', strategyText: '答错回看 00:40-02:40'
    },
    {
      id: 4, time: 1505, type: '单选题',
      question: '气道异物梗阻患者尚能有效咳嗽时，首要处理是？',
      options: ['立即海姆立克急救', '鼓励其用力咳嗽', '给予吸氧', '立即气管插管'],
      answer: [1], strategy: 'deny', strategyText: '答错结束本次学习'
    }
  ];

  // 知识点：不参与作答统计，按时间点在视频内弹卡片或浮出提示
  var knowledgePoints = [
    {
      id: 1, time: 127, title: 'COPD 的典型临床表现', tag: '第三章 · 呼吸系统', mode: 'pause',
      content: '慢性咳嗽、咳痰、气短或呼吸困难是慢阻肺的标志性症状，其中进行性加重的呼吸困难是最重要的症状。'
    },
    {
      id: 2, time: 526, title: '呼吸功能评估要点', tag: '第三章 · 呼吸系统', mode: 'toast',
      content: '重点观察呼吸频率、节律、深度与血氧饱和度，结合呼吸困难分级判断病情严重程度。'
    }
  ];

  var $ = function(s){ return document.querySelector(s); };
  var $$ = function(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); };

  function pad(n){ return n < 10 ? '0' + n : '' + n; }
  function fmt(sec){
    sec = Math.max(0, Math.min(DURATION, Math.round(sec)));
    return pad(Math.floor(sec / 60)) + ':' + pad(sec % 60);
  }
  function parseTime(str){
    var m = String(str).trim().match(/^(\d{1,2}):(\d{2})$/);
    if(!m) return null;
    var t = parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
    return t <= DURATION ? t : null;
  }

  /* ---------- 时间轴 ---------- */
  function renderMarks(){
    $$('.vd-mark').forEach(function(el){ el.remove(); });
    quizzes.forEach(function(q){
      var b = document.createElement('button');
      b.className = 'vd-mark' + (q.id === selectedId ? ' is-active' : '');
      b.style.left = (q.time / DURATION * 100) + '%';
      b.title = fmt(q.time) + ' · ' + q.type + ' · ' + q.question;
      b.addEventListener('click', function(e){
        e.stopPropagation();
        seek(q.time);
        selectQuiz(q.id);
      });
      $('#track').appendChild(b);
    });
    knowledgePoints.forEach(function(kp){
      var b = document.createElement('button');
      b.className = 'vd-mark vd-mark--kp' + (kp.id === selectedKpId ? ' is-active' : '');
      b.style.left = (kp.time / DURATION * 100) + '%';
      b.title = fmt(kp.time) + ' · 知识点 · ' + kp.title;
      b.addEventListener('click', function(e){
        e.stopPropagation();
        seek(kp.time);
        showToast('已定位到知识点「' + kp.title + '」');
      });
      $('#track').appendChild(b);
    });
  }

  function updateTimeUI(){
    $('#played').style.width = (current / DURATION * 100) + '%';
    $('#timeLabel').textContent = fmt(current) + ' / ' + fmt(DURATION);
  }

  function seek(t){
    current = Math.max(0, Math.min(DURATION, t));
    if(video.readyState >= 1){
      try { video.currentTime = current; } catch(e) {}
    }
    fired = new Set(quizzes.filter(function(q){ return q.time < current - 0.2; }).map(function(q){ return q.id; }));
    firedKp = new Set(knowledgePoints.filter(function(kp){ return kp.time < current - 0.2; }).map(function(kp){ return kp.id; }));
    updateTimeUI();
  }

  function saveConfig(){
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        duration: DURATION,
        quizzes: quizzes.map(function(q){
          return { id: q.id, time: q.time, type: q.type, question: q.question,
                   options: q.options, answer: q.answer, strategy: q.strategy, strategyText: q.strategyText };
        }),
        points: knowledgePoints.map(function(kp){
          return { id: kp.id, time: kp.time, title: kp.title, content: kp.content, tag: kp.tag, mode: kp.mode };
        })
      }));
      return true;
    } catch(e) { return false; }
  }

  var dirty = false;
  function markDirty(){
    dirty = true;
    if($('#dirtyTag')) $('#dirtyTag').style.display = '';
  }
  function clearDirty(){
    dirty = false;
    if($('#dirtyTag')) $('#dirtyTag').style.display = 'none';
  }

  function loadConfig(){
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if(!raw) return false;
      var cfg = JSON.parse(raw);
      if(!cfg || !Array.isArray(cfg.quizzes)) return false;
      var valid = cfg.quizzes.filter(function(q){
        return q && typeof q.question === 'string' && Array.isArray(q.options) &&
               Array.isArray(q.answer) && typeof q.time === 'number' && q.answer.length;
      });
      quizzes = valid;
      if(Array.isArray(cfg.points)){
        knowledgePoints = cfg.points.filter(function(kp){
          return kp && typeof kp.title === 'string' && typeof kp.time === 'number';
        });
      } else {
        knowledgePoints = [];
      }
      if(cfg.duration && !isNaN(cfg.duration)) DURATION = Math.round(cfg.duration);
      useSavedTimes = true;
      return true;
    } catch(e) { return false; }
  }

  function setDuration(seconds){
    if(!seconds || isNaN(seconds)) return;
    DURATION = Math.round(seconds);
    if(!useSavedTimes){
      var fracs = [0.14, 0.415, 0.60, 0.83];
      quizzes.forEach(function(q, i){ q.time = Math.round(DURATION * fracs[i]); });
      var kpFracs = [0.07, 0.29];
      knowledgePoints.forEach(function(kp, i){ kp.time = Math.round(DURATION * (kpFracs[i] || 0.5)); });
    }
    renderMarks();
    renderTable();
    renderKpTable();
    selectQuiz(selectedId);
    updateTimeUI();
  }

  function syncPlayIcon(){
    var icon = playing ? '#i-close' : '#i-play';
    $('#playBtn').innerHTML = '<svg class="pm-icon"><use href="' + icon + '"></use></svg>';
    $('#playBtn').title = playing ? '暂停' : '播放';
  }

  function setPlaying(on){
    if(on){
      var p = video.play();
      if(p && p.catch){ p.catch(function(){ showToast('请点击视频区域开始播放'); }); }
    } else {
      video.pause();
    }
  }

  video.addEventListener('play', function(){
    playing = true;
    $('#stage').classList.add('has-started');
    syncPlayIcon();
  });
  video.addEventListener('pause', function(){
    playing = false;
    syncPlayIcon();
  });
  video.addEventListener('ended', function(){
    playing = false;
    syncPlayIcon();
    showToast('本节视频已播放完毕');
  });
  video.addEventListener('timeupdate', function(){
    var prev = current;
    current = video.currentTime;
    updateTimeUI();
    if(video.paused) return;
    for(var i = 0; i < quizzes.length; i++){
      var q = quizzes[i];
      if(!fired.has(q.id) && prev < q.time && current >= q.time){
        fired.add(q.id);
        video.pause();
        openOverlay(q);
        return;
      }
    }
    for(var j = 0; j < knowledgePoints.length; j++){
      var kp = knowledgePoints[j];
      if(!firedKp.has(kp.id) && prev < kp.time && current >= kp.time){
        firedKp.add(kp.id);
        if(kp.mode === 'toast'){
          showKpTip(kp);
        } else {
          video.pause();
          openKpCard(kp);
          return;
        }
      }
    }
  });
  video.addEventListener('loadedmetadata', function(){
    setDuration(video.duration);
    try { video.currentTime = 0.2; } catch(e) {}
  });

  $('#stage').addEventListener('click', function(e){
    if(e.target.closest('.vd-overlay') || e.target.closest('.vd-stage__play') || e.target.closest('.vd-kptip')) return;
    setPlaying(video.paused);
  });
  $('#track').addEventListener('click', function(e){
    var rect = this.getBoundingClientRect();
    var ratio = (e.clientX - rect.left) / rect.width;
    seek(ratio * DURATION);
  });
  $('#playBtn').addEventListener('click', function(e){ e.stopPropagation(); setPlaying(video.paused); });
  $('#stagePlay').addEventListener('click', function(e){ e.stopPropagation(); setPlaying(video.paused); });

  /* ---------- 视频内答题 ---------- */
  function openOverlay(q){
    video.pause();
    activeQuiz = q;
    answerState = [];
    $('#ovType').textContent = q.type;
    $('#ovTime').textContent = fmt(q.time);
    $('#ovQuestion').textContent = q.question;
    $('#ovFeedback').classList.remove('is-open');
    $('#ovFeedbackBox').className = 'pm-alert pm-alert--success';
    $('#ovSubmitRow').style.display = 'flex';
    $('#ovReviewBtn').style.display = 'none';

    var box = $('#ovOptions');
    box.innerHTML = '';
    q.options.forEach(function(text, i){
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'vd-opt';
      b.dataset.index = i;
      b.innerHTML = '<span class="vd-opt__key">' + String.fromCharCode(65 + i) + '</span><span>' + text + '</span>';
      b.addEventListener('click', function(){ pickOption(i); });
      box.appendChild(b);
    });
    $('#overlay').classList.add('is-open');
  }

  function pickOption(i){
    if(!activeQuiz || $('#ovFeedback').classList.contains('is-open')) return;
    var multi = activeQuiz.type === '多选题';
    if(multi){
      var idx = answerState.indexOf(i);
      if(idx > -1){ answerState.splice(idx, 1); } else { answerState.push(i); }
    } else {
      answerState = [i];
    }
    $$('#ovOptions .vd-opt').forEach(function(el){
      var k = parseInt(el.dataset.index, 10);
      el.classList.toggle('is-picked', answerState.indexOf(k) > -1);
    });
  }

  $('#ovSubmitBtn').addEventListener('click', function(){
    if(!activeQuiz) return;
    if(!answerState.length){ showToast('请先选择答案'); return; }
    var correct = activeQuiz.answer.slice().sort().join(',');
    var picked = answerState.slice().sort().join(',');
    var ok = correct === picked;

    $$('#ovOptions .vd-opt').forEach(function(el){
      var k = parseInt(el.dataset.index, 10);
      el.disabled = true;
      if(activeQuiz.answer.indexOf(k) > -1) el.classList.add('is-right');
      else if(answerState.indexOf(k) > -1) el.classList.add('is-wrong');
    });

    $('#ovSubmitRow').style.display = 'none';
    $('#ovFeedback').classList.add('is-open');
    $('#ovFeedbackBox').className = 'pm-alert ' + (ok ? 'pm-alert--success' : 'pm-alert--danger');
    $('#ovFeedbackBox').querySelector('.pm-icon use').setAttribute('href', ok ? '#i-check' : '#i-close');
    $('#ovFeedbackText').textContent = ok
      ? '回答正确！正确答案：' + activeQuiz.answer.map(function(i){ return String.fromCharCode(65 + i); }).join('、')
      : '回答错误。正确答案：' + activeQuiz.answer.map(function(i){ return String.fromCharCode(65 + i); }).join('、');

    var reviewBtn = $('#ovReviewBtn');
    var continueBtn = $('#ovContinueBtn');
    reviewBtn.style.display = 'none';
    continueBtn.style.display = 'inline-flex';

    if(!ok){
      if(activeQuiz.strategy === 'reviewMin'){
        reviewBtn.style.display = 'inline-flex';
        reviewBtn.textContent = '回看 2 分钟';
        reviewBtn.onclick = function(){ closeOverlay(); seek(Math.max(0, activeQuiz.time - 120)); setPlaying(true); showToast('已回到 ' + fmt(current) + '，请重新学习'); };
        continueBtn.style.display = 'none';
      } else if(activeQuiz.strategy === 'reviewRange'){
        reviewBtn.style.display = 'inline-flex';
        reviewBtn.textContent = '回看 00:40 - 02:40';
        reviewBtn.onclick = function(){ closeOverlay(); seek(40); setPlaying(true); showToast('已定位到指定回看时间段'); };
        continueBtn.style.display = 'none';
      } else if(activeQuiz.strategy === 'deny'){
        continueBtn.textContent = '结束学习';
        continueBtn.onclick = function(){ closeOverlay(); seek(0); showToast('本次学习已结束，可稍后重新进入'); };
      } else {
        continueBtn.textContent = '继续观看';
        continueBtn.onclick = function(){ closeOverlay(); setPlaying(true); };
      }
    } else {
      continueBtn.textContent = '继续观看';
      continueBtn.onclick = function(){ closeOverlay(); setPlaying(true); };
    }
  });

  function closeOverlay(){
    $('#overlay').classList.remove('is-open');
    activeQuiz = null;
  }

  /* ---------- 视频内知识点 ---------- */
  function openKpCard(kp){
    video.pause();
    selectedKpId = kp.id;
    $('#kpOvTag').textContent = kp.tag || '知识点';
    $('#kpOvTitle').textContent = kp.title;
    $('#kpOvContent').textContent = kp.content || '';
    $('#kpOvTime').textContent = fmt(kp.time);
    $('#kpOverlay').classList.add('is-open');
    renderMarks();
  }

  function closeKpCard(){
    $('#kpOverlay').classList.remove('is-open');
  }

  $('#kpOvContinue').addEventListener('click', function(){
    closeKpCard();
    setPlaying(true);
  });

  var kpTipTimer = null;
  function showKpTip(kp){
    $('#kpTipTitle').textContent = kp.title;
    $('#kpTipDesc').textContent = kp.content || '';
    $('#kpTip').classList.add('is-open');
    if(kpTipTimer) clearTimeout(kpTipTimer);
    kpTipTimer = setTimeout(function(){ $('#kpTip').classList.remove('is-open'); }, 4500);
  }

  function renderKpTable(){
    var tbody = $('#kpTbody');
    if(!tbody) return;
    tbody.innerHTML = '';
    if($('#kpCountTag')) $('#kpCountTag').textContent = '已插入 ' + knowledgePoints.length + ' 个知识点';
    knowledgePoints.slice().sort(function(a, b){ return a.time - b.time; }).forEach(function(kp){
      var tr = document.createElement('tr');
      tr.innerHTML =
        '<td><span class="vd-table__time vd-table__time--kp">' + fmt(kp.time) + '</span></td>' +
        '<td class="pm-line1" title="' + kp.title + '">' + kp.title + '</td>' +
        '<td class="pm-muted pm-line1" style="max-width:360px" title="' + (kp.content || '') + '">' + (kp.content || '—') + '</td>' +
        '<td><span class="pm-tag ' + (kp.mode === 'toast' ? 'pm-tag--warning' : 'pm-tag--purple') + ' pm-tag--sm">' +
          (kp.mode === 'toast' ? '浮出提示' : '暂停弹出') + '</span></td>' +
        '<td><span class="pm-tag pm-tag--success pm-tag--sm"><span class="pm-dot"></span>已发布</span></td>' +
        '<td><div class="vd-row-actions">' +
          '<button class="pm-btn pm-btn--text pm-btn--sm" data-kp-locate="' + kp.id + '">定位</button>' +
          '<button class="pm-btn pm-btn--text pm-btn--sm" data-kp-delete="' + kp.id + '">删除</button>' +
        '</div></td>';
      tr.querySelector('[data-kp-locate]').addEventListener('click', function(){
        selectedKpId = kp.id;
        seek(kp.time);
        renderMarks();
        showToast('已定位到 ' + fmt(kp.time) + ' 的知识点');
      });
      tr.querySelector('[data-kp-delete]').addEventListener('click', function(e){
        e.stopPropagation();
        askDeleteKp(kp.id);
      });
      tbody.appendChild(tr);
    });
    if(!knowledgePoints.length){
      tbody.innerHTML = '<tr><td colspan="6" class="pm-muted" style="text-align:center;padding:28px 0">' +
        '暂无知识点，点击工具条「插入知识点」创建</td></tr>';
    }
  }

  /* ---------- 互动点详情 ---------- */
  function selectQuiz(id){
    selectedId = id;
    var q = quizzes.filter(function(x){ return x.id === id; })[0];
    if(!q) return;
    $('#dtType').textContent = q.type;
    $('#dtTime').textContent = fmt(q.time);
    $('#dtQuestion').textContent = q.question;
    var box = $('#dtOptions');
    box.innerHTML = '';
    q.options.forEach(function(text, i){
      var div = document.createElement('div');
      div.className = 'vd-quiz__opt' + (q.answer.indexOf(i) > -1 ? ' is-right' : '');
      div.innerHTML = '<span>' + String.fromCharCode(65 + i) + '.</span><span>' + text + '</span>' +
        (q.answer.indexOf(i) > -1 ? '<svg class="pm-icon pm-icon--sm" style="margin-left:auto"><use href="#i-check"></use></svg>' : '');
      box.appendChild(div);
    });
    $('#dtStrategy').textContent = q.strategyText;
    renderMarks();
    renderTable();
  }

  /* ---------- 列表 ---------- */
  function renderTable(){
    var tbody = $('#quizTbody');
    tbody.innerHTML = '';
    if($('#quizCountTag')){
      $('#quizCountTag').textContent = '已插入 ' + quizzes.length + ' 个互动点';
    }
    quizzes.slice().sort(function(a,b){ return a.time - b.time; }).forEach(function(q){
      var tr = document.createElement('tr');
      tr.innerHTML =
        '<td><span class="vd-table__time">' + fmt(q.time) + '</span></td>' +
        '<td><span class="pm-tag pm-tag--primary pm-tag--sm">' + q.type + '</span></td>' +
        '<td class="pm-line1" style="max-width:360px" title="' + q.question + '">' + q.question + '</td>' +
        '<td class="pm-muted">' + q.strategyText + '</td>' +
        '<td><span class="pm-tag pm-tag--success pm-tag--sm"><span class="pm-dot"></span>已发布</span></td>' +
        '<td><div class="vd-row-actions">' +
          '<button class="pm-btn pm-btn--text pm-btn--sm" data-locate="' + q.id + '">定位</button>' +
          '<button class="pm-btn pm-btn--text pm-btn--sm" data-delete="' + q.id + '">删除</button>' +
        '</div></td>';
      tr.querySelector('[data-locate]').addEventListener('click', function(){
        seek(q.time); selectQuiz(q.id); showToast('已定位到 ' + fmt(q.time));
      });
      tr.querySelector('[data-delete]').addEventListener('click', function(e){
        e.stopPropagation();
        askDelete(q.id);
      });
      tbody.appendChild(tr);
    });
    if(!quizzes.length){
      tbody.innerHTML = '<tr><td colspan="6" class="pm-muted" style="text-align:center;padding:28px 0">' +
        '暂无互动点，点击右上角「添加互动点」创建</td></tr>';
    }
  }

  /* ---------- 设置联动 ---------- */
  $('#strategySelect').addEventListener('change', function(){
    $('#condMin').classList.toggle('is-on', this.value === 'reviewMin');
    $('#condRange').classList.toggle('is-on', this.value === 'reviewRange');
    showToast('答错策略已更新');
  });

  $$('[data-switch]').forEach(function(sw){
    sw.addEventListener('click', function(){
      sw.classList.toggle('is-on');
      showToast(sw.classList.contains('is-on') ? '设置已开启' : '设置已关闭');
    });
  });

  /* ---------- 插入测验弹窗 ---------- */
  var dlgType = '单选题';
  var dlgCorrect = [0];

  function buildDlgOptions(){
    var box = $('#dlgOptions');
    box.innerHTML = '';
    var opts = dlgType === '对错题' ? ['正确', '错误'] : ['立即给予高流量吸氧', '协助患者取半坐卧位', '鼓励患者下床活动', '限制患者饮水'];
    dlgCorrect = [0];
    opts.forEach(function(text, i){
      var row = document.createElement('div');
      row.className = 'dlg-opt';
      row.innerHTML =
        '<input class="pm-input" data-opt="' + i + '" value="' + text + '">' +
        '<label class="dlg-opt__flag"><input type="' + (dlgType === '多选题' ? 'checkbox' : 'radio') + '" name="dlgCorrect" ' + (i === 0 ? 'checked' : '') + ' data-correct="' + i + '">正确</label>';
      box.appendChild(row);
    });
    box.onchange = function(e){
      if(e.target.name !== 'dlgCorrect') return;
      if(dlgType === '多选题'){
        dlgCorrect = $$('#dlgOptions [data-correct]').filter(function(x){ return x.checked; }).map(function(x){ return parseInt(x.dataset.correct, 10); });
      } else {
        dlgCorrect = [parseInt(e.target.dataset.correct, 10)];
      }
    };
  }

  $$('#dlgTypes .dlg-type').forEach(function(btn){
    btn.addEventListener('click', function(){
      $$('#dlgTypes .dlg-type').forEach(function(b){ b.classList.remove('is-active'); });
      btn.classList.add('is-active');
      dlgType = btn.dataset.type;
      buildDlgOptions();
    });
  });

  function openDialog(){
    $('#dlgCurrent').textContent = fmt(current);
    $('#dlgTime').value = fmt(current);
    $('#quizDialog').classList.add('is-open');
  }
  function closeDialog(){ $('#quizDialog').classList.remove('is-open'); }

  $('#addQuizBtn').addEventListener('click', openDialog);
  $('#addQuizBtn2').addEventListener('click', openDialog);
  $$('[data-close-dialog]').forEach(function(b){ b.addEventListener('click', closeDialog); });
  $('#quizDialog').addEventListener('click', function(e){ if(e.target === this) closeDialog(); });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape'){ closeDialog(); closeKpDialog(); }
  });

  $('#dlgConfirm').addEventListener('click', function(){
    var qText = $('#dlgQuestion').value.trim();
    var timeText = $('#dlgTime').value.trim();
    var t = parseTime(timeText);
    if(!qText){ showToast('请填写题干'); return; }
    if(t === null){ showToast('时间点格式应为 mm:ss，且在视频时长内'); return; }
    var options = $$('#dlgOptions [data-opt]').map(function(inp){ return inp.value.trim() || '选项'; });
    if(!dlgCorrect.length){ showToast('请选择正确答案'); return; }

    var strategy = $('#dlgStrategy').value;
    var strategyText = strategy === 'allow' ? '允许继续观看'
      : strategy === 'reviewMin' ? '答错回看 2 分钟'
      : strategy === 'reviewRange' ? '答错回看 00:40-02:40'
      : '答错结束本次学习';

    var id = quizzes.length ? Math.max.apply(null, quizzes.map(function(q){ return q.id; })) + 1 : 1;
    quizzes.push({
      id: id, time: t, type: dlgType, question: qText,
      options: options, answer: dlgCorrect.slice(), strategy: strategy, strategyText: strategyText
    });
    useSavedTimes = true;
    markDirty();
    renderMarks();
    renderTable();
    selectQuiz(id);
    seek(t);
    closeDialog();
    showToast('互动测验已插入 ' + fmt(t));
  });

  /* ---------- 插入知识点弹窗 ---------- */
  var kpMode = 'pause';

  function openKpDialog(){
    $('#kpCurrent').textContent = fmt(current);
    $('#kpTime').value = fmt(current);
    $('#kpDialog').classList.add('is-open');
  }
  function closeKpDialog(){ $('#kpDialog').classList.remove('is-open'); }

  $$('#kpModes .dlg-type').forEach(function(btn){
    btn.addEventListener('click', function(){
      $$('#kpModes .dlg-type').forEach(function(b){ b.classList.remove('is-active'); });
      btn.classList.add('is-active');
      kpMode = btn.dataset.mode;
    });
  });

  $('#addKpBtn').addEventListener('click', openKpDialog);
  $$('[data-close-kp]').forEach(function(b){ b.addEventListener('click', closeKpDialog); });
  $('#kpDialog').addEventListener('click', function(e){ if(e.target === this) closeKpDialog(); });

  $('#kpConfirm').addEventListener('click', function(){
    var title = $('#kpTitle').value.trim();
    var content = $('#kpContent').value.trim();
    var tag = $('#kpTag').value.trim();
    var t = parseTime($('#kpTime').value.trim());
    if(!title){ showToast('请填写知识点标题'); return; }
    if(!content){ showToast('请填写知识点内容'); return; }
    if(t === null){ showToast('时间点格式应为 mm:ss，且在视频时长内'); return; }

    var id = knowledgePoints.length ? Math.max.apply(null, knowledgePoints.map(function(kp){ return kp.id; })) + 1 : 1;
    knowledgePoints.push({ id: id, time: t, title: title, content: content, tag: tag || '未分类', mode: kpMode });
    useSavedTimes = true;
    markDirty();
    selectedKpId = id;
    renderMarks();
    renderKpTable();
    seek(t);
    closeKpDialog();
    showToast('知识点已插入 ' + fmt(t) + '，发布后学生端同步');
  });

  /* ---------- Toast ---------- */
  var toastTimer = null;
  function showToast(msg){
    $('#toastText').textContent = msg;
    $('#toastWrap').classList.add('is-open');
    if(toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ $('#toastWrap').classList.remove('is-open'); }, 1800);
  }

  /* ---------- 其他入口 ---------- */
  /* ---------- 删除互动点 / 知识点 ---------- */
  var pendingDelete = null;

  function askDelete(id){
    var q = quizzes.filter(function(x){ return x.id === id; })[0];
    if(!q) return;
    pendingDelete = { kind: 'quiz', id: id };
    $('#delDialog').querySelector('.pm-dialog__title').textContent = '删除互动点';
    $('#delText').innerHTML = '确定删除 <b id="delTime">' + fmt(q.time) + '</b> 处的互动点吗？' +
      '删除后学生端将同步移除该题目，且不可恢复。';
    $('#delDialog').classList.add('is-open');
  }

  function askDeleteKp(id){
    var kp = knowledgePoints.filter(function(x){ return x.id === id; })[0];
    if(!kp) return;
    pendingDelete = { kind: 'kp', id: id };
    $('#delDialog').querySelector('.pm-dialog__title').textContent = '删除知识点';
    $('#delText').innerHTML = '确定删除 <b id="delTime">' + fmt(kp.time) + '</b> 处的知识点「' + kp.title + '」吗？' +
      '删除后学生端将同步移除该知识点，且不可恢复。';
    $('#delDialog').classList.add('is-open');
  }

  function closeDel(){
    $('#delDialog').classList.remove('is-open');
    pendingDelete = null;
  }

  function clearDetail(){
    selectedId = null;
    $('#dtType').textContent = '—';
    $('#dtTime').textContent = '--:--';
    $('#dtQuestion').textContent = '暂无互动点';
    $('#dtOptions').innerHTML = '';
    $('#dtStrategy').textContent = '—';
  }

  $('#delConfirm').addEventListener('click', function(){
    if(!pendingDelete) return;
    var target = pendingDelete;
    closeDel();

    if(target.kind === 'kp'){
      knowledgePoints = knowledgePoints.filter(function(kp){ return kp.id !== target.id; });
      if(selectedKpId === target.id) selectedKpId = null;
      markDirty();
      renderMarks();
      renderKpTable();
      showToast('知识点已删除，发布后学生端同步更新');
      return;
    }

    var delId = target.id;
    quizzes = quizzes.filter(function(q){ return q.id !== delId; });
    markDirty();
    if(!quizzes.length){
      clearDetail();
      renderMarks();
      renderTable();
    } else if(!quizzes.some(function(q){ return q.id === selectedId; })){
      selectQuiz(quizzes[0].id);
    } else {
      selectQuiz(selectedId);
    }
    showToast('互动点已删除，学生端将同步更新');
  });

  $$('[data-close-del]').forEach(function(btn){
    btn.addEventListener('click', closeDel);
  });

  $('#publishBtn').addEventListener('click', function(){
    var ok = saveConfig();
    if(ok) clearDirty();
    showToast(ok ? '互动测验配置已保存并发布，学生端将自动同步' : '当前环境无法写入本地存储，仅本次会话生效');
  });
  $('#previewBtn').addEventListener('click', function(){
    setPlaying(false);
    var w = window.open('studentVideoQuiz.html', '_blank');
    if(dirty){
      showToast('预览为已发布内容，当前修改需「保存并发布」后才会同步');
    } else {
      showToast(w ? '已打开学生端预览' : '浏览器拦截了弹窗，请允许后重试');
    }
  });
  $$('[data-tip]').forEach(function(b){
    b.addEventListener('click', function(){ showToast(b.getAttribute('data-tip') + '：已打开素材面板（演示）'); });
  });

  /* ---------- 初始化 ---------- */
  loadConfig();
  buildDlgOptions();
  renderMarks();
  renderTable();
  renderKpTable();
  if(quizzes.length) selectQuiz(quizzes[0].id); else clearDetail();
  updateTimeUI();
  if(video.readyState >= 1){
    setDuration(video.duration);
    try { video.currentTime = 0.2; } catch(e) {}
  }
})();
</script>
</body>
</html>
```
