/* AJ World — ajworld.ai · zero-dependency interactions.
   All preview content below is illustrative sample data. No operational data is loaded. */
(function () {
  "use strict";

  var PILLARS = [
    {
      id: "wellness",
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

  /* ---------- Pillar explorer ---------- */
  var tabsEl = $("#pillarTabs");
  function buildPillarTabs() {
    if (!tabsEl) return;
    tabsEl.innerHTML = PILLARS.map(function (p, i) {
      return '<button type="button" class="pillar-tab" role="tab" id="ptab-' + p.id + '" aria-controls="pillarPanel" aria-selected="' + (i === state.pillar) + '" tabindex="' + (i === state.pillar ? 0 : -1) + '" data-i="' + i + '">' +
        '<span class="num">' + pad(i + 1) + '</span><span class="name">' + esc(p.name) + '</span></button>';
    }).join("");
  }
  function renderPillarPanel() {
    var p = PILLARS[state.pillar];
    $("#pillarIndex").textContent = pad(state.pillar + 1);
    $("#pillarName").textContent = p.name;
    $("#pillarTagline").textContent = p.tagline;
    $("#pillarDesc").textContent = p.desc;
    $("#pillarPoints").innerHTML = p.points.map(function (pt) {
      return "<li><strong>" + esc(pt[0]) + "</strong><span>" + esc(pt[1]) + "</span></li>";
    }).join("");
    $("#pillarPanel").setAttribute("aria-labelledby", "ptab-" + p.id);
    $all(".pillar-tab", tabsEl).forEach(function (b, i) {
      var on = i === state.pillar;
      b.setAttribute("aria-selected", String(on));
      b.setAttribute("tabindex", on ? "0" : "-1");
    });
  }

  /* ---------- Command preview ---------- */
  var navEl = $("#previewNav");
  function buildPreviewNav() {
    if (!navEl) return;
    navEl.innerHTML = PILLARS.map(function (p, i) {
      var count = p.private ? "private" : String(p.items.length);
      return '<button type="button" class="side-item" aria-pressed="' + (i === state.pillar) + '" data-i="' + i + '"><span>' + esc(p.name) + '</span><span class="count">' + count + "</span></button>";
    }).join("");
  }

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
    return '<div class="locked"><span class="status status-lock">Private</span><h4>Personal CRM is never shown publicly</h4><p class="muted">This pillar is isolated from business lanes and only visible inside private command access.</p><button class="btn btn-ghost" type="button" data-open-private>Private Command Access</button></div>';
  }

  function todayItems() {
    // Top item from each non-private pillar, ordered by leverage.
    var all = [];
    PILLARS.forEach(function (p) {
      if (p.private) return;
      p.items.forEach(function (it, idx) { if (idx < 2) all.push(it); });
    });
    all.sort(function (a, b) { return (a.p === "high" ? 0 : 1) - (b.p === "high" ? 0 : 1); });
    return all.slice(0, 6);
  }

  function renderPreview() {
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
    $all(".segmented button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-view") === state.view)); });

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

    // today
    var items = todayItems();
    var limit = calm ? 2 : 3;
    title.textContent = calm ? "Today · the 2 that matter" : "Today";
    caption.textContent = calm ? "Narrowed to the highest-leverage items. Everything else waits, no guilt." : "Top of the queue across pillars. Cap 3.";
    out.innerHTML = itemList(items, limit, calm);
  }

  /* ---------- Modal ---------- */
  var modal = $("#privateModal");
  var lastFocus = null;
  function openModal() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("modal-open");
    var close = $(".modal-close", modal);
    if (close) close.focus();
  }
  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function trapFocus(e) {
    if (modal.hidden || e.key !== "Tab") return;
    var f = $all('button, [href], input, [tabindex]:not([tabindex="-1"])', modal).filter(function (el) { return !el.disabled; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------- Events ---------- */
  function selectPillar(i) {
    state.pillar = i;
    renderPillarPanel();
    renderPreview();
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("button, a, [data-open-private]") : null;
    if (!t) {
      if (e.target === modal) closeModal();
      return;
    }
    if (t.hasAttribute("data-open-private")) { e.preventDefault(); openModal(); return; }
    if (t.hasAttribute("data-close-private")) { closeModal(); return; }
    if (t.classList.contains("pillar-tab")) { selectPillar(Number(t.getAttribute("data-i"))); return; }
    if (t.classList.contains("side-item")) {
      state.pillar = Number(t.getAttribute("data-i"));
      if (state.view === "today" || state.view === "gates") state.view = "pillar";
      renderPillarPanel();
      renderPreview();
      return;
    }
    if (t.hasAttribute("data-view")) { state.view = t.getAttribute("data-view"); renderPreview(); return; }
    if (t.hasAttribute("data-g")) { state.gate = Number(t.getAttribute("data-g")); renderPreview(); return; }
    if (e.target === modal) closeModal();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !modal.hidden) { closeModal(); return; }
    trapFocus(e);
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
    });
  }

  buildPillarTabs();
  buildPreviewNav();
  renderPillarPanel();
  renderPreview();
})();
