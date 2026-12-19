(function () {
  "use strict";

  var DATA = window.HANDBOOK;
  if (!DATA) return;

  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  var store = {
    get: function (k, fb) {
      try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; }
    },
    set: function (k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    }
  };

  var CHECK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
  var CROSS_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  /* ---------- render preface ---------- */
  function renderPreface() {
    var p = DATA.preface;
    document.getElementById("prefaceEyebrow").textContent = p.eyebrow;
    document.getElementById("prefaceTitle").textContent = p.title;
    document.getElementById("prefaceLead").textContent = p.lead;

    var body = document.getElementById("prefaceBody");
    body.innerHTML = p.body.map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("");

    var pillars = document.getElementById("prefacePillars");
    pillars.innerHTML = p.pillars.map(function (pl) {
      return '<div class="pillar reveal">' +
        '<div class="pillar-key">' + esc(pl.key) + "</div>" +
        "<div>" +
        '<div class="pillar-name">' + esc(pl.name) + "</div>" +
        '<div class="pillar-desc">' + esc(pl.desc) + "</div>" +
        "</div></div>";
    }).join("");

    var q = document.getElementById("prefaceQuote");
    q.className = "epigraph reveal";
    var trans = p.quote.translation
      ? '<p class="epigraph-trans"><span>译</span>' + esc(p.quote.translation) + "</p>"
      : "";
    q.innerHTML = esc(p.quote.text) + "<cite>—— " + esc(p.quote.source) + "</cite>" + trans;
  }

  /* ---------- render stages ---------- */
  function renderStages() {
    var s = DATA.stages;
    if (!s) return;
    document.getElementById("stagesEyebrow").textContent = s.eyebrow;
    document.getElementById("stagesTitle").textContent = s.title;
    document.getElementById("stagesLead").textContent = s.lead;
    var box = document.getElementById("stageList");
    if (!box) return;
    var groups = [["junior", "初", s.junior], ["senior", "高", s.senior]];
    box.innerHTML = groups.map(function (g) {
      var d = g[2];
      var focuses = d.focuses.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("");
      return '<article class="stage-card stage-' + g[0] + ' reveal">' +
        '<div class="stage-head"><span class="stage-no">' + esc(g[1]) + '</span>' +
        '<div><h3>' + esc(d.title) + '</h3><p class="stage-sub">' + esc(d.subtitle) + '</p></div></div>' +
        '<ul class="stage-focus">' + focuses + "</ul>" +
        "</article>";
    }).join("");
  }

  /* ---------- render three views (sans) ---------- */
  function renderSans() {
    var s = DATA.sans;
    if (!s) return;
    document.getElementById("sansEyebrow").textContent = s.eyebrow;
    document.getElementById("sansTitle").textContent = s.title;
    document.getElementById("sansLead").textContent = s.lead;
    var list = document.getElementById("sansList");
    if (list) {
      list.innerHTML = s.views.map(function (v) {
        var yes = v.yes.map(function (t) { return '<li><span class="cm-mark cm-yes">' + CHECK_SVG + '</span><span class="cm-text">' + esc(t) + "</span></li>"; }).join("");
        var no = v.no.map(function (o) { return '<li><span class="cm-mark cm-no">' + CROSS_SVG + '</span><span class="cm-text">' + esc(o["do"]) + '<span class="cm-why">' + esc(o.why) + "</span></span></li>"; }).join("");
        var pr = v.practice.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
        var trans = v.motto.translation ? '<p class="motto-trans"><span>译</span>' + esc(v.motto.translation) + "</p>" : "";
        return '<article class="sans-view reveal">' +
          '<div class="sans-view-head"><span class="sans-key">' + esc(v.key) + "</span>" +
          '<div><h3>' + esc(v.name) + " · " + esc(v.sub) + '</h3><p class="sans-q">核心问题：' + esc(v.question) + "</p></div></div>" +
          '<blockquote class="motto"><p class="motto-text">' + esc(v.motto.text) + "</p><cite>—— " + esc(v.motto.source) + "</cite>" + trans + "</blockquote>" +
          '<p class="sans-meaning">' + esc(v.meaning) + "</p>" +
          '<div class="contrast">' +
          '<div class="contrast-col contrast-junzi"><h4 class="contrast-title">应当如此</h4><ul class="cm-list">' + yes + "</ul></div>" +
          '<div class="contrast-col contrast-xiaoren"><h4 class="contrast-title">常见误区</h4><ul class="cm-list">' + no + "</ul></div>" +
          "</div>" +
          '<div class="sans-practice"><h4>今日可行</h4><ul>' + pr + "</ul></div>" +
          "</article>";
      }).join("");
    }
    var note = document.getElementById("sansNote");
    if (note) note.textContent = s.note;
  }

  /* ---------- render chapters ---------- */
  function renderChapters() {
    var wrap = document.getElementById("chapterList");
    var saved = store.get("junzi.practice", {});
    wrap.innerHTML = DATA.chapters.map(function (ch, ci) {
      var done = saved[ch.id] || [];
      var practices = ch.practices.map(function (text, i) {
        var isDone = done.indexOf(i) !== -1;
        return '<li class="practice-item' + (isDone ? " done" : "") + '" role="checkbox" tabindex="0" aria-checked="' + isDone + '" data-chapter="' + esc(ch.id) + '" data-index="' + i + '">' +
          '<span class="check">' + CHECK_SVG + "</span>" +
          '<span class="practice-text">' + esc(text) + "</span>" +
          "</li>";
      }).join("");

      var meaning = (Array.isArray(ch.meaning) ? ch.meaning : [ch.meaning]).map(function (t) {
        return "<p>" + esc(t) + "</p>";
      }).join("");

      var junzi = ch.junzi.map(function (t) {
        return '<li><span class="cm-mark cm-yes">' + CHECK_SVG + '</span><span class="cm-text">' + esc(t) + "</span></li>";
      }).join("");

      var xiaoren = ch.xiaoren.map(function (o) {
        return '<li><span class="cm-mark cm-no">' + CROSS_SVG + '</span><span class="cm-text">' + esc(o["do"]) + '<span class="cm-why">' + esc(o.why) + "</span></span></li>";
      }).join("");

      var scenes = ch.scenes.map(function (s) {
        return '<div class="scene">' +
          '<p class="scene-title">' + esc(s.title) + "</p>" +
          '<div class="scene-row scene-good"><span class="scene-tag">宜</span><span class="scene-text">' + esc(s.good) + "</span></div>" +
          '<div class="scene-row scene-bad"><span class="scene-tag">忌</span><span class="scene-text">' + esc(s.bad) + "</span></div>" +
          "</div>";
      }).join("");

      var mottoTrans = ch.motto.translation
        ? '<p class="motto-trans"><span>译</span>' + esc(ch.motto.translation) + "</p>"
        : "";

      var tales = '<div class="tales reveal">' +
        '<h3 class="practice-head"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M5 8l7-5 7 5"/></svg>故事镜鉴</h3>' +
        '<div class="tale tale-good"><p class="tale-kicker">正 · 名人少年</p><p class="tale-title">' + esc(ch.story.title) + '</p><p class="tale-body">' + esc(ch.story.body) + '</p><p class="tale-lesson">启示：' + esc(ch.story.lesson) + '</p></div>' +
        '<div class="tale tale-bad"><p class="tale-kicker">反 · 反面事例</p><p class="tale-title">' + esc(ch.counter.title) + '</p><p class="tale-body">' + esc(ch.counter.body) + '</p><p class="tale-lesson">警示：' + esc(ch.counter.lesson) + '</p></div>' +
        "</div>";

      var moneyComparison = "";
      if (ch.moneyComparison) {
        var mc = ch.moneyComparison;
        var junziItems = mc.junzi.map(function (item) {
          return '<div class="mc-item mc-junzi">' +
            '<span class="mc-aspect">' + esc(item.aspect) + '</span>' +
            '<span class="mc-view">' + esc(item.view) + '</span>' +
            '<span class="mc-detail">' + esc(item.detail) + '</span>' +
            "</div>";
        }).join("");
        
        var xiaorenItems = mc.xiaoren.map(function (item) {
          return '<div class="mc-item mc-xiaoren">' +
            '<span class="mc-aspect">' + esc(item.aspect) + '</span>' +
            '<span class="mc-view">' + esc(item.view) + '</span>' +
            '<span class="mc-detail">' + esc(item.detail) + '</span>' +
            "</div>";
        }).join("");
        
        moneyComparison = '<div class="money-comparison reveal">' +
          '<h3 class="practice-head"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M2 12h20"/></svg>金钱观对比分析</h3>' +
          '<p class="mc-intro">' + esc(mc.intro) + '</p>' +
          '<div class="mc-grid">' +
            '<div class="mc-col mc-col-junzi">' +
              '<h4 class="mc-col-title">君子的金钱观</h4>' +
              junziItems +
            "</div>" +
            '<div class="mc-col mc-col-xiaoren">' +
              '<h4 class="mc-col-title">小人的金钱观</h4>' +
              xiaorenItems +
            "</div>" +
          "</div>" +
          '<div class="mc-conclusion">' +
            '<p>' + esc(mc.conclusion) + '</p>' +
          "</div>" +
        "</div>";
      }

      var stageNote = '<div class="stage-note">' +
        '<div class="stage-note-item"><span class="stage-badge">初中</span><p>' + esc(ch.stage.junior) + "</p></div>" +
        '<div class="stage-note-item"><span class="stage-badge stage-badge-senior">高中</span><p>' + esc(ch.stage.senior) + "</p></div>" +
        "</div>";

      return '<article class="chapter" id="ch-' + esc(ch.id) + '">' +
        '<div class="chapter-rail"><div class="chapter-rail-inner reveal">' +
        '<span class="chapter-num">' + esc(ch.num) + "</span>" +
        '<span class="chapter-label">第 ' + (ci + 1) + " 章</span>" +
        "</div></div>" +
        '<div class="chapter-body">' +
        '<div class="chapter-head reveal">' +
        '<h2 class="chapter-title">' + esc(ch.title) + "</h2>" +
        '<span class="chapter-sub">' + esc(ch.subtitle) + "</span>" +
        "</div>" +
        '<blockquote class="motto reveal">' +
        '<p class="motto-text">' + esc(ch.motto.text) + "</p>" +
        "<cite>—— " + esc(ch.motto.source) + "</cite>" +
        mottoTrans +
        "</blockquote>" +
        '<div class="meaning reveal">' + meaning + "</div>" +
        '<div class="contrast reveal">' +
        '<div class="contrast-col contrast-junzi">' +
        '<h4 class="contrast-title">君子如是</h4>' +
        '<ul class="cm-list">' + junzi + "</ul>" +
        "</div>" +
        '<div class="contrast-col contrast-xiaoren">' +
        '<h4 class="contrast-title">小人如彼</h4>' +
        '<ul class="cm-list">' + xiaoren + "</ul>" +
        "</div></div>" +
        tales +
        '<div class="scenes reveal">' +
        '<h3 class="practice-head"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h10M4 18h13"/><circle cx="19" cy="12" r="2"/></svg>场景取舍</h3>' +
        scenes +
        "</div>" +
        moneyComparison +
        '<div class="practice-block reveal">' +
        '<h3 class="practice-head"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>今日可行</h3>' +
        '<ul class="practice-list">' + practices + "</ul>" +
        "</div>" +
        '<p class="tip reveal">' + esc(ch.tip) + "</p>" +
        stageNote +
        assessBlock(ch) +
        "</div></article>";
    }).join("");
  }

  /* ---------- assessment ---------- */
  function assessBlock(ch) {
    var a = DATA.assessment;
    var items = (a.items && a.items[ch.id]) || [];
    if (!items.length) return "";
    var rows = items.map(function (t, i) {
      var nums = [1, 2, 3, 4, 5].map(function (v) {
        return '<button type="button" class="assess-dot" data-v="' + v + '" aria-label="' + v + '分">' + v + "</button>";
      }).join("");
      return '<li class="assess-item" data-i="' + i + '"><span class="assess-text">' + esc(t) + '</span><span class="assess-scale">' + nums + "</span></li>";
    }).join("");
    return '<div class="assess" data-chapter="' + esc(ch.id) + '" data-count="' + items.length + '">' +
      '<h3 class="practice-head"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>自评量表</h3>' +
      '<p class="assess-intro">' + esc(a.intro) + "</p>" +
      '<ol class="assess-list">' + rows + "</ol>" +
      '<div class="assess-result"><span class="assess-score">尚未评分</span><span class="assess-level"></span></div>' +
      "</div>";
  }

  function paintAssessItem(li, v) {
    li.classList.toggle("rated", v > 0);
    li.querySelectorAll(".assess-dot").forEach(function (b) {
      b.classList.toggle("active", v > 0 && Number(b.getAttribute("data-v")) <= v);
    });
  }

  function updateAssess(box) {
    var cid = box.getAttribute("data-chapter");
    var count = Number(box.getAttribute("data-count")) || 0;
    var sc = store.get("junzi.assess", {});
    var arr = sc[cid] || [];
    var total = 0, done = 0;
    arr.forEach(function (x) { if (x) { total += x; done++; } });
    var scoreEl = box.querySelector(".assess-score");
    var lvlEl = box.querySelector(".assess-level");
    if (done === 0) { scoreEl.textContent = "尚未评分"; lvlEl.textContent = ""; return; }
    scoreEl.textContent = "得分 " + total + " / " + (count * 5) + "（已评 " + done + "/" + count + "）";
    var lv = DATA.assessment.levels.filter(function (l) { return total >= l.min && total <= l.max; })[0];
    lvlEl.textContent = lv ? "· " + lv.label + "：" + lv.desc : "";
  }

  function bindAssessment() {
    var saved = store.get("junzi.assess", {});
    document.querySelectorAll(".assess").forEach(function (box) {
      var cid = box.getAttribute("data-chapter");
      var arr = saved[cid] || [];
      box.querySelectorAll(".assess-item").forEach(function (li) {
        var i = Number(li.getAttribute("data-i"));
        paintAssessItem(li, arr[i] || 0);
      });
      updateAssess(box);
      box.querySelectorAll(".assess-dot").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var li = btn.closest(".assess-item");
          var i = Number(li.getAttribute("data-i"));
          var v = Number(btn.getAttribute("data-v"));
          var sc = store.get("junzi.assess", {});
          var a = sc[cid] || [];
          a[i] = v;
          sc[cid] = a;
          store.set("junzi.assess", sc);
          paintAssessItem(li, v);
          updateAssess(box);
        });
      });
    });
  }

  /* ---------- render guide ---------- */
  function renderGuide() {
    var g = DATA.guide;
    if (!g) return;
    document.getElementById("guideEyebrow").textContent = g.eyebrow;
    document.getElementById("guideTitle").textContent = g.title;
    document.getElementById("guideLead").textContent = g.lead;
    var box = document.getElementById("guideList");
    if (box) {
      box.innerHTML = g.sections.map(function (s, i) {
        var pts = s.points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("");
        return '<article class="guide-item reveal">' +
          '<div class="guide-no">' + String(i + 1).padStart(2, "0") + "</div>" +
          '<div class="guide-body"><h3>' + esc(s.title) + "</h3><ul>" + pts + "</ul></div></article>";
      }).join("");
    }
    var wk = document.getElementById("guideWeekly");
    if (wk && g.weekly && g.weekly.length) {
      wk.innerHTML = '<h3 class="guide-weekly-title">一次三十分钟的共读流程</h3><ol>' +
        g.weekly.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>";
    }
  }

  /* ---------- render toc ---------- */
  function renderToc() {
    var list = document.getElementById("tocList");
    var items = ['<a class="toc-item" href="#preface" data-target="preface"><span class="toc-idx">卷</span><span class="toc-name">何为君子</span><span class="toc-sub">总纲</span></a>'];
    items.push('<a class="toc-item" href="#sans" data-target="sans"><span class="toc-idx">观</span><span class="toc-name">少年三观</span><span class="toc-sub">价值 / 世界 / 人生</span></a>');
    items.push('<a class="toc-item" href="#stages" data-target="stages"><span class="toc-idx">段</span><span class="toc-name">初中 / 高中</span><span class="toc-sub">分阶段</span></a>');
    DATA.chapters.forEach(function (ch) {
      items.push('<a class="toc-item" href="#ch-' + esc(ch.id) + '" data-target="ch-' + esc(ch.id) + '">' +
        '<span class="toc-idx">' + esc(ch.num) + "</span>" +
        '<span class="toc-name">' + esc(ch.title) + "</span>" +
        '<span class="toc-sub">' + esc(ch.subtitle) + "</span></a>");
    });
    items.push('<a class="toc-item" href="#daily" data-target="daily"><span class="toc-idx">日</span><span class="toc-name">功过格</span><span class="toc-sub">每日</span></a>');
    items.push('<a class="toc-item" href="#guide" data-target="guide"><span class="toc-idx">导</span><span class="toc-name">共读指南</span><span class="toc-sub">家长 / 老师</span></a>');
    list.innerHTML = items.join("");
  }

  /* ---------- render daily ---------- */
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }

  function renderDaily() {
    var d = DATA.daily;
    document.getElementById("dailyEyebrow").textContent = d.eyebrow;
    document.getElementById("dailyTitle").textContent = d.title;
    document.getElementById("dailyLead").textContent = d.lead;

    var cl = document.getElementById("dailyChecklist");
    cl.innerHTML = d.items.map(function (t, i) {
      return '<div class="daily-item" role="checkbox" tabindex="0" aria-checked="false" data-index="' + i + '">' +
        '<span class="check">' + CHECK_SVG + "</span>" +
        '<span class="daily-item-text">' + esc(t) + "</span>" +
        '<span class="daily-item-idx">' + String(i + 1).padStart(2, "0") + "</span>" +
        "</div>";
    }).join("");

    document.getElementById("dailyGood").setAttribute("placeholder", d.goodPlaceholder);
    document.getElementById("dailyBad").setAttribute("placeholder", d.badPlaceholder);

    var dd = new Date();
    var week = ["日", "一", "二", "三", "四", "五", "六"][dd.getDay()];
    document.getElementById("dailyDate").textContent = dd.getFullYear() + " 年 " + (dd.getMonth() + 1) + " 月 " + dd.getDate() + " 日 · 星期" + week;
  }

  /* ---------- daily state ---------- */
  var DAILY_KEY = "junzi.daily";
  var dailyState = { date: todayKey(), checked: [], good: "", bad: "" };

  function loadDaily() {
    var saved = store.get(DAILY_KEY, null);
    if (saved && saved.date === todayKey()) {
      dailyState = saved;
    }
    var items = document.querySelectorAll(".daily-item");
    items.forEach(function (el) {
      var i = Number(el.getAttribute("data-index"));
      var on = dailyState.checked.indexOf(i) !== -1;
      el.classList.toggle("done", on);
      el.setAttribute("aria-checked", on ? "true" : "false");
    });
    document.getElementById("dailyGood").value = dailyState.good || "";
    document.getElementById("dailyBad").value = dailyState.bad || "";
    updateRing();
  }

  function saveDaily() {
    store.set(DAILY_KEY, dailyState);
    var tip = document.getElementById("dailySaved");
    tip.textContent = "已自动记录";
    tip.classList.add("show");
    clearTimeout(saveDaily._t);
    saveDaily._t = setTimeout(function () { tip.classList.remove("show"); }, 1600);
  }

  function updateRing() {
    var n = dailyState.checked.length;
    var total = DATA.daily.items.length;
    var C = 326.7;
    var ratio = total ? n / total : 0;
    document.getElementById("ringFill").style.strokeDashoffset = String(C * (1 - ratio));
    document.getElementById("ringCount").textContent = n;
    var cap = document.getElementById("ringCaption");
    if (n === 0) cap.textContent = "今日功课，尚未开始。";
    else if (n < total) cap.textContent = "已行 " + n + " 事，继续添一分。";
    else cap.textContent = "今日七事皆备，善哉。";
  }

  /* ---------- events ---------- */
  function bindPractices() {
    var map = store.get("junzi.practice", {});
    document.querySelectorAll(".practice-item").forEach(function (el) {
      function toggle() {
        var cid = el.getAttribute("data-chapter");
        var i = Number(el.getAttribute("data-index"));
        var arr = map[cid] || [];
        var pos = arr.indexOf(i);
        if (pos === -1) arr.push(i); else arr.splice(pos, 1);
        map[cid] = arr;
        store.set("junzi.practice", map);
        var on = arr.indexOf(i) !== -1;
        el.classList.toggle("done", on);
        el.setAttribute("aria-checked", on ? "true" : "false");
      }
      el.addEventListener("click", toggle);
      el.addEventListener("keydown", function (e) {
        if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggle(); }
      });
    });
  }

  function bindDaily() {
    document.querySelectorAll(".daily-item").forEach(function (el) {
      function toggle() {
        var i = Number(el.getAttribute("data-index"));
        var pos = dailyState.checked.indexOf(i);
        if (pos === -1) dailyState.checked.push(i); else dailyState.checked.splice(pos, 1);
        var on = dailyState.checked.indexOf(i) !== -1;
        el.classList.toggle("done", on);
        el.setAttribute("aria-checked", on ? "true" : "false");
        updateRing();
        saveDaily();
      }
      el.addEventListener("click", toggle);
      el.addEventListener("keydown", function (e) {
        if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggle(); }
      });
    });

    var good = document.getElementById("dailyGood");
    var bad = document.getElementById("dailyBad");
    function onNote() {
      dailyState.good = good.value;
      dailyState.bad = bad.value;
      saveDaily();
    }
    good.addEventListener("input", onNote);
    bad.addEventListener("input", onNote);

    document.getElementById("dailyReset").addEventListener("click", function () {
      dailyState = { date: todayKey(), checked: [], good: "", bad: "" };
      store.set(DAILY_KEY, dailyState);
      document.querySelectorAll(".daily-item").forEach(function (el) {
        el.classList.remove("done");
        el.setAttribute("aria-checked", "false");
      });
      good.value = "";
      bad.value = "";
      updateRing();
    });
  }

  /* ---------- scroll / nav ---------- */
  function bindScroll() {
    var nav = document.getElementById("siteNav");
    var bar = document.getElementById("scrollBar");
    var backTop = document.getElementById("backTop");
    var ticking = false;

    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var pct = h > 0 ? (y / h) * 100 : 0;
      bar.style.width = pct + "%";
      nav.classList.toggle("scrolled", y > 40);
      backTop.classList.toggle("show", y > 700);
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
    }, { passive: true });
    onScroll();

    backTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- toc drawer ---------- */
  function bindToc() {
    var toggle = document.getElementById("tocToggle");
    var drawer = document.getElementById("tocDrawer");
    var backdrop = document.getElementById("tocBackdrop");
    var close = document.getElementById("tocClose");

    function open() {
      drawer.classList.add("open");
      drawer.setAttribute("aria-hidden", "false");
      toggle.setAttribute("aria-expanded", "true");
      backdrop.hidden = false;
      requestAnimationFrame(function () { backdrop.classList.add("show"); });
      document.body.style.overflow = "hidden";
    }
    function shut() {
      drawer.classList.remove("open");
      drawer.setAttribute("aria-hidden", "true");
      toggle.setAttribute("aria-expanded", "false");
      backdrop.classList.remove("show");
      document.body.style.overflow = "";
      setTimeout(function () { backdrop.hidden = true; }, 400);
    }
    toggle.addEventListener("click", open);
    close.addEventListener("click", shut);
    backdrop.addEventListener("click", shut);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") shut(); });
    document.querySelectorAll(".toc-item").forEach(function (a) {
      a.addEventListener("click", shut);
    });
  }

  /* ---------- reveal on scroll ---------- */
  function bindReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var el = en.target;
          var siblings = el.parentElement ? Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains("reveal"); }) : [el];
          var idx = siblings.indexOf(el);
          el.style.transitionDelay = Math.max(0, idx) * 60 + "ms";
          el.classList.add("in");
          io.unobserve(el);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });

    var heroReveals = document.querySelectorAll(".hero .reveal");
    heroReveals.forEach(function (el, i) {
      setTimeout(function () { el.classList.add("in"); }, 260 + i * 120);
    });
  }

  /* ---------- active toc highlight ---------- */
  function bindActiveToc() {
    var links = {};
    document.querySelectorAll(".toc-item").forEach(function (a) {
      links[a.getAttribute("data-target")] = a;
    });
    var sections = [];
    var pre = document.getElementById("preface"); if (pre) sections.push(["preface", pre]);
    var sn = document.getElementById("sans"); if (sn) sections.push(["sans", sn]);
    var stg = document.getElementById("stages"); if (stg) sections.push(["stages", stg]);
    DATA.chapters.forEach(function (ch) { var s = document.getElementById("ch-" + ch.id); if (s) sections.push(["ch-" + ch.id, s]); });
    var daily = document.getElementById("daily"); if (daily) sections.push(["daily", daily]);
    var gd = document.getElementById("guide"); if (gd) sections.push(["guide", gd]);

    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove("active"); });
          var key = en.target.id;
          if (links[key]) links[key].classList.add("active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { io.observe(s[1]); });
  }

  /* ---------- colophon / footer ---------- */
  function renderTail() {
    var c = DATA.colophon;
    var q = document.getElementById("colophonQuote");
    q.innerHTML = esc(c.quote.text) + "<cite>—— " + esc(c.quote.source) + "</cite>";
    document.getElementById("colophonBody").textContent = c.body;
    document.getElementById("colophonSeal").textContent = c.seal;
    document.getElementById("footYear").textContent = "© " + new Date().getFullYear();
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderPreface();
    renderSans();
    renderStages();
    renderChapters();
    renderToc();
    renderGuide();
    bindAssessment();
    renderDaily();
    renderTail();
    loadDaily();
    bindPractices();
    bindDaily();
    bindToc();
    bindScroll();
    bindReveal();
    bindActiveToc();
  });
})();
