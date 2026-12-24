/* AJ World — ajworld.ai · zero-dependency interactions for all routes.
   All preview content below is illustrative sample data. No operational data is loaded. */
(function () {
  "use strict";

  var PILLARS = [
    {
      id: "wellness",
      meta: [["Cadence","Weekly targets, reviewed at week's end"],["Boundary","Personal health details stay private"],["Low-Energy","Targets flex; streaks are protected"]],
      name: "Wellness & Discipline",
      tagline: "Energy is the foundation everything else runs on.",
      desc: "Tracks the habits that protect focus and stamina — training, recovery, and learning — with weekly targets and streaks that make consistency visible.",
      points: [
        ["Weekly targets", "Simple goals for training, recovery, and reading."],
        ["Streaks", "Momentum you can see, without pressure spirals."],
        ["Calm days", "Targets flex when Low-Energy Mode is on."]
      ],
      metrics: [["4 / wk", "Training target", 50], ["3 / wk", "Recovery sessions", 66], ["7 days", "Current streak", 70]],
      items: [
        { t: "Complete today's training block", m: "Wellness · protects energy for the week", p: "high" },
        { t: "Evening wind-down and review", m: "Wellness · 15 minutes", p: "high" },
        { t: "Recovery session", m: "Wellness · optional today", p: "normal" },
        { t: "Reading block", m: "Wellness · 30 minutes", p: "normal" }
      ]
    },
    {
      id: "operations",
      meta: [["Cadence","Morning brief and a prioritized queue"],["Boundary","Capped batches per run"],["Low-Energy","Queue narrows to 1–2 items"]],
      name: "Operations",
      tagline: "The daily rhythm: brief, queue, follow-through.",
      desc: "Runs the operating cadence — a morning brief, a prioritized queue across time horizons, and clear ownership of every open item.",
      points: [
        ["Morning brief", "The day, summarized before it starts."],
        ["Time horizons", "Today, this week, this month, and later."],
        ["Batch limits", "Each run handles a capped amount of work."]
      ],
      metrics: [["3", "Items in today's queue", 60], ["4", "Time horizons", 100], ["On", "Cadence status", 100]],
      items: [
        { t: "Review the morning brief", m: "Operations · start-of-day", p: "high" },
        { t: "Decide the top open item", m: "Operations · highest leverage", p: "high" },
        { t: "Triage this week's queue", m: "Operations · weekly horizon", p: "normal" },
        { t: "Confirm follow-ups are assigned", m: "Operations · ownership check", p: "normal" }
      ]
    },
    {
      id: "venture",
      meta: [["Cadence","Stage reviews and decision gates"],["Boundary","Company and deal details stay private"],["Low-Energy","Only the priority diligence review"]],
      name: "Venture Capital",
      tagline: "Pipeline, diligence, and decisions — organized.",
      desc: "Keeps investment work structured: opportunities move through defined stages, diligence is tracked, and decisions are recorded with their reasoning.",
      points: [
        ["Stage tracking", "Every opportunity has a clear stage."],
        ["Diligence", "Checklists keep reviews consistent."],
        ["Decision log", "Why a decision was made, on record."]
      ],
      metrics: [["—", "Pipeline overview", 40], ["—", "In diligence", 25], ["—", "Decisions pending", 15]],
      items: [
        { t: "Advance the priority diligence review", m: "Venture · decision gate", p: "high" },
        { t: "Prepare the next investment decision", m: "Venture · needs owner review", p: "high" },
        { t: "Refresh the pipeline overview", m: "Venture · weekly", p: "normal" },
        { t: "File completed reviews", m: "Venture · records", p: "normal" }
      ]
    },
    {
      id: "legal",
      meta: [["Cadence","Obligation and deadline tracking"],["Boundary","Signatures always wait for the owner"],["Low-Energy","Only the item that gates progress"]],
      name: "Legal & Governance",
      tagline: "Obligations, approvals, and clean records.",
      desc: "Tracks obligations and governance items, keeps documents organized, and ensures nothing is signed or committed without explicit approval.",
      points: [
        ["Obligations", "Deadlines surfaced before they are urgent."],
        ["Approvals", "Signatures always wait for the owner."],
        ["Records", "Documents organized and retrievable."]
      ],
      metrics: [["—", "Open items", 30], ["—", "Awaiting approval", 20], ["T0", "Signature gate", 100]],
      items: [
        { t: "Review the open governance item", m: "Legal · gates progress", p: "high" },
        { t: "Confirm approval status before action", m: "Legal · approval gate", p: "high" },
        { t: "Organize recently received documents", m: "Legal · records", p: "normal" }
      ]
    },
    {
      id: "network",
      meta: [["Cadence","Steady, respectful touchpoints"],["Boundary","Contact details never shown publicly"],["Low-Energy","One high-value follow-up"]],
      name: "Network",
      tagline: "Relationships maintained with intention.",
      desc: "Helps keep important professional relationships warm — timely follow-ups, thoughtful touchpoints, and context before every conversation.",
      points: [
        ["Follow-ups", "Nothing important goes cold."],
        ["Touchpoints", "A steady, respectful cadence."],
        ["Context", "Prepared before every conversation."]
      ],
      metrics: [["—", "Follow-ups due", 35], ["—", "Touchpoints this week", 50], ["—", "Intros pending", 20]],
      items: [
        { t: "Send the one high-value follow-up", m: "Network · drafted, awaiting approval", p: "high" },
        { t: "Prepare context for the next meeting", m: "Network · briefing", p: "normal" },
        { t: "Plan this week's touchpoints", m: "Network · cadence", p: "normal" }
      ]
    },
    {
      id: "personal",
      meta: [["Cadence","Owner-only"],["Boundary","Isolated from business and legal lanes"],["Low-Energy","Never displayed publicly"]],
      name: "Personal CRM",
      tagline: "Private by default. Always.",
      desc: "Personal relationships and social context are kept strictly separate from business lanes and are never displayed on any public surface.",
      points: [
        ["Isolated", "Kept apart from business and legal lanes."],
        ["Private", "Never shown on the public site."],
        ["Owner-only", "Visible only inside private access."]
      ],
      private: true,
      metrics: [],
      items: []
    }
  ];

  var GATES = [
    { tier: "T0", title: "Explicit approval", covers: "External sends, signatures, money movement, and new accounts.", approval: "Owner approval required, every time." },
    { tier: "T1", title: "Review first", covers: "Drafts and proposed changes prepared for the owner.", approval: "Owner reviews before anything proceeds." },
    { tier: "T2", title: "Routine & internal", covers: "Internal organization, summaries, and read-only checks.", approval: "Runs quietly and logs what it did." }
  ];


  var state = { pillar: 0, view: "today", lowEnergy: false, gate: 0 };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- Mobile menu ---------- */
  function initMenu() {
    var btn = $("[data-menu-toggle]");
    var menu = $("#mobileMenu");
    if (!btn || !menu) return;
    function setOpen(open) {
      menu.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      btn.classList.toggle("is-open", open);
    }
    btn.addEventListener("click", function () { setOpen(menu.hidden); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menu.hidden) { setOpen(false); btn.focus(); }
    });
    document.addEventListener("click", function (e) {
      if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) setOpen(false);
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 860) setOpen(false); });
  }

  /* ---------- Active route (defensive; markup already marks it) ---------- */
  function markActive() {
    var p = location.pathname.replace(/index\.html$/, "");
    if (p.length > 1 && p.charAt(p.length - 1) !== "/") p += "/";
    $all(".nav-links a, .mobile-menu a, .footer-links a").forEach(function (a) {
      var href = a.getAttribute("href");
      var on = href === p || (href !== "/" && p.indexOf(href) === 0);
      if (on) { a.setAttribute("aria-current", "page"); a.classList.add("is-active"); }
    });
  }

  /* ---------- Pillar explorer (home + pillars) ---------- */
  var tabsEl = $("#pillarTabs");
  function buildPillarTabs() {
    if (!tabsEl) return;
    tabsEl.innerHTML = PILLARS.map(function (p, i) {
      return '<button type="button" class="pillar-tab" role="tab" id="ptab-' + p.id + '" aria-controls="pillarPanel" aria-selected="' + (i === state.pillar) + '" tabindex="' + (i === state.pillar ? 0 : -1) + '" data-i="' + i + '">' +
        '<span class="num">' + pad(i + 1) + '</span><span class="name">' + esc(p.name) + '</span></button>';
    }).join("");
  }
  function renderPillarPanel() {
    if (!$("#pillarPanel")) return;
    var p = PILLARS[state.pillar];
    $("#pillarIndex").textContent = pad(state.pillar + 1);
    $("#pillarName").textContent = p.name;
    $("#pillarTagline").textContent = p.tagline;
    $("#pillarDesc").textContent = p.desc;
    $("#pillarPoints").innerHTML = p.points.map(function (pt) {
      return "<li><strong>" + esc(pt[0]) + "</strong><span>" + esc(pt[1]) + "</span></li>";
    }).join("");
    var metaEl = $("#pillarMeta");
    if (metaEl && p.meta) {
      metaEl.innerHTML = p.meta.map(function (m) { return "<div><dt>" + esc(m[0]) + "</dt><dd>" + esc(m[1]) + "</dd></div>"; }).join("");
    }
    $("#pillarPanel").setAttribute("aria-labelledby", "ptab-" + p.id);
    $all(".pillar-tab", tabsEl).forEach(function (b, i) {
      var on = i === state.pillar;
      b.setAttribute("aria-selected", String(on));
      b.setAttribute("tabindex", on ? "0" : "-1");
    });
    $all(".pillar-card").forEach(function (c, i) { c.classList.toggle("is-active", i === state.pillar); });
  }
  function buildPillarCards() {
    var el = $("#pillarCards");
    if (!el) return;
    el.innerHTML = PILLARS.map(function (p, i) {
      return '<button type="button" class="pillar-card" data-i="' + i + '"><span class="card-kicker">' + pad(i + 1) + (p.private ? " · Private" : "") + '</span><strong>' + esc(p.name) + '</strong><span>' + esc(p.tagline) + '</span></button>';
    }).join("");
  }

  /* ---------- Shared item rendering ---------- */
  function itemList(items, limit, waitNote) {
    var shown = typeof limit === "number" ? items.slice(0, limit) : items;
    var hidden = items.length - shown.length;
    var html = '<ul class="items">' + shown.map(function (it, i) {
      return '<li class="item' + (i === 0 ? " is-top" : "") + '"><span class="item-rank">' + pad(i + 1) + '</span><div><div class="item-title">' + esc(it.t) + '</div><div class="item-meta">' + esc(it.m) + '</div></div><span class="tag' + (it.p === "high" ? " high" : "") + '">' + (it.p === "high" ? "High leverage" : "Standard") + "</span></li>";
    }).join("") + "</ul>";
    if (hidden > 0 && waitNote) html += '<div class="waiting">' + hidden + (hidden === 1 ? " item" : " items") + " waiting — parked until energy returns.</div>";
    return html;
  }
  function lockedBlock() {
    return '<div class="locked"><span class="status status-lock">Private</span><h4>Personal CRM is never shown publicly</h4><p class="muted">This pillar is isolated from business lanes and only visible inside private command access.</p><a class="btn btn-ghost" href="/access/">Private Command Access</a></div>';
  }
  function todayItems() {
    var all = [];
    PILLARS.forEach(function (p) {
      if (p.private) return;
      p.items.forEach(function (it, idx) { if (idx < 2) all.push(it); });
    });
    all.sort(function (a, b) { return (a.p === "high" ? 0 : 1) - (b.p === "high" ? 0 : 1); });
    return all.slice(0, 6);
  }

  /* ---------- Command preview (home) ---------- */
  var navEl = $("#previewNav");
  function buildPreviewNav() {
    if (!navEl) return;
    navEl.innerHTML = PILLARS.map(function (p, i) {
      var count = p.private ? "private" : String(p.items.length);
      return '<button type="button" class="side-item" aria-pressed="' + (i === state.pillar) + '" data-i="' + i + '"><span>' + esc(p.name) + '</span><span class="count">' + count + "</span></button>";
    }).join("");
  }
  function renderPreview() {
    if (!$("#previewContent")) return;
    var p = PILLARS[state.pillar];
    var out = $("#previewContent");
    var title = $("#previewTitle");
    var caption = $("#previewCaption");
    var calm = state.lowEnergy;

    $("#console").classList.toggle("is-calm", calm);
    $("#calmNote").hidden = !calm;
    var st = $("#lowEnergyState");
    st.textContent = calm ? "On · 2 items" : "Off";
    st.classList.toggle("is-on", calm);

    $all(".side-item", navEl).forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === state.pillar)); });
    $all(".segmented button[data-view]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-view") === state.view)); });

    if (state.view === "gates") {
      title.textContent = "Approval tiers";
      caption.textContent = "What each tier covers before anything proceeds.";
      var g = GATES[state.gate];
      out.innerHTML = '<div class="gates">' + GATES.map(function (x, i) {
        return '<button type="button" class="gate" aria-pressed="' + (i === state.gate) + '" data-g="' + i + '"><span class="tier">' + x.tier + "</span><h4>" + esc(x.title) + "</h4><p>" + esc(x.covers) + "</p></button>";
      }).join("") + '</div><div class="gate-detail"><dl><dt>Tier</dt><dd>' + g.tier + " · " + esc(g.title) + "</dd><dt>Covers</dt><dd>" + esc(g.covers) + "</dd><dt>Approval</dt><dd>" + esc(g.approval) + "</dd></dl></div>";
      return;
    }
    if (state.view === "pillar") {
      title.textContent = p.name;
      caption.textContent = p.private ? "Private pillar" : (calm ? "Narrowed to the highest-leverage items." : "Pillar overview · sample items");
      if (p.private) { out.innerHTML = lockedBlock(); return; }
      var metrics = '<div class="metrics">' + p.metrics.map(function (m) {
        return '<div class="metric"><div class="v">' + esc(m[0]) + '</div><div class="l">' + esc(m[1]) + '</div><div class="bar"><i style="width:' + m[2] + '%"></i></div></div>';
      }).join("") + "</div>";
      out.innerHTML = (calm ? "" : metrics) + itemList(p.items, calm ? 2 : undefined, calm);
      return;
    }
    var items = todayItems();
    title.textContent = calm ? "Today · the 2 that matter" : "Today";
    caption.textContent = calm ? "Narrowed to the highest-leverage items. Everything else waits, no guilt." : "Top of the queue across pillars. Cap 3.";
    out.innerHTML = itemList(items, calm ? 2 : 3, calm);
  }

  /* ---------- Gates (pillars page) ---------- */
  function renderGates() {
    var wrap = $("#gateButtons");
    if (!wrap) return;
    var g = GATES[state.gate];
    wrap.innerHTML = GATES.map(function (x, i) {
      return '<button type="button" class="gate" aria-pressed="' + (i === state.gate) + '" data-g="' + i + '"><span class="tier">' + x.tier + "</span><h4>" + esc(x.title) + "</h4><p>" + esc(x.covers) + "</p></button>";
    }).join("");
    $("#gateDetail").innerHTML = '<dl><dt>Tier</dt><dd>' + g.tier + " · " + esc(g.title) + "</dd><dt>Covers</dt><dd>" + esc(g.covers) + "</dd><dt>Approval</dt><dd>" + esc(g.approval) + "</dd></dl>";
  }

  /* ---------- Low-Energy demo (pillars page) ---------- */
  function renderDemo() {
    var list = $("#demoList");
    if (!list) return;
    var calm = state.lowEnergy;
    var items = todayItems();
    var st = $("#lowEnergyState");
    st.textContent = calm ? "On · 2 items" : "Off";
    st.classList.toggle("is-on", calm);
    $("#lowEnergyDemo").classList.toggle("is-calm", calm);
    $("#demoTitle").textContent = calm ? "Today · the 2 that matter" : "Today";
    $("#demoCaption").textContent = calm ? "Narrowed to the highest-leverage items. Everything else waits, no guilt." : "Top of the queue across pillars. Cap 3.";
    list.innerHTML = itemList(items, calm ? 2 : 3, calm);
  }

  /* ---------- Ops board (ops page) ---------- */
  var OPS_DEFAULT = [
    { id: 1, t: "Confirm tomorrow's schedule", a: "Front desk", s: "todo", p: "high" },
    { id: 2, t: "Restock shared supplies", a: "Facilities", s: "todo", p: "normal" },
    { id: 3, t: "Review weekly checklist", a: "Operations", s: "todo", p: "high" },
    { id: 4, t: "Prepare welcome packets", a: "Guest services", s: "todo", p: "normal" },
    { id: 5, t: "Inspect common areas", a: "Facilities", s: "progress", p: "normal" },
    { id: 6, t: "Update the shift handover notes", a: "Operations", s: "progress", p: "high" },
    { id: 7, t: "Label storage bins", a: "Facilities", s: "done", p: "normal" },
    { id: 8, t: "Archive last week's reports", a: "Operations", s: "done", p: "normal" }
  ];
  var STATUS = { todo: "To-Do", progress: "In Progress", done: "Done" };
  var NEXT = { todo: "progress", progress: "done", done: "todo" };
  var ACTION = { todo: "Start", progress: "Mark done", done: "Reopen" };
  var ops = { tasks: OPS_DEFAULT.map(function (x) { return Object.assign({}, x); }), filter: "all", calm: false };

  function renderOps() {
    var cols = $("#opsColumns");
    if (!cols) return;
    var tasks = ops.tasks;
    var counts = { todo: 0, progress: 0, done: 0 };
    tasks.forEach(function (t) { counts[t.s]++; });
    $("#opsSummary").innerHTML = ["todo", "progress", "done"].map(function (k) {
      return '<span class="sum sum-' + k + '"><b>' + counts[k] + "</b> " + STATUS[k] + "</span>";
    }).join("");
    $all("#opsFilters button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-filter") === ops.filter)); });
    $("#opsCalm").hidden = !ops.calm;
    $("#opsBoard").classList.toggle("is-calm", ops.calm);

    var visible = tasks;
    if (ops.calm) {
      visible = tasks.filter(function (t) { return t.s !== "done" && t.p === "high"; })
        .sort(function (a, b) { return (a.s === "progress" ? 0 : 1) - (b.s === "progress" ? 0 : 1); })
        .slice(0, 2);
    }
    var keys = ops.filter === "all" || ops.calm ? ["todo", "progress", "done"] : [ops.filter];
    if (ops.calm) keys = ["todo", "progress", "done"].filter(function (k) { return visible.some(function (t) { return t.s === k; }); });

    cols.className = "board-columns" + (keys.length === 1 ? " single" : "");
    cols.innerHTML = keys.map(function (k) {
      var list = visible.filter(function (t) { return t.s === k; });
      return '<section class="board-col col-' + k + '" aria-label="' + STATUS[k] + '"><header><h3>' + STATUS[k] + '</h3><span class="col-count">' + list.length + "</span></header>" +
        (list.length ? '<ul class="task-list">' + list.map(function (t) {
          return '<li class="task' + (t.p === "high" ? " is-high" : "") + (t.s === "done" ? " is-done" : "") + '"><div class="task-top"><span class="task-title">' + esc(t.t) + '</span>' + (t.p === "high" ? '<span class="tag high">High leverage</span>' : "") + '</div><div class="task-bottom"><span class="task-area">' + esc(t.a) + ' · Sample</span><button type="button" class="task-action" data-task="' + t.id + '">' + ACTION[t.s] + ' <span aria-hidden="true">→</span></button></div></li>';
        }).join("") + "</ul>" : '<p class="col-empty">Nothing here.</p>') + "</section>";
    }).join("");
    if (ops.calm) {
      var parked = tasks.filter(function (t) { return t.s !== "done"; }).length - visible.length;
      if (parked > 0) cols.innerHTML += '<div class="waiting">' + parked + (parked === 1 ? " open item" : " open items") + " waiting — parked until energy returns.</div>";
    }
  }

  /* ---------- Events ---------- */
  function selectPillar(i) {
    state.pillar = i;
    renderPillarPanel();
    renderPreview();
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("button") : null;
    if (!t) return;
    if (t.classList.contains("pillar-tab") || t.classList.contains("pillar-card")) {
      selectPillar(Number(t.getAttribute("data-i")));
      if (t.classList.contains("pillar-card")) {
        var panel = $("#pillarPanel");
        if (panel && window.innerWidth <= 960) panel.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }
    if (t.classList.contains("side-item")) {
      state.pillar = Number(t.getAttribute("data-i"));
      if (state.view === "today" || state.view === "gates") state.view = "pillar";
      renderPillarPanel();
      renderPreview();
      return;
    }
    if (t.hasAttribute("data-view")) { state.view = t.getAttribute("data-view"); renderPreview(); return; }
    if (t.hasAttribute("data-g")) { state.gate = Number(t.getAttribute("data-g")); renderPreview(); renderGates(); return; }
    if (t.hasAttribute("data-filter")) { ops.filter = t.getAttribute("data-filter"); renderOps(); return; }
    if (t.hasAttribute("data-task")) {
      var id = Number(t.getAttribute("data-task"));
      ops.tasks.forEach(function (x) { if (x.id === id) x.s = NEXT[x.s]; });
      renderOps();
      var again = $('[data-task="' + id + '"]');
      if (again) again.focus();
      return;
    }
    if (t.id === "opsReset") { ops.tasks = OPS_DEFAULT.map(function (x) { return Object.assign({}, x); }); ops.filter = "all"; renderOps(); return; }
  });

  document.addEventListener("keydown", function (e) {
    var active = document.activeElement;
    if (active && active.classList && active.classList.contains("pillar-tab")) {
      var i = state.pillar;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") i = (i + 1) % PILLARS.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") i = (i - 1 + PILLARS.length) % PILLARS.length;
      else if (e.key === "Home") i = 0;
      else if (e.key === "End") i = PILLARS.length - 1;
      else return;
      e.preventDefault();
      selectPillar(i);
      var btn = $("#ptab-" + PILLARS[i].id);
      if (btn) btn.focus();
    }
  });

  var toggle = $("#lowEnergy");
  if (toggle) {
    toggle.addEventListener("change", function () {
      state.lowEnergy = toggle.checked;
      renderPreview();
      renderDemo();
    });
  }
  var opsToggle = $("#opsLowEnergy");
  if (opsToggle) {
    opsToggle.addEventListener("change", function () { ops.calm = opsToggle.checked; renderOps(); });
  }

  initMenu();
  markActive();
  buildPillarTabs();
  buildPillarCards();
  buildPreviewNav();
  renderPillarPanel();
  renderPreview();
  renderGates();
  renderDemo();
  renderOps();
})();
