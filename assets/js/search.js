/* Qonstruct Infra — ⌘K search across pages, product lines and all tile codes.
   Plain JS, no dependencies. Tile data (assets/data/tiles.js) loads only when search first opens. */
(function () {
  "use strict";
  var d = document;

  var PAGES = [
    { g: "Build", t: "PEB & Structural Steel", s: "Warehouses, factories, multi-storey steel", u: "peb.html", k: "pre-engineered buildings peb steel structure warehouse factory shed hangar multi-storey joint venture jv fabrication erection" },
    { g: "Build", t: "Interiors & Hardscape", s: "Stone, cladding, ceilings, paint, metalwork", u: "interiors.html", k: "interiors hardscape stone flooring cladding facade ceiling paint metalwork marble granite dholpur paving landscape fit-out" },
    { g: "Supply", t: "Qonstruct Tiles", s: "972 colours · 600 × 1200 mm", u: "tiles.html", k: "tiles tile porcelain vitrified marble look stone look wood look samples morbi catalogue collections" },
    { g: "Supply", t: "Tile colour explorer", s: "Filter by collection, finish, colour and tone", u: "tiles.html#explore", k: "tile explorer filter colour finish gloss matte carve shortlist samples basket" },
    { g: "Supply", t: "Qonstruct Aluminium Windows & Doors", s: "Reynaers or Qonstruct series", u: "windows.html", k: "aluminium aluminum windows doors sliding lift and slide casement folding slim frame reynaers glazing facade" },
    { g: "Supply", t: "Qonstruct Hollow Metal Doors", s: "Fire, cleanroom, industrial", u: "metal-doors.html", k: "metal doors steel hollow metal fire door fire rated cleanroom hospital pharma industrial rolling shutter high speed door dock" },
    { g: "Supply", t: "Qonstruct Wooden Doors", s: "Flush, sliding, pivot, custom", u: "wooden-doors.html", k: "wooden doors wood flush door sliding pivot barn veneer laminate frame custom hotel apartment" },
    { g: "Supply", t: "Qonstruct Cable Trays", s: "Ladder, perforated, raceway, mesh", u: "cable-trays.html", k: "cable tray trays ladder perforated raceway wire mesh trunking gi galvanised electrical routing support channel" },
    { g: "Make", t: "Precision Engineering", s: "Forming, CNC, heat treatment", u: "precision.html", k: "precision engineering cnc machining forming press deep draw heat treatment induction grinding parts drawing iso as9100 metal parts" },
    { g: "Make", t: "Furniture", s: "Made to order in stone, brass, wood, metal", u: "furniture.html", k: "furniture table dining coffee table inlay pietra dura brass stone wash basin vanity counter bar made to order custom" },
    { g: "Company", t: "How we work", s: "From first drawing to final delivery", u: "index.html#how", k: "process how we work steps quote delivery project manager" },
    { g: "Company", t: "Projects", s: "Work delivered by our team", u: "index.html#projects", k: "projects clients portfolio references case" },
    { g: "Company", t: "Get a quote", s: "Send drawings, a BOQ or photos", u: "contact.html#quote", k: "quote quotation enquiry inquiry boq drawing rfq price contact form" },
    { g: "Company", t: "Contact", s: "Phone, WhatsApp and email", u: "contact.html", k: "contact phone whatsapp email address office call" }
  ];

  var TILES = null, loading = false;
  function loadTiles(cb) {
    if (TILES) return cb();
    if (window.PQ_TILES) { prep(); return cb(); }
    if (loading) return; loading = true;
    var s = d.createElement("script"); s.src = "assets/data/tiles.js"; s.async = true;
    s.onload = function () { prep(); cb(); }; s.onerror = function () { loading = false; };
    d.head.appendChild(s);
  }
  function prep() {
    var D = window.PQ_TILES; if (!D) return;
    TILES = D.tiles.map(function (r) {
      return { code: r[0], name: r[1], col: r[2], fin: r[3], fam: r[4], shade: r[5], avg: r[6], lc: (r.slice(0, 6).join(" ")).toLowerCase() };
    });
  }

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  var KEY = isMac ? "⌘K" : "Ctrl K";

  // Nav trigger (inserted so every page gets it without touching the markup)
  var nav = d.querySelector(".nav .wrap");
  if (!nav) return;
  var trig = d.createElement("button");
  trig.type = "button"; trig.className = "nav-search"; trig.setAttribute("aria-label", "Search (" + KEY + ")");
  trig.innerHTML = ICON + "<span>Search</span><kbd>" + KEY + "</kbd>";
  var cta = nav.querySelector(".nav-cta");
  nav.insertBefore(trig, cta || nav.querySelector(".nav-burger"));

  // Dialog
  var qk = d.createElement("div");
  qk.className = "qk"; qk.setAttribute("role", "dialog"); qk.setAttribute("aria-modal", "true"); qk.setAttribute("aria-label", "Search");
  qk.innerHTML = '<div class="qk-box"><label class="qk-in">' + ICON +
    '<input type="search" placeholder="Search products, pages or a tile code" autocomplete="off" spellcheck="false" aria-controls="qk-list"><kbd>esc</kbd></label>' +
    '<ul class="qk-list" id="qk-list" role="listbox"></ul>' +
    '<div class="qk-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span><span><kbd>esc</kbd> close</span></div></div>';
  d.body.appendChild(qk);
  var input = qk.querySelector("input"), list = qk.querySelector(".qk-list"), items = [], cur = 0, lastFocus = null;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function hit(hay, words) { for (var i = 0; i < words.length; i++) if (hay.indexOf(words[i]) < 0) return false; return true; }

  function render() {
    var q = input.value.trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean), html = "", n = 0;
    items = [];
    var pages = PAGES.filter(function (p) { return !words.length || hit((p.t + " " + p.s + " " + p.k + " " + p.g).toLowerCase(), words); });
    var groups = {};
    pages.forEach(function (p) { (groups[p.g] = groups[p.g] || []).push(p); });
    ["Build", "Supply", "Make", "Company"].forEach(function (g) {
      if (!groups[g]) return;
      html += '<li class="qk-grp" role="presentation">' + g + "</li>";
      groups[g].forEach(function (p) {
        items.push(p.u);
        html += '<li class="qk-item" role="option" data-i="' + n++ + '"><a href="' + p.u + '"><span class="qk-ic"><i></i></span><span class="qk-t"><b>' + esc(p.t) + "</b><span>" + esc(p.s) + '</span></span><span class="qk-go">↵</span></a></li>';
      });
    });
    if (words.length && TILES) {
      var tiles = TILES.filter(function (t) { return hit(t.lc, words); });
      if (tiles.length) {
        html += '<li class="qk-grp" role="presentation">Tiles · ' + tiles.length + (tiles.length === 1 ? " match" : " matches") + "</li>";
        tiles.slice(0, 8).forEach(function (t) {
          var u = "tiles.html?q=" + encodeURIComponent(t.code) + "#explore";
          items.push(u);
          html += '<li class="qk-item" role="option" data-i="' + n++ + '"><a href="' + u + '"><span class="qk-sw" style="background:' + esc(t.avg) + '"></span><span class="qk-t"><b>' + esc(t.name) + " <code>" + esc(t.code) + "</code></b><span>" + esc(t.col) + " · " + esc(t.fin) + " · " + esc(t.fam) + '</span></span><span class="qk-go">↵</span></a></li>';
        });
        if (tiles.length > 8) {
          var all = "tiles.html?q=" + encodeURIComponent(q) + "#explore";
          items.push(all);
          html += '<li class="qk-item" role="option" data-i="' + n++ + '"><a href="' + all + '"><span class="qk-ic"><i></i></span><span class="qk-t"><b>See all ' + tiles.length + ' tiles for “' + esc(q) + '”</b><span>Open in the colour explorer</span></span><span class="qk-go">↵</span></a></li>';
        }
      }
    }
    if (!n) html = '<li class="qk-empty">Nothing for “' + esc(q) + '”. Try a product, like “fire door”, or a tile code, like PQT-GS-152.</li>';
    list.innerHTML = html;
    cur = 0; mark();
  }
  function mark() {
    var els = list.querySelectorAll(".qk-item");
    for (var i = 0; i < els.length; i++) {
      var on = i === cur; els[i].classList.toggle("on", on); els[i].setAttribute("aria-selected", on ? "true" : "false");
      if (on) els[i].scrollIntoView({ block: "nearest" });
    }
  }
  function open() {
    if (qk.classList.contains("open")) return;
    lastFocus = d.activeElement;
    qk.classList.add("open"); d.documentElement.style.overflow = "hidden";
    input.value = ""; render(); setTimeout(function () { input.focus(); }, 10);
    loadTiles(function () { if (qk.classList.contains("open")) render(); });
  }
  function close() {
    qk.classList.remove("open"); d.documentElement.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function go(i) {
    var u = items[i]; if (!u) return;
    close();
    location.href = u;
  }

  trig.addEventListener("click", open);
  qk.addEventListener("click", function (e) { if (e.target === qk) close(); });
  list.addEventListener("click", function (e) {
    var li = e.target.closest(".qk-item"); if (!li) return;
    e.preventDefault(); go(+li.getAttribute("data-i"));
  });
  list.addEventListener("mousemove", function (e) {
    var li = e.target.closest(".qk-item"); if (!li) return;
    var i = +li.getAttribute("data-i"); if (i !== cur) { cur = i; mark(); }
  });
  var tmr;
  input.addEventListener("input", function () { clearTimeout(tmr); tmr = setTimeout(render, 60); });
  input.addEventListener("keydown", function (e) {
    var n = list.querySelectorAll(".qk-item").length;
    if (e.key === "ArrowDown") { e.preventDefault(); if (n) { cur = (cur + 1) % n; mark(); } }
    else if (e.key === "ArrowUp") { e.preventDefault(); if (n) { cur = (cur - 1 + n) % n; mark(); } }
    else if (e.key === "Enter") { e.preventDefault(); go(cur); }
  });
  d.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) { e.preventDefault(); qk.classList.contains("open") ? close() : open(); return; }
    if (e.key === "Escape" && qk.classList.contains("open")) { e.preventDefault(); close(); return; }
    if (e.key === "/" && !qk.classList.contains("open")) {
      var t = e.target, tag = t && t.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable)) return;
      e.preventDefault(); open();
    }
  });
})();
