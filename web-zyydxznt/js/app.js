/* ============================================================
   中医临床思维训练平台 · 共享交互逻辑（多页版）
   ============================================================ */
(function () {
  "use strict";

  /* ---------------- 图标库 ---------------- */
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2z"/><path d="M4 19a2 2 0 0 1 2-2h14"/>',
    chat: '<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/>',
    feedback: '<path d="M4 4h16v12H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
    path: '<circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v4M12 11c0 4-3 4-4.5 6M12 11c0 4 3 4 4.5 6"/>',
    profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    resource: '<path d="M3 6h18M3 12h18M3 18h18"/><rect x="6" y="2" width="12" height="4" rx="1"/><rect x="6" y="14" width="12" height="4" rx="1"/>',
    course: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 2v4M16 2v4M3 9h18"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
  };

  /* ---------------- 导航配置 ---------------- */
  const NAV = {
    student: [
      { key: "home", label: "首页", icon: "home", file: "index.html" },
      { key: "caselib", label: "病例库", icon: "book", file: "caselib.html" },
      { key: "simulate", label: "临床模拟", icon: "chat", file: "simulate.html" },
      { key: "feedback", label: "训练反馈", icon: "feedback", file: "feedback.html" },
      { key: "path", label: "学习路径", icon: "path", file: "path.html" },
      { key: "profile", label: "学习画像", icon: "profile", file: "profile.html" },
    ],
    teacher: [
      { key: "analysis", label: "学情分析", icon: "chart", file: "analysis.html" },
      { key: "caseManage", label: "案例训练", icon: "book", file: "case-manage.html" },
      { key: "resource", label: "知识资源", icon: "resource", file: "resource.html" },
      { key: "courseManage", label: "课程管理", icon: "course", file: "course-manage.html" },
    ],
  };
  const USER = {
    student: { name: "苏欣欣", grade: "2020 级中医学", initial: "苏" },
    teacher: { name: "王教授", grade: "中医学教研室", initial: "王" },
  };

  const page = document.body.dataset.page || "home";
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  let role = store.get("tcm_role") || document.body.dataset.role || "student";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------------- 共享外壳（侧边栏） ---------------- */
  function renderShell() {
    const sb = $("#sidebar");
    if (!sb) return;
    const items = NAV[role] || NAV.student;
    const u = USER[role] || USER.student;
    sb.innerHTML = `
      <div class="brand">
        <div class="brand-mark">医</div>
        <div class="brand-text"><span class="brand-name">中医临床思维</span><span class="brand-sub">训练平台</span></div>
      </div>
      <div class="role-toggle">
        <button class="role-btn ${role === "student" ? "is-active" : ""}" data-role-btn="student">学生端</button>
        <button class="role-btn ${role === "teacher" ? "is-active" : ""}" data-role-btn="teacher">教师端</button>
      </div>
      <nav class="nav">
        ${items.map((it) => `
          <a class="nav-item ${it.key === page ? "is-active" : ""}" href="${it.file}">
            <svg viewBox="0 0 24 24">${ICONS[it.icon] || ""}</svg><span>${it.label}</span>
          </a>`).join("")}
      </nav>
      <div class="sidebar-footer">
        <div class="avatar">${u.initial}</div>
        <div class="user-meta"><span class="user-name">${u.name}</span><span class="user-grade">${u.grade}</span></div>
        <button class="bell" id="bell-btn" aria-label="通知"><svg viewBox="0 0 24 24">${ICONS.bell}</svg></button>
      </div>`;

    $$("[data-role-btn]", sb).forEach((btn) =>
      btn.addEventListener("click", () => {
        const r = btn.dataset.roleBtn;
        store.set("tcm_role", r);
        location.href = r === "student" ? "index.html" : "analysis.html";
      })
    );
    const bell = $("#bell-btn");
    if (bell) bell.addEventListener("click", showNotifications);
  }

  /* ---------------- 弹窗系统 ---------------- */
  function openModal(opts) {
    let m = $("#modal");
    if (!m) {
      m = document.createElement("div");
      m.id = "modal";
      m.className = "modal";
      document.body.appendChild(m);
    }
    m.innerHTML = `
      <div class="modal-mask" data-close></div>
      <div class="modal-dialog">
        <div class="modal-head"><h3>${opts.title || ""}</h3><button class="modal-close" data-close>×</button></div>
        <div class="modal-body">${opts.body || ""}</div>
        ${opts.footer ? `<div class="modal-foot">${opts.footer}</div>` : ""}
      </div>`;
    m.classList.add("is-open");
    $$("[data-close]", m).forEach((el) => el.addEventListener("click", closeModal));
  }
  function closeModal() {
    const m = $("#modal");
    if (m) m.classList.remove("is-open");
  }

  function showNotifications() {
    openModal({
      title: "通知",
      body: `
        <div class="notify-item"><span class="dot"></span><div><b>训练反馈已生成</b><p>头痛病例 · 本次训练反馈已更新，请查看。</p><small>10 分钟前</small></div></div>
        <div class="notify-item"><span class="dot warn"></span><div><b>教师布置了新任务</b><p>「四诊采集综合训练」截止 10 月 8 日。</p><small>2 小时前</small></div></div>
        <div class="notify-item"><span class="dot"></span><div><b>知识点已推荐</b><p>《舌象信息与辨证依据》与你上次训练相关。</p><small>昨天</small></div></div>
        <div class="notify-item"><span class="dot"></span><div><b>病例库更新</b><p>新增「眩晕」「失眠」两个教学病例，欢迎训练。</p><small>2 天前</small></div></div>
        <div class="notify-item"><span class="dot warn"></span><div><b>训练任务即将截止</b><p>「头痛病例专项训练」将于 10 月 5 日截止，请尽快完成。</p><small>3 天前</small></div></div>`,
    });
  }

  function showToast(text) {
    let t = $("#toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "toast";
      t.style.cssText = "position:fixed;bottom:30px;left:50%;transform:translateX(-50%);max-width:520px;background:#1F3A2D;color:#fff;padding:13px 20px;border-radius:12px;font-size:13.5px;box-shadow:0 10px 30px rgba(0,0,0,.25);z-index:999;opacity:0;transition:.3s;";
      document.body.appendChild(t);
    }
    t.textContent = text;
    requestAnimationFrame(() => (t.style.opacity = "1"));
    clearTimeout(t._timer);
    t._timer = setTimeout(() => (t.style.opacity = "0"), 3200);
  }

  /* ---------------- 图表 ---------------- */
  function ringChart(container, data) {
    const r = 40, C = 2 * Math.PI * r;
    container.innerHTML = data.map((d) => `
      <div class="ring">
        <div class="ring-chart">
          <svg viewBox="0 0 100 100">
            <circle class="track" cx="50" cy="50" r="${r}"/>
            <circle class="value" cx="50" cy="50" r="${r}" stroke="${d.color}" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-off="${C * (1 - d.value / 100)}"/>
          </svg>
          <div class="ring-num">${d.value}</div>
        </div>
        <span class="ring-label">${d.label}</span>
      </div>`).join("");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      $$(".ring-chart .value", container).forEach((c) => (c.style.strokeDashoffset = c.dataset.off));
    }));
  }

  function barChart(container, data) {
    container.innerHTML = data.map((d) => `
      <div class="bar-row ${d.weak ? "weak" : ""}">
        <span class="bar-label">${d.label}</span>
        <div class="bar-track"><div class="bar-fill" data-w="${d.value}%"></div></div>
        <span class="bar-val">${d.value}</span>
      </div>`).join("");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      $$(".bar-fill", container).forEach((b) => (b.style.width = b.dataset.w));
    }));
  }

  // 四维能力雷达图
  function radarChart(container, values) {
    const labels = ["四诊采集", "辨证分析", "治法方药", "临床决策"];
    const cx = 110, cy = 110, R = 78;
    const pt = (i, r) => {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 4;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    };
    const grid = [0.25, 0.5, 0.75, 1].map((g) =>
      `<polygon points="${[0, 1, 2, 3].map((i) => pt(i, R * g).join(",")).join(" ")}" fill="none" stroke="var(--line)" stroke-width="1"/>`
    ).join("");
    const axes = [0, 1, 2, 3].map((i) => {
      const [x, y] = pt(i, R);
      return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="var(--line)" stroke-width="1"/>`;
    }).join("");
    const poly = [0, 1, 2, 3].map((i) => pt(i, (R * values[i]) / 100).join(",")).join(" ");
    const dots = [0, 1, 2, 3].map((i) => {
      const [x, y] = pt(i, (R * values[i]) / 100);
      return `<circle cx="${x}" cy="${y}" r="3.5" fill="var(--green)"/>`;
    }).join("");
    const labelNodes = [0, 1, 2, 3].map((i) => {
      const [x, y] = pt(i, R + 22);
      return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" class="radar-label">${labels[i]}<tspan x="${x}" dy="16">${values[i]}</tspan></text>`;
    }).join("");
    container.innerHTML = `<svg viewBox="0 0 220 220" class="radar-svg">${grid}${axes}<polygon points="${poly}" fill="rgba(46,91,69,.16)" stroke="var(--green)" stroke-width="2"/>${dots}${labelNodes}</svg>`;
  }

  // 趋势折线图
  function lineChart(container, labels, values) {
    const W = 300, H = 120, pad = 10;
    const max = 100, min = 30;
    const px = (i) => pad + (i * (W - pad * 2)) / (labels.length - 1);
    const py = (v) => H - pad - ((v - min) / (max - min)) * (H - pad * 2);
    const pts = values.map((v, i) => `${px(i)},${py(v)}`).join(" ");
    const area = `${pad},${H - pad} ${pts} ${W - pad},${H - pad}`;
    container.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" class="line-svg" preserveAspectRatio="none">
        <polygon points="${area}" fill="rgba(46,91,69,.10)"/>
        <polyline points="${pts}" fill="none" stroke="var(--green)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        ${values.map((v, i) => `<circle cx="${px(i)}" cy="${py(v)}" r="3" fill="#fff" stroke="var(--green)" stroke-width="2"/>`).join("")}
      </svg>
      <div class="line-labels">${labels.map((l) => `<span>${l}</span>`).join("")}</div>`;
  }

  /* ---------------- 业务数据 ---------------- */
  const CASES = {
    headache: {
      name: "头痛病例", tag: "教学演示",
      patient: { gender: "男", age: 42, chief: "头痛 3 天" },
      summary: "中年患者，主诉反复头痛一段时间，呈间歇性发作，与工作压力、睡眠等因素相关；既往有类似发作史，近期症状加重，伴头部昏沉感及疲劳感，日常生活与工作受一定影响。",
      history: ["现病史：3 天前起病，两侧太阳穴胀痛，劳累后加重", "既往史：有类似发作史", "生活史：工作压力大、睡眠不足", "其他：无特殊家族史与用药史"],
      tongue: "舌质淡红，苔薄白，边有齿痕",
      pulse: "脉弦",
      pattern: "肝阳上亢，气滞血瘀",
      treatment: "平肝潜阳，活血通络",
      formula: "天麻钩藤饮加减",
      assets: [
        { label: "舌象图片", img: "assets/tongue.jpg", desc: "舌质淡红，苔薄白，边有齿痕，提示气血不足之象。" },
        { label: "检查报告", img: "assets/scan.jpg", desc: "头颅影像未见明显器质性病变，排除占位性病变。" },
        { label: "二维动画", img: "assets/brain.jpg", desc: "头部经络循行与头痛部位的示意动画。" },
        { label: "三维解剖模型", img: "assets/anatomy.jpg", desc: "头颈部骨骼、肌肉与血管的三维解剖结构。" },
      ],
    },
    cough: {
      name: "咳嗽病例", tag: "常见病",
      patient: { gender: "女", age: 35, chief: "咳嗽 2 月余" },
      summary: "患者咳嗽反复发作两月余，干咳少痰，夜间加重，伴咽干口燥，偶有盗汗；既往有慢性咽炎病史，近期因外感后加重。",
      history: ["现病史：干咳少痰，夜间加重，咽干口燥", "既往史：慢性咽炎病史", "生活史：喜辛辣，饮水偏少", "其他：无特殊家族史与用药史"],
      tongue: "舌红少苔",
      pulse: "脉细数",
      pattern: "肺阴亏虚，虚热内扰",
      treatment: "滋阴润肺，止咳化痰",
      formula: "沙参麦冬汤加减",
      assets: [
        { label: "舌象图片", img: "assets/tongue.jpg", desc: "舌红少苔，提示阴虚肺燥之象。" },
        { label: "检查报告", img: "assets/scan.jpg", desc: "胸部影像未见明显异常。" },
        { label: "二维动画", img: "assets/brain.jpg", desc: "肺经循行示意动画。" },
        { label: "三维解剖模型", img: "assets/anatomy.jpg", desc: "胸廓与呼吸系统解剖结构。" },
      ],
    },
    stomach: {
      name: "胃脘痛病例", tag: "常见病",
      patient: { gender: "男", age: 50, chief: "胃脘隐痛 3 月" },
      summary: "患者胃脘部隐痛反复三月，饥时痛甚，得食则缓，伴纳差、神疲乏力、手足不温；平素饮食不规律，喜食生冷。",
      history: ["现病史：胃脘隐痛，饥时痛甚，得食则缓", "既往史：无特殊", "生活史：饮食不规律，喜食生冷", "其他：无特殊家族史与用药史"],
      tongue: "舌淡苔白，边有齿痕",
      pulse: "脉沉缓无力",
      pattern: "脾胃虚寒，中阳不振",
      treatment: "温中健脾，缓急止痛",
      formula: "黄芪建中汤加减",
      assets: [
        { label: "舌象图片", img: "assets/tongue.jpg", desc: "舌淡苔白，边有齿痕，提示脾胃虚寒。" },
        { label: "检查报告", img: "assets/scan.jpg", desc: "胃镜提示慢性浅表性胃炎。" },
        { label: "二维动画", img: "assets/brain.jpg", desc: "胃经循行示意动画。" },
        { label: "三维解剖模型", img: "assets/anatomy.jpg", desc: "腹部消化系统解剖结构。" },
      ],
    },
    dizziness: {
      name: "眩晕病例", tag: "常见病",
      patient: { gender: "女", age: 46, chief: "头晕目眩 2 周" },
      summary: "患者头晕目眩反复两周，劳累后加重，伴神疲乏力、面色少华、心悸少寐；平素体质偏弱，饮食欠佳。",
      history: ["现病史：头晕目眩，劳累后加重", "既往史：体质偏弱，易疲劳", "生活史：饮食欠佳，睡眠一般", "其他：无特殊家族史与用药史"],
      tongue: "舌淡苔薄白",
      pulse: "脉细弱",
      pattern: "气血亏虚，清窍失养",
      treatment: "补益气血，健脾养心",
      formula: "归脾汤加减",
      assets: [
        { label: "舌象图片", img: "assets/tongue.jpg", desc: "舌淡苔薄白，提示气血亏虚。" },
        { label: "检查报告", img: "assets/scan.jpg", desc: "头颅影像未见明显异常。" },
        { label: "二维动画", img: "assets/brain.jpg", desc: "内耳与脑部血液循环示意动画。" },
        { label: "三维解剖模型", img: "assets/anatomy.jpg", desc: "头颈部血管与神经解剖结构。" },
      ],
    },
    insomnia: {
      name: "失眠病例", tag: "常见病",
      patient: { gender: "女", age: 28, chief: "入睡困难 1 月" },
      summary: "患者入睡困难、多梦易醒一月余，伴心悸健忘、神疲乏力、食欲不振；工作压力较大，情绪欠佳。",
      history: ["现病史：入睡困难，多梦易醒", "既往史：无特殊", "生活史：工作压力大，情绪欠佳", "其他：无特殊家族史与用药史"],
      tongue: "舌淡苔薄",
      pulse: "脉细弱",
      pattern: "心脾两虚，心神失养",
      treatment: "补益心脾，养血安神",
      formula: "归脾汤合酸枣仁汤加减",
      assets: [
        { label: "舌象图片", img: "assets/tongue.jpg", desc: "舌淡苔薄，提示心脾两虚。" },
        { label: "检查报告", img: "assets/scan.jpg", desc: "相关检查未见明显器质性病变。" },
        { label: "二维动画", img: "assets/brain.jpg", desc: "睡眠节律与脑功能示意动画。" },
        { label: "三维解剖模型", img: "assets/anatomy.jpg", desc: "头部神经系统解剖结构。" },
      ],
    },
  };

  const RESOURCES = [
    { title: "《舌象信息与辨证依据》", cat: "舌诊", img: "assets/tongue.jpg", tag: "关联：头痛病例", desc: "学习舌象常见表现（舌质、舌苔、舌形）及其在辨证思路中的应用方法。" },
    { title: "脉诊基础与常见脉象", cat: "脉诊", img: "assets/acupuncture.jpg", tag: "基础理论", desc: "掌握浮、沉、迟、数、弦、滑等常见脉象的临床意义与鉴别要点。" },
    { title: "头痛辨证分型要点", cat: "辨证", img: "assets/brain.jpg", tag: "关联：头痛病例", desc: "外感头痛与内伤头痛的分型、辨证要点与鉴别诊断思路。" },
    { title: "川芎茶调散方解", cat: "方药", img: "assets/herbs.jpg", tag: "方剂", desc: "川芎茶调散的组成、配伍意义及主治外感风邪头痛的应用。" },
    { title: "人体头颈部解剖", cat: "解剖", img: "assets/anatomy.jpg", tag: "多媒体", desc: "头颈部骨骼、肌肉、神经与血管的三维解剖结构解析。" },
    { title: "《医古文》选读", cat: "古籍", img: "assets/book.jpg", tag: "经典", desc: "精选《黄帝内经》等经典篇章，训练医古文阅读与理解能力。" },
    { title: "望诊基础与面部气色", cat: "望诊", img: "assets/tongue.jpg", tag: "基础理论", desc: "学习望面色、望舌、望神的基本方法与临床意义。" },
    { title: "闻诊与问诊要点", cat: "问诊", img: "assets/book.jpg", tag: "基础理论", desc: "掌握闻声音、闻气味与问诊十问歌的采集规范。" },
    { title: "补中益气汤方解", cat: "方药", img: "assets/herbs.jpg", tag: "方剂", desc: "补中益气汤的组成、配伍与主治脾胃气虚、中气下陷证的应用。" },
    { title: "针灸常用穴位图谱", cat: "针灸", img: "assets/acupuncture.jpg", tag: "多媒体", desc: "常用腧穴定位、主治与操作要点，辅助辨证选穴。" },
  ];

  const TASKS = [
    { title: "头痛病例专项训练", cls: "2020级中医学1班", case: "头痛病例", due: "2026-10-05", submit: "32/40" },
    { title: "四诊采集综合训练", cls: "2020级中医学2班", case: "咳嗽病例", due: "2026-10-08", submit: "25/38" },
    { title: "辨证分析专题训练", cls: "2021级中医学1班", case: "胃脘痛病例", due: "2026-10-12", submit: "12/36" },
    { title: "眩晕病例辨证训练", cls: "2020级中医学1班", case: "眩晕病例", due: "2026-10-15", submit: "8/40" },
    { title: "失眠病例问诊训练", cls: "2021级中医学1班", case: "失眠病例", due: "2026-10-18", submit: "3/36" },
    { title: "综合病例模拟考核", cls: "2020级中医学2班", case: "综合病例", due: "2026-10-22", submit: "0/38" },
  ];

  const COURSES = [
    { name: "中医内科学", grade: "2020级", classes: 3, progress: "进行中" },
    { name: "中医诊断学", grade: "2021级", classes: 2, progress: "进行中" },
    { name: "医古文", grade: "2020级", classes: 2, progress: "测试版" },
    { name: "方剂学", grade: "2020级", classes: 2, progress: "筹备中" },
    { name: "针灸学", grade: "2021级", classes: 1, progress: "筹备中" },
  ];
  const CLASSES = [
    { name: "2020级中医学1班", count: 40, course: "中医内科学" },
    { name: "2020级中医学2班", count: 38, course: "中医内科学" },
    { name: "2021级中医学1班", count: 36, course: "中医诊断学" },
    { name: "2021级中医学2班", count: 34, course: "中医诊断学" },
  ];

  /* ---------------- 页面初始化 ---------------- */
  function initHome() {
    ringChart($("#rings"), [
      { label: "四诊采集", value: 78, color: "#2E5B45" },
      { label: "辨证分析", value: 62, color: "#A8794F" },
      { label: "治法方药", value: 55, color: "#8B7FA8" },
      { label: "临床决策", value: 70, color: "#5B7A6A" },
    ]);
    $("#ai-send").addEventListener("click", handleAi);
    $("#ai-input").addEventListener("keydown", (e) => e.key === "Enter" && handleAi());
    $$(".course-item").forEach((el) => el.addEventListener("click", () => openCourseModal(el)));
  }
  function openCourseModal(el) {
    const t = el.querySelector(".course-title").textContent;
    const p = el.querySelector(".progress-bar i").style.width || "60%";
    openModal({
      title: t,
      body: `<div class="course-detail">
        <p>${t} · 中医临床思维训练配套课程</p>
        <div class="kv"><span>学习进度</span><b>${p}</b></div>
        <div class="kv"><span>掌握度</span><b>62%</b></div>
        <div class="kv"><span>上次学习</span><b>头痛辨证</b></div></div>`,
      footer: `<a class="btn-primary sm" href="simulate.html">继续训练</a><a class="btn-ghost sm" href="path.html">查看学习路径</a>`,
    });
  }
  function handleAi() {
    const q = $("#ai-input").value.trim();
    if (!q) return;
    const deep = $("#deep-toggle").checked;
    $("#ai-input").value = "";
    showToast(deep ? `已开启深度思考(R1)：「${q}」建议从四诊合参入手，结合辨证分型深入分析。` : `好的，针对「${q}」，可先梳理主诉与现病史，再结合舌脉辨证。`);
  }

  function initCaselib() {
    let cur = "headache";
    const renderCase = (key) => {
      const c = CASES[key];
      $("#case-title").textContent = c.name;
      $("#case-tag").textContent = c.tag;
      $("#case-summary").textContent = c.summary;
      $("#case-patient").innerHTML = `<span>${c.patient.gender} · ${c.patient.age} 岁</span><b>主诉：${c.patient.chief}</b>`;
      $("#case-points").innerHTML = c.history.map((h) => `<div class="point-item">${h}</div>`).join("");
      $("#case-tongue").textContent = c.tongue;
      $("#case-pulse").textContent = c.pulse;
      $("#case-pattern").innerHTML = `<div class="kv"><span>辨证分型</span><b>${c.pattern}</b></div><div class="kv"><span>治法</span><b>${c.treatment}</b></div><div class="kv"><span>参考方药</span><b>${c.formula}</b></div>`;
      $("#case-assets").innerHTML = c.assets.map((a) => `
        <div class="asset" data-asset='${JSON.stringify(a)}'><div class="asset-thumb"><img src="${a.img}" alt="${a.label}"></div><span>${a.label}</span><small>查看详情</small></div>`).join("");
      bindAssets();
    };
    const bindAssets = () => $$("[data-asset]").forEach((el) => el.addEventListener("click", () => {
      const a = JSON.parse(el.dataset.asset);
      openModal({ title: a.label, body: `<img class="modal-img" src="${a.img}" alt="${a.label}"><p class="modal-desc">${a.desc}</p>` });
    }));
    $$(".case-item").forEach((el) => el.addEventListener("click", () => {
      $$(".case-item").forEach((x) => x.classList.remove("is-active"));
      el.classList.add("is-active");
      cur = el.dataset.case;
      renderCase(cur);
    }));
    $("#case-search").addEventListener("input", (e) => {
      const q = e.target.value.trim();
      $$(".case-item").forEach((el) => {
        el.style.display = el.textContent.includes(q) || !q ? "" : "none";
      });
    });
    renderCase(cur);
  }

  function initSimulate() {
    const PATIENT = ["头痛是两侧太阳穴，胀痛为主。", "劳累、睡眠不好的时候更明显。", "有时头部昏沉，眼睛发胀。", "没有明显怕冷发热，食欲也还好。", "以前也犯过，休息后一般会缓解。", "最近工作压力大，睡得比较晚。", "大小便正常，没有恶心呕吐。", "偶尔眼睛干涩、视物疲劳。", "情绪紧张的时候头痛会加重。"];
    const STEPS = ["接诊", "辨证", "治法方药", "评价"];
    let ri = 0;
    let curKey = "headache";

    const appendMsg = (who, text) => {
      const log = $("#chat-log");
      const d = document.createElement("div");
      d.className = "msg " + who;
      d.innerHTML = `<div class="bubble"></div>`;
      d.querySelector(".bubble").textContent = text;
      log.appendChild(d);
      log.scrollTop = log.scrollHeight;
    };
    const sendChat = (text) => {
      const inp = $("#chat-input");
      const t = (text || inp.value).trim();
      if (!t) return;
      appendMsg("doctor", t);
      if (!text) inp.value = "";
      const r = PATIENT[ri % PATIENT.length];
      ri++;
      setTimeout(() => appendMsg("patient", r), 500);
    };
    $("#chat-send").addEventListener("click", () => sendChat());
    $("#chat-input").addEventListener("keydown", (e) => e.key === "Enter" && sendChat());
    $$("#quick-asks [data-q], #ai-hint [data-q]").forEach((b) => b.addEventListener("click", () => sendChat(b.dataset.q)));
    $("#clear-chat").addEventListener("click", () => {
      $("#chat-log").innerHTML = "";
      appendMsg("patient", "您好，我最近不太舒服。");
    });

    // 病例切换
    const applyCase = (key) => {
      curKey = key;
      const c = CASES[key];
      $("#sim-title").textContent = c.name + " · 教学演示";
      $("#pc-gender-age").textContent = c.patient.gender + " · " + c.patient.age + " 岁";
      $("#pc-chief").textContent = "主诉：" + c.patient.chief;
      $("#pc-note").textContent = c.summary.slice(0, 32) + "…";
      $("#chat-log").innerHTML = "";
      appendMsg("patient", "您好，我最近「" + c.patient.chief + "」。");
    };
    $("#case-select").addEventListener("change", (e) => applyCase(e.target.value));

    // 更多患者信息
    $("#patient-more").addEventListener("click", () => {
      const c = CASES[curKey];
      openModal({
        title: c.name + " · 患者信息",
        body: `<div class="kv"><span>性别年龄</span><b>${c.patient.gender} · ${c.patient.age} 岁</b></div>
          <div class="kv"><span>主诉</span><b>${c.patient.chief}</b></div>
          <div class="kv"><span>舌象</span><b>${c.tongue}</b></div>
          <div class="kv"><span>脉象</span><b>${c.pulse}</b></div>
          <p class="modal-desc" style="margin-top:12px">${c.summary}</p>`,
      });
    });

    // 四诊 tab
    const EXAM = {
      问诊: [["现病史", "头痛 3 天，两侧太阳穴胀痛，劳累后加重"], ["既往史", "有类似发作史"], ["生活史", "工作压力大、睡眠不足"], ["其他", "待补充"]],
      望诊: [["舌象", "舌质淡红，苔薄白"], ["面色", "面色偏暗，略显疲惫"], ["神态", "神志清楚，精神可"]],
      闻诊: [["声音", "语声清晰，无异常气味"], ["呼吸", "呼吸平稳"]],
      切诊: [["脉象", "脉弦"], ["其他", "待补充"]],
    };
    const renderExam = (tab) => {
      const items = EXAM[tab] || [];
      let html = items.map(([q, a]) => `<div class="exam-item"><span class="q">${q}</span><span class="a">${a}</span></div>`).join("");
      if (tab === "望诊") html += `<button class="btn-ghost sm exam-view" data-view="tongue">查看舌象图片</button>`;
      $("#exam-content").innerHTML = html;
      const v = $("#exam-content [data-view]");
      if (v) v.addEventListener("click", () => openModal({ title: "舌象图片", body: `<img class="modal-img" src="assets/tongue.jpg" alt="舌象"><p class="modal-desc">${CASES[curKey].tongue}，请结合舌象信息进行辨证。</p>` }));
    };
    $("#exam-tabs").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      $$("#exam-tabs button").forEach((x) => x.classList.toggle("is-active", x === b));
      renderExam(b.textContent.trim());
    });
    renderExam("问诊");

    // 新增记录
    $("#exam-add").addEventListener("click", () => {
      openModal({
        title: "新增四诊记录",
        body: `<div class="form"><label>项目<input id="ex-name" placeholder="如：头痛部位"></label><label>内容<input id="ex-val" placeholder="如：两侧太阳穴胀痛"></label></div>`,
        footer: `<button class="btn-primary sm" id="ex-submit">添加</button><button class="btn-ghost sm" data-close>取消</button>`,
      });
      $("#ex-submit").addEventListener("click", () => {
        const n = $("#ex-name").value.trim(), v = $("#ex-val").value.trim();
        if (!n || !v) return;
        const active = $(".exam-tabs button.is-active").textContent.trim();
        EXAM[active] = EXAM[active] || [];
        EXAM[active].push([n, v]);
        closeModal();
        renderExam(active);
        showToast("已添加记录：" + n);
      });
    });

    // 模式切换
    $("#mode-toggle").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      $$("#mode-toggle button").forEach((x) => x.classList.toggle("is-active", x === b));
      showToast(b.textContent.trim() === "完整训练" ? "已切换为完整训练：按接诊→辨证→治法方药→评价完整流程。" : "已切换为专项训练：可单独训练某一能力模块。");
    });

    // 阶段面板
    const renderStage = (idx) => {
      const panels = [
        `<div class="stage-head"><h3>阶段 1 · 接诊</h3><span class="tag">问诊 + 四诊采集</span></div>
         <p class="stage-desc">通过问诊对话采集现病史、既往史、生活史等资料，并在右侧完成望、闻、问、切四诊记录。</p>
         <div class="collect-check">
           <div class="cc-item done"><span>问诊</span><b>已采集</b></div>
           <div class="cc-item"><span>望诊</span><b>待采集</b></div>
           <div class="cc-item"><span>闻诊</span><b>待采集</b></div>
           <div class="cc-item"><span>切诊</span><b>待采集</b></div>
         </div>
         <button class="btn-primary sm" data-goto="1">进入辨证 →</button>`,
        `<div class="stage-head"><h3>阶段 2 · 辨证</h3><span class="tag">辨证分型</span></div>
         <p class="stage-desc">结合四诊资料，选择最符合的辨证分型，并勾选所引用的辨证依据。</p>
         <div class="pattern-opts" id="pattern-opts">
           <button class="pattern-opt" data-pattern="肝阳上亢">肝阳上亢</button>
           <button class="pattern-opt" data-pattern="气血亏虚">气血亏虚</button>
           <button class="pattern-opt" data-pattern="风痰上扰">风痰上扰</button>
           <button class="pattern-opt" data-pattern="瘀血阻络">瘀血阻络</button>
         </div>
         <div class="basis">
           <h4>辨证依据（引用素材）</h4>
           <label class="basis-item"><input type="checkbox" checked> 现病史</label>
           <label class="basis-item"><input type="checkbox"> 舌象</label>
           <label class="basis-item"><input type="checkbox"> 脉象</label>
           <label class="basis-item"><input type="checkbox"> 既往史</label>
         </div>
         <textarea class="reason" id="reason" placeholder="请书写辨证理由，注意引用舌象、脉象等素材……"></textarea>
         <button class="btn-primary sm" data-goto="2">确认辨证，进入治法方药 →</button>`,
        `<div class="stage-head"><h3>阶段 3 · 治法方药</h3><span class="tag">治法 + 方药</span></div>
         <p class="stage-desc">选择治法，并从药柜中挑选药物组成处方。</p>
         <div class="method-opts">
           <button class="chip">平肝潜阳</button><button class="chip">活血通络</button><button class="chip">滋补肝肾</button>
         </div>
         <div class="formula">
           <h4>方药配伍（点击选择药物）</h4>
           <div class="herb-grid">
             <label class="herb"><input type="checkbox" value="天麻"> 天麻</label>
             <label class="herb"><input type="checkbox" value="钩藤"> 钩藤</label>
             <label class="herb"><input type="checkbox" value="石决明"> 石决明</label>
             <label class="herb"><input type="checkbox" value="川芎"> 川芎</label>
             <label class="herb"><input type="checkbox" value="白芷"> 白芷</label>
             <label class="herb"><input type="checkbox" value="细辛"> 细辛</label>
             <label class="herb"><input type="checkbox" value="甘草"> 甘草</label>
           </div>
         </div>
         <div class="prescription" id="prescription">处方预览：<b>尚未选择药物</b></div>
         <button class="btn-primary sm" data-goto="3">进入评价 →</button>`,
        `<div class="stage-head"><h3>阶段 4 · 评价</h3><span class="tag">自评与提交</span></div>
         <p class="stage-desc">回顾本次接诊过程，进行自我评价后提交训练。</p>
         <div class="self-rate">
           <span>本次训练自评</span>
           <div class="stars" id="stars">
             <button data-star="1">★</button><button data-star="2">★</button><button data-star="3">★</button><button data-star="4">★</button><button data-star="5">★</button>
           </div>
         </div>
         <button class="btn-primary sm" data-submit>提交训练并查看反馈</button>`,
      ];
      $("#stage-panel").innerHTML = panels[idx];

      if (idx === 1) {
        $$("#pattern-opts .pattern-opt").forEach((p) => p.addEventListener("click", () => {
          $$("#pattern-opts .pattern-opt").forEach((x) => x.classList.remove("is-active"));
          p.classList.add("is-active");
          showToast("已选择辨证分型：" + p.dataset.pattern);
        }));
      }
      if (idx === 2) {
        $$(".method-opts .chip").forEach((c) => c.addEventListener("click", () => {
          c.classList.toggle("is-active");
          showToast("治法：" + c.textContent.trim() + (c.classList.contains("is-active") ? "（已选）" : "（取消）"));
        }));
        const updateRx = () => {
          const sel = $$(".herb-grid input:checked").map((x) => x.value);
          $("#prescription").innerHTML = "处方预览：<b>" + (sel.length ? sel.join("、") : "尚未选择药物") + "</b>";
        };
        $$(".herb-grid input").forEach((h) => h.addEventListener("change", updateRx));
      }
      if (idx === 3) {
        $$("#stars [data-star]").forEach((s) => s.addEventListener("click", () => {
          const n = parseInt(s.dataset.star);
          $$("#stars [data-star]").forEach((x) => x.classList.toggle("on", parseInt(x.dataset.star) <= n));
          showToast("自评 " + n + " 星");
        }));
      }
      $$("#stage-panel [data-submit]").forEach((b) => b.addEventListener("click", submitTrain));
      $$("#stage-panel [data-goto]").forEach((b) => b.addEventListener("click", () => goStage(parseInt(b.dataset.goto))));
    };

    const goStage = (idx) => {
      $$(".flow-step").forEach((s) => {
        const i = STEPS.indexOf(s.dataset.step);
        s.classList.remove("is-active", "is-done");
        if (i < idx) s.classList.add("is-done");
        if (i === idx) s.classList.add("is-active");
      });
      $$(".flow-line").forEach((l, i) => l.classList.toggle("done", i < idx));
      renderStage(idx);
    };
    $$(".flow-step").forEach((el) => el.addEventListener("click", () => goStage(STEPS.indexOf(el.dataset.step))));

    // 计时器
    let sec = 0;
    const timerEl = $("#timer");
    setInterval(() => {
      sec++;
      const m = String(Math.floor(sec / 60)).padStart(2, "0");
      const s = String(sec % 60).padStart(2, "0");
      timerEl.textContent = m + ":" + s;
    }, 1000);

    const submitTrain = () => {
      showToast("训练已提交，正在生成反馈…");
      setTimeout(() => (location.href = "feedback.html"), 700);
    };
    $("#submit-train").addEventListener("click", submitTrain);
    $("#save-train").addEventListener("click", () => showToast("训练进度已保存（演示）。"));

    renderStage(0);
  }

  function initFeedback() {
    // 能力得分对比
    const abilities = [
      { label: "四诊采集", score: 85, ref: 80 },
      { label: "辨证分析", score: 72, ref: 75 },
      { label: "治法方药", score: 78, ref: 75 },
      { label: "临床决策", score: 80, ref: 78 },
    ];
    $("#ability-bars").innerHTML = abilities.map((a) => `
      <div class="abi-row">
        <span class="abi-label">${a.label}</span>
        <div class="abi-track"><i style="width:${a.score}%"></i></div>
        <span class="abi-nums"><b>${a.score}</b><small>参考 ${a.ref}</small></span>
      </div>`).join("");

    // 过程反馈（缺陷）
    $("#defect-list").innerHTML = `
      <div class="defect">
        <div class="defect-head"><span class="tag warn">高</span><b>舌象信息未充分引用</b></div>
        <div class="defect-relation">
          <div class="relation-node tongue"><img src="assets/tongue.jpg" alt="舌象"><span>舌象图片</span><small>已查看</small></div>
          <div class="relation-arrow"><svg viewBox="0 0 60 20"><path d="M0 10 H52 M46 4 l8 6 -8 6" fill="none" stroke="#B3543C" stroke-width="2"/></svg><span>未在辨证理由中充分引用</span></div>
          <div class="relation-node reason"><span>辨证理由</span><small>作答文本</small></div>
        </div>
        <p class="defect-text">已查看舌象，但辨证理由中未充分引用这项信息。建议将「舌质淡红、苔薄白」等舌象描述纳入辨证依据。</p>
      </div>
      <div class="defect">
        <div class="defect-head"><span class="tag warn">中</span><b>闻诊采集遗漏</b></div>
        <p class="defect-text">本次训练未进行闻诊相关信息的采集。闻诊（听声音、嗅气味）是四诊的重要组成部分，建议在接诊中主动询问并记录。</p>
        <button class="text-link" data-know="auscultation">查看「闻诊与问诊要点」知识点 ›</button>
      </div>`;

    // 四诊采集回顾
    const examRows = [
      { item: "问诊 · 现病史", student: "头痛 3 天，太阳穴胀痛", ref: "头痛 3 天，两侧太阳穴胀痛，劳累后加重", status: "基本完整", ok: true },
      { item: "望诊 · 舌象", student: "已查看舌象", ref: "舌质淡红，苔薄白，边有齿痕", status: "已查看未引用", ok: false },
      { item: "切诊 · 脉象", student: "脉弦", ref: "脉弦", status: "完整", ok: true },
      { item: "闻诊", student: "未采集", ref: "语声清晰，呼吸平稳", status: "遗漏", ok: false },
    ];
    $("#exam-compare").innerHTML = examRows.map((r) => `
      <div class="cmp-row">
        <div class="cmp-item">${r.item}</div>
        <div class="cmp-cols">
          <div class="cmp-col"><span>学生采集</span><p>${r.student}</p></div>
          <div class="cmp-col"><span>参考答案</span><p>${r.ref}</p></div>
        </div>
        <span class="cmp-status ${r.ok ? "ok" : "miss"}">${r.status}</span>
      </div>`).join("");

    // 辨证方药评价
    $("#pattern-eval").innerHTML = `
      <div class="pe-grid">
        <div class="pe-row"><span>辨证分型</span><b>肝阳上亢</b><i class="pe-ok">✓ 与参考一致</i></div>
        <div class="pe-row"><span>治法</span><b>平肝潜阳、活血通络</b><i class="pe-ok">✓ 基本得当</i></div>
        <div class="pe-row herbs-row"><span>方药配伍</span>
          <div class="pe-herbs">
            <span class="pe-herb ok">天麻 ✓</span>
            <span class="pe-herb ok">钩藤 ✓</span>
            <span class="pe-herb ok">川芎 ✓</span>
            <span class="pe-herb miss">石决明 · 遗漏</span>
            <span class="pe-herb miss">甘草 · 遗漏</span>
          </div>
        </div>
      </div>
      <p class="pe-note">方药基本契合「平肝潜阳、活血通络」治法，建议补入重镇潜阳之石决明与调和诸药之甘草，使组方更完整。</p>`;

    // 推荐学习
    const recs = [
      { key: "tongue", img: "assets/tongue.jpg", title: "《舌象信息与辨证依据》", desc: "学习舌象常见表现及其在辨证思路中的应用。" },
      { key: "auscultation", img: "assets/book.jpg", title: "闻诊与问诊要点", desc: "掌握闻声音、嗅气味与问诊十问歌的采集规范。" },
      { key: "formula", img: "assets/herbs.jpg", title: "川芎茶调散方解", desc: "理解平肝潜阳、活血通络类方剂的配伍思路。" },
    ];
    $("#rec-grid").innerHTML = recs.map((r) => `
      <div class="rec-card" data-know="${r.key}">
        <div class="rec-card-img"><img src="${r.img}" alt="${r.title}"></div>
        <div class="rec-card-body"><b>${r.title}</b><p>${r.desc}</p><span class="text-link">查看知识点 ›</span></div>
      </div>`).join("");
    $$("#rec-grid .rec-card").forEach((el) => el.addEventListener("click", () => openKnowledge(el.dataset.know)));

    // 问诊过程回放
    const tl = [
      { t: "00:12", who: "医生", text: "头痛从什么时候开始？" },
      { t: "00:18", who: "患者", text: "三天前开始，今天更明显。" },
      { t: "00:35", who: "医生", text: "头痛是哪个部位？是胀痛还是刺痛？" },
      { t: "00:42", who: "患者", text: "两侧太阳穴胀痛，劳累后加重。" },
      { t: "01:05", who: "医生", text: "（点击查看舌象图片）" },
      { t: "02:30", who: "医生", text: "（书写辨证理由并提交）" },
    ];
    $("#timeline").innerHTML = tl.map((n) => `
      <div class="tl-item">
        <span class="tl-time">${n.t}</span>
        <span class="tl-dot ${n.who === "医生" ? "doc" : "pat"}"></span>
        <span class="tl-who ${n.who === "医生" ? "doc" : "pat"}">${n.who}</span>
        <span class="tl-text">${n.text}</span>
      </div>`).join("");

    // 操作
    $("#again-btn").addEventListener("click", () => (location.href = "simulate.html"));
    $("#export-report").addEventListener("click", () => showToast("训练反馈报告已导出（演示）。"));
    $("#full-report").addEventListener("click", () => openModal({
      title: "完整训练报告",
      body: `<p class="modal-desc">头痛病例 · 完整训练 · 综合得分 82 分</p>
        <div class="kv"><span>四诊采集</span><b>85 分</b></div>
        <div class="kv"><span>辨证分析</span><b>72 分</b></div>
        <div class="kv"><span>治法方药</span><b>78 分</b></div>
        <div class="kv"><span>临床决策</span><b>80 分</b></div>
        <div class="kv"><span>训练用时</span><b>06:42</b></div>
        <div class="kv"><span>提交时间</span><b>2026-09-30 10:24</b></div>`,
      footer: `<button class="btn-primary sm" data-close>知道了</button>`,
    }));
  }

  function openKnowledge(key) {
    const map = {
      tongue: { title: "《舌象信息与辨证依据》", img: "assets/tongue.jpg", desc: "舌象是中医望诊的重要内容。本节学习舌质、舌苔、舌形的常见表现，以及如何将舌象信息有效纳入辨证理由的书写中，避免「已查看素材但未充分引用」的常见缺陷。" },
      pulse: { title: "脉诊基础与常见脉象", img: "assets/acupuncture.jpg", desc: "掌握浮、沉、迟、数、弦、滑等常见脉象的临床意义，并学会在辨证理由中将脉象与证候相互印证。" },
      auscultation: { title: "闻诊与问诊要点", img: "assets/book.jpg", desc: "闻诊包括听声音与嗅气味，问诊遵循「十问歌」。本节梳理闻诊、问诊的采集规范与常见误区，帮助你补全四诊资料。" },
      formula: { title: "川芎茶调散方解", img: "assets/herbs.jpg", desc: "川芎茶调散是治疗外感风邪头痛的常用方。本节讲解其组成、配伍意义，以及平肝潜阳、活血通络类方剂的组方思路。" },
      pattern: { title: "头痛辨证分型要点", img: "assets/brain.jpg", desc: "外感头痛与内伤头痛的分型、辨证要点与鉴别诊断思路，帮助准确判断证型。" },
    };
    const k = map[key] || map.tongue;
    openModal({
      title: k.title,
      body: `<img class="modal-img" src="${k.img}" alt="${k.title}"><p class="modal-desc">${k.desc}</p>`,
      footer: role === "teacher"
        ? `<a class="btn-primary sm" href="resource.html">进入知识资源</a><button class="btn-ghost sm" data-close>关闭</button>`
        : `<button class="btn-primary sm" data-close>知道了</button>`,
    });
  }

  function initPath() {
    // 学习地图
    const MAP = [
      { stage: "基础理论", nodes: [
        { name: "中医基础理论", status: "done", desc: "阴阳五行、藏象、气血津液等中医基础理论。" },
        { name: "经典导读", status: "done", desc: "《黄帝内经》经典篇章导读与医古文训练。" },
        { name: "中药学基础", status: "active", desc: "常用中药的性味、归经与功效。" },
      ]},
      { stage: "四诊采集", nodes: [
        { name: "望诊", status: "done", desc: "望面色、望舌、望神的基本方法。" },
        { name: "问诊", status: "active", desc: "十问歌与问诊采集要点。" },
        { name: "闻诊", status: "locked", desc: "听声音、嗅气味的闻诊方法。" },
        { name: "切诊", status: "locked", desc: "脉诊与按诊的切诊方法。" },
      ]},
      { stage: "辨证思维", nodes: [
        { name: "八纲辨证", status: "active", desc: "表里、寒热、虚实、阴阳的辨证纲领。" },
        { name: "脏腑辨证", status: "locked", desc: "五脏六腑辨证要点与临床应用。" },
        { name: "气血津液辨证", status: "locked", desc: "气血津液病证的辨证方法。" },
      ]},
      { stage: "临床综合", nodes: [
        { name: "头痛病例", status: "active", desc: "完整接诊训练：四诊→辨证→方药→评价。" },
        { name: "咳嗽病例", status: "locked", desc: "完整接诊训练：四诊→辨证→方药→评价。" },
        { name: "胃脘痛病例", status: "locked", desc: "完整接诊训练：四诊→辨证→方药→评价。" },
        { name: "综合考核", status: "locked", desc: "多病例综合演练与考核。" },
      ]},
    ];
    $("#learn-map").innerHTML = MAP.map((s) => `
      <div class="map-stage">
        <div class="map-stage-head">${s.stage}</div>
        <div class="map-nodes">
          ${s.nodes.map((n) => `
            <div class="map-node ${n.status}" data-node='${JSON.stringify(n)}'>
              <span class="map-dot"></span><span class="map-name">${n.name}</span>
            </div>`).join("")}
        </div>
      </div>`).join("");
    $$(".map-node").forEach((el) => el.addEventListener("click", () => {
      const n = JSON.parse(el.dataset.node);
      if (n.status === "locked") return showToast("「" + n.name + "」尚未解锁，请先完成前置节点。");
      openModal({
        title: n.name,
        body: `<p class="modal-desc">${n.desc}</p>
          <div class="kv"><span>节点状态</span><b>${n.status === "done" ? "已完成" : "进行中"}</b></div>`,
        footer: `<a class="btn-primary sm" href="caselib.html">进入病例库</a><button class="btn-ghost sm" data-close>关闭</button>`,
      });
    }));

    // 学习成就
    const badges = [
      { name: "首次训练", icon: "🌱", earned: true },
      { name: "辨证达人", icon: "🧭", earned: true },
      { name: "舌诊小能手", icon: "👅", earned: true },
      { name: "连续打卡 7 天", icon: "🔥", earned: false },
      { name: "满分训练", icon: "🏆", earned: false },
      { name: "方药大师", icon: "🌿", earned: false },
    ];
    $("#badge-grid").innerHTML = badges.map((b) => `
      <div class="badge ${b.earned ? "earned" : ""}">
        <span class="badge-icon">${b.icon}</span>
        <span class="badge-name">${b.name}</span>
      </div>`).join("");

    // 学习打卡日历（2026 年 9 月）
    const checked = new Set([1, 2, 3, 4, 7, 8, 9, 14, 15, 16, 21, 22, 23, 28, 29]);
    const offset = (new Date(2026, 8, 1).getDay() + 6) % 7;
    const days = new Date(2026, 9, 0).getDate();
    let cal = `<div class="cal-head">${["一", "二", "三", "四", "五", "六", "日"].map((d) => `<span>${d}</span>`).join("")}</div><div class="cal-grid">`;
    for (let i = 0; i < offset; i++) cal += `<span class="cal-empty"></span>`;
    for (let d = 1; d <= days; d++) {
      const cls = checked.has(d) ? "checked" : "";
      const t = d === 30 ? "today" : "";
      cal += `<span class="cal-day ${cls} ${t}">${d}</span>`;
    }
    cal += `</div>`;
    $("#calendar").innerHTML = cal;

    // 最近 7 天打卡
    const wk = ["日", "一", "二", "三", "四", "五", "六"];
    const ciDays = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(2026, 8, 30 - i);
      ciDays.push({ label: wk[d.getDay()], day: d.getDate(), on: d.getDate() !== 27, today: d.getDate() === 30 });
    }
    $("#ci-dots").innerHTML = ciDays.map((d) => `<div class="day-seal ${d.on ? "on" : ""} ${d.today ? "today" : ""}"><i>${d.day}</i><span>${d.label}</span></div>`).join("");

    // 为你推荐
    const recs = [
      { title: "补中益气汤方解", img: "assets/herbs.jpg", desc: "针对「治法方药」薄弱项，巩固补益类方剂配伍思路。" },
      { title: "脉诊基础与常见脉象", img: "assets/acupuncture.jpg", desc: "针对「切诊」采集不完整，强化脉诊基础训练。" },
      { title: "头痛辨证分型要点", img: "assets/brain.jpg", desc: "针对「辨证分析」薄弱项，梳理辨证分型思路。" },
    ];
    $("#path-rec").innerHTML = recs.map((r) => `
      <div class="rec-card" data-rec='${JSON.stringify(r)}'>
        <div class="rec-card-img"><img src="${r.img}" alt="${r.title}"></div>
        <div class="rec-card-body"><b>${r.title}</b><p>${r.desc}</p><span class="text-link">去学习 ›</span></div>
      </div>`).join("");
    $$("#path-rec .rec-card").forEach((el) => el.addEventListener("click", () => {
      const r = JSON.parse(el.dataset.rec);
      openModal({ title: r.title, body: `<img class="modal-img" src="${r.img}" alt="${r.title}"><p class="modal-desc">${r.desc}</p>`, footer: `<a class="btn-primary sm" href="simulate.html">开始训练</a><button class="btn-ghost sm" data-close>关闭</button>` });
    }));

    // 学习目标交互
    $$("#goal-list .goal-item").forEach((el) => el.addEventListener("click", () => {
      el.classList.toggle("done");
      showToast("已更新目标状态（演示）。");
    }));
    $("#set-goal").addEventListener("click", () => openModal({
      title: "设定学习目标",
      body: `<div class="form"><label>目标内容<input id="goal-input" placeholder="如：本周完成 3 次问诊训练"></label><label>截止日期<input type="date" value="2026-10-07"></label></div>`,
      footer: `<button class="btn-primary sm" id="goal-submit">添加目标</button><button class="btn-ghost sm" data-close>取消</button>`,
    }));
    const gs = $("#goal-submit");
    if (gs) gs.addEventListener("click", () => { closeModal(); showToast("学习目标已添加（演示）。"); });
  }

  function initProfile() {
    const vals = [78, 62, 55, 70];
    radarChart($("#radar"), vals);
    ringChart($("#profile-rings"), [
      { label: "四诊采集", value: 78, color: "#2E5B45" },
      { label: "辨证分析", value: 62, color: "#A8794F" },
      { label: "治法方药", value: 55, color: "#8B7FA8" },
      { label: "临床决策", value: 70, color: "#5B7A6A" },
    ]);
    lineChart($("#trend"), ["第1周", "第2周", "第3周", "第4周", "第5周", "本周"], [42, 48, 55, 60, 66, 70]);
    $$(".train-row").forEach((el) => el.addEventListener("click", () => {
      showToast("查看训练详情：" + el.querySelector(".t-name").textContent);
    }));
  }

  function initAnalysis() {
    const SCOPES = {
      学生: { bars: [{ label: "四诊采集", value: 78, weak: false }, { label: "临床决策", value: 70, weak: false }, { label: "辨证分析", value: 62, weak: false }, { label: "治法方药", value: 55, weak: true }], issue: "辨证理由中对舌象信息的引用不足", desc: "该学生在辨证理由的书写中，对舌象信息的引用不够充分，未能有效将舌象与证候联系。" },
      班级: { bars: [{ label: "四诊采集", value: 82, weak: false }, { label: "临床决策", value: 70, weak: false }, { label: "辨证分析", value: 60, weak: false }, { label: "治法方药", value: 48, weak: true }], issue: "辨证理由中对舌象信息的引用不足", desc: "部分学生在辨证理由的书写中，对舌象信息的引用不够充分，未能有效将舌象与证候联系。" },
      专业: { bars: [{ label: "四诊采集", value: 80, weak: false }, { label: "临床决策", value: 68, weak: false }, { label: "辨证分析", value: 58, weak: false }, { label: "治法方药", value: 46, weak: true }], issue: "治法方药与证候匹配度偏低", desc: "在治法与方药选择上，部分学生未能紧扣辨证结论，方药与证候的匹配度有待提升。" },
    };
    const apply = (s) => {
      barChart($("#bars"), s.bars);
      $("#issue-text").textContent = s.issue;
      $("#issue-desc").textContent = s.desc;
    };
    $("#scope-tabs").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      $$("#scope-tabs button").forEach((x) => x.classList.toggle("is-active", x === b));
      apply(SCOPES[b.textContent.trim()]);
    });
    $("[data-know]").addEventListener("click", () => openKnowledge("tongue"));
    apply(SCOPES.班级);
  }

  function initCaseManage() {
    const render = (filter) => {
      const rows = TASKS.filter((t) => !filter || t.title.includes(filter) || t.cls.includes(filter));
      $("#task-list").innerHTML = rows.map((t) => `
        <div class="task-row" data-task='${JSON.stringify(t)}'>
          <div class="task-main"><b>${t.title}</b><span>${t.case}</span></div>
          <span class="task-cls">${t.cls}</span>
          <span class="task-due">截止 ${t.due}</span>
          <div class="task-submit"><span class="tbar"><i style="width:${parseInt(t.submit) * 2.2}%"></i></span><b>${t.submit}</b></div>
        </div>`).join("");
      $$("#task-list .task-row").forEach((el) => el.addEventListener("click", () => {
        const t = JSON.parse(el.dataset.task);
        openModal({
          title: t.title,
          body: `<div class="kv"><span>训练病例</span><b>${t.case}</b></div>
                 <div class="kv"><span>班级</span><b>${t.cls}</b></div>
                 <div class="kv"><span>截止时间</span><b>${t.due}</b></div>
                 <div class="kv"><span>提交情况</span><b>${t.submit}</b></div>`,
          footer: `<button class="btn-ghost sm" data-close>关闭</button>`,
        });
      }));
    };
    $("#task-search").addEventListener("input", (e) => render(e.target.value.trim()));
    $("#add-task").addEventListener("click", () => {
      openModal({
        title: "布置训练任务",
        body: `<div class="form"><label>任务名称<input id="nt-name" placeholder="如：头痛病例专项训练"></label>
          <label>训练病例<select id="nt-case"><option>头痛病例</option><option>咳嗽病例</option><option>胃脘痛病例</option><option>眩晕病例</option><option>失眠病例</option><option>综合病例</option></select></label>
          <label>班级<select id="nt-cls"><option>2020级中医学1班</option><option>2020级中医学2班</option><option>2021级中医学1班</option></select></label>
          <label>截止日期<input id="nt-due" type="date" value="2026-10-15"></label></div>`,
        footer: `<button class="btn-primary sm" id="nt-submit">确认布置</button><button class="btn-ghost sm" data-close>取消</button>`,
      });
      $("#nt-submit").addEventListener("click", () => {
        closeModal();
        showToast("训练任务已布置，已通知对应班级学生。");
      });
    });
    render();
  }

  function initResource() {
    const render = (f) => {
      const rows = RESOURCES.filter((r) => !f || r.title.includes(f) || r.cat.includes(f));
      $("#res-grid").innerHTML = rows.map((r) => `
        <div class="res-card" data-res='${JSON.stringify(r)}'>
          <div class="res-img"><img src="${r.img}" alt="${r.title}"></div>
          <div class="res-body"><span class="res-cat">${r.cat}</span><b>${r.title}</b><p>${r.desc}</p><span class="res-tag">${r.tag}</span></div>
        </div>`).join("");
      $$("#res-grid .res-card").forEach((el) => el.addEventListener("click", () => {
        const r = JSON.parse(el.dataset.res);
        openModal({ title: r.title, body: `<img class="modal-img" src="${r.img}" alt="${r.title}"><p class="modal-desc">${r.desc}</p>`, footer: `<span class="tag">${r.cat}</span><button class="btn-ghost sm" data-close>关闭</button>` });
      }));
    };
    $("#res-search").addEventListener("input", (e) => render(e.target.value.trim()));
    $$("#res-filters .chip").forEach((el) => el.addEventListener("click", () => {
      $$("#res-filters .chip").forEach((x) => x.classList.toggle("is-active", x === el));
      render(el.textContent.trim() === "全部" ? "" : el.textContent.trim());
    }));
    $("#res-upload").addEventListener("click", () => showToast("资源上传（演示）：支持舌象图片、检查报告、动画、三维模型。"));
    render();
  }

  function initCourseManage() {
    $("#course-table").innerHTML = COURSES.map((c) => `<tr><td>${c.name}</td><td>${c.grade}</td><td>${c.classes}</td><td><span class="tag">${c.progress}</span></td></tr>`).join("");
    $("#class-table").innerHTML = CLASSES.map((c) => `<tr><td>${c.name}</td><td>${c.course}</td><td>${c.count} 人</td><td><button class="btn-ghost sm" data-class="${c.name}">查看名单</button></td></tr>`).join("");
    $$("#class-table [data-class]").forEach((b) => b.addEventListener("click", () => {
      const names = ["陈思远", "李沐晴", "张子墨", "王雨桐", "刘浩然", "赵一诺", "孙佳琪", "周子轩", "吴雨桐", "郑明轩", "何静怡", "高晨曦"];
      openModal({
        title: b.dataset.class + " · 学生名单",
        body: `<ul class="student-list">${names.map((n, i) => `<li><span class="stu-idx">${i + 1}</span><span>${n}</span><span class="tag">已训练 ${(i % 5) + 1} 次</span></li>`).join("")}</ul>`,
      });
    }));
    $("#add-course").addEventListener("click", () => openModal({
      title: "新建课程",
      body: `<div class="form"><label>课程名称<input placeholder="如：中医内科学"></label><label>适用年级<input placeholder="如：2022级"></label></div>`,
      footer: `<button class="btn-primary sm" id="ac-submit">创建</button><button class="btn-ghost sm" data-close>取消</button>`,
    }));
    const ac = $("#ac-submit");
    if (ac) ac.addEventListener("click", () => { closeModal(); showToast("课程已创建（演示）。"); });
  }

  /* ---------------- 全局委托（data-know 等） ---------------- */
  document.addEventListener("click", (e) => {
    const know = e.target.closest("[data-know]");
    if (know && !know.closest(".modal")) {
      openKnowledge(know.dataset.know || "tongue");
    }
  });

  /* ---------------- 启动 ---------------- */
  renderShell();
  const inits = { home: initHome, caselib: initCaselib, simulate: initSimulate, feedback: initFeedback, path: initPath, profile: initProfile, analysis: initAnalysis, caseManage: initCaseManage, resource: initResource, courseManage: initCourseManage };
  if (inits[page]) inits[page]();
})();
