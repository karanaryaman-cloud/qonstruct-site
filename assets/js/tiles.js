/* Qonstruct Tiles — colour explorer. Filters are built from the data, so new sizes,
   finishes or collections added to assets/data/tiles.js appear automatically. */
(function () {
  var d = document, DATA = window.PQ_TILES; if (!DATA) return;
  var F = DATA.fields;
  var ALL = DATA.tiles.map(function (r, i) {
    var o = { i: i }; F.forEach(function (f, k) { o[f] = r[k]; });
    o.size = o.size || DATA.size; o.lc = (o.name + " " + o.code).toLowerCase();
    return o;
  });
  var COLL_ORDER = ["Pure", "Gloss", "Continuum", "Gilded", "Depth", "Duo", "Matte", "Carve", "Grain", "Fleck"];
  var FAM_ORDER = ["White", "Grey", "Beige", "Gold", "Brown", "Green", "Blue", "Pink"];
  var FAM_DOT = { White: "#f4f3ef", Grey: "#9a9a9e", Beige: "#d9c7aa", Gold: "#c9a24a", Brown: "#8a5a3c", Green: "#8fae96", Blue: "#7d9cc6", Pink: "#e2b4b4" };
  var SHADE_ORDER = ["Light", "Mid", "Dark"];
  var FIN_ORDER = ["Gloss", "Matte", "Carving", "Matte Carving", "Gloss / Matte"];
  var GROUPS = [
    { key: "collection", label: "Collection", param: "c", order: COLL_ORDER },
    { key: "finish", label: "Finish", param: "f", order: FIN_ORDER },
    { key: "family", label: "Colour", param: "t", order: FAM_ORDER, dots: true },
    { key: "shade", label: "Tone", param: "s", order: SHADE_ORDER },
    { key: "size", label: "Size", param: "z", order: [] }
  ];
  var COLL_INFO = window.PQ_COLLECTIONS || {};
  var IMGS = window.PQ_TILE_IMG || null; // optional inlined swatches (used by the hosted preview)
  function src(code) { return IMGS && IMGS[code] ? IMGS[code] : "assets/img/tiles/" + code + ".webp"; }
  function full(code) { return IMGS && IMGS[code] ? IMGS[code] : "assets/img/tiles/" + code + ".webp"; }

  var state = { q: "", sort: "cat", sel: {} };
  GROUPS.forEach(function (g) { state.sel[g.key] = []; });

  var $ = function (s, c) { return (c || d).querySelector(s); };
  var root = $("#explorer"); if (!root) return;
  var grid = $(".tx-grid", root), countEl = $(".tx-count", root), active = $(".tx-active", root),
      facetsEl = $(".tx-facets", root), search = $("#tx-q"), sortSel = $("#tx-sort"), more = $(".tx-more", root),
      sheetBtn = $(".tx-filter-btn", root), sheet = $(".tx-side", root);

  /* ---------- URL state ---------- */
  function readURL() {
    var p = new URLSearchParams(location.search);
    state.q = p.get("q") || ""; state.sort = p.get("sort") || "cat";
    GROUPS.forEach(function (g) { var v = p.get(g.param); state.sel[g.key] = v ? v.split("|") : []; });
    search.value = state.q; sortSel.value = state.sort;
  }
  function writeURL() {
    var p = new URLSearchParams();
    if (state.q) p.set("q", state.q);
    if (state.sort !== "cat") p.set("sort", state.sort);
    GROUPS.forEach(function (g) { if (state.sel[g.key].length) p.set(g.param, state.sel[g.key].join("|")); });
    var s = p.toString();
    try { history.replaceState(null, "", location.pathname + (s ? "?" + s : "") + "#explore"); } catch (e) {}
  }

  /* ---------- Filtering ---------- */
  function matches(t, skip) {
    if (state.q) { var words = state.q.toLowerCase().split(/\s+/).filter(Boolean); for (var w = 0; w < words.length; w++) if (t.lc.indexOf(words[w]) < 0) return false; }
    for (var k = 0; k < GROUPS.length; k++) { var g = GROUPS[k]; if (g.key === skip) continue; var s = state.sel[g.key]; if (s.length && s.indexOf(t[g.key]) < 0) return false; }
    return true;
  }
  function results() {
    var r = ALL.filter(function (t) { return matches(t); });
    if (state.sort === "name") r.sort(function (a, b) { return a.name.localeCompare(b.name); });
    else if (state.sort === "light") r.sort(function (a, b) { return lum(b.avg) - lum(a.avg); });
    else if (state.sort === "dark") r.sort(function (a, b) { return lum(a.avg) - lum(b.avg); });
    return r;
  }
  function lum(hex) { var n = parseInt(hex.slice(1), 16); return 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255); }

  /* ---------- Facets ---------- */
  function values(g) {
    var seen = {}; ALL.forEach(function (t) { seen[t[g.key]] = 1; });
    var v = Object.keys(seen);
    return v.sort(function (a, b) { var ia = g.order.indexOf(a), ib = g.order.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b); });
  }
  var facetsBuilt = false;
  function renderFacets() {
    if (!facetsBuilt) {
      facetsEl.innerHTML = GROUPS.map(function (g) {
        var vals = values(g), single = vals.length === 1;
        return '<fieldset class="tx-group' + (g.dots ? " dots" : "") + '"><legend>' + g.label + (single ? ' <span class="fine">· all tiles</span>' : "") + '</legend><div class="tx-opts">' +
          vals.map(function (v) {
            return '<label class="tx-opt"><input type="checkbox" data-g="' + g.key + '" value="' + v + '"' + (single ? " disabled" : "") + '>' +
              (g.dots ? '<i style="background:' + FAM_DOT[v] + '"></i>' : "") + '<span>' + v + '</span><em></em></label>';
          }).join("") + '</div></fieldset>';
      }).join("");
      facetsBuilt = true;
    }
    GROUPS.forEach(function (g) {
      var counts = {}; ALL.forEach(function (t) { if (matches(t, g.key)) counts[t[g.key]] = (counts[t[g.key]] || 0) + 1; });
      facetsEl.querySelectorAll('input[data-g="' + g.key + '"]').forEach(function (cb) {
        var on = state.sel[g.key].indexOf(cb.value) > -1, n = counts[cb.value] || 0, lab = cb.parentNode;
        cb.checked = on; lab.classList.toggle("on", on); lab.classList.toggle("zero", !n && !on);
        lab.querySelector("em").textContent = n;
      });
    });
  }
  facetsEl.addEventListener("change", function (e) {
    var cb = e.target; if (!cb.dataset.g) return;
    var arr = state.sel[cb.dataset.g], i = arr.indexOf(cb.value);
    if (cb.checked && i < 0) arr.push(cb.value); if (!cb.checked && i > -1) arr.splice(i, 1);
    update();
  });

  function renderActive(n) {
    var chips = [];
    if (state.q) chips.push('<button data-clear="q">“' + esc(state.q) + '” ✕</button>');
    GROUPS.forEach(function (g) { state.sel[g.key].forEach(function (v) { chips.push('<button data-clear="' + g.key + '" data-v="' + v + '">' + v + ' ✕</button>'); }); });
    if (chips.length) chips.push('<button class="tx-reset" data-clear="all">Clear all</button>');
    active.innerHTML = chips.join("");
    countEl.textContent = n === ALL.length ? ALL.length + " colours" : n + " of " + ALL.length + " colours";
    var nf = chips.length ? chips.length - 1 : 0;
    sheetBtn.querySelector("b").textContent = nf ? nf : "";
  }
  active.addEventListener("click", function (e) {
    var b = e.target.closest("[data-clear]"); if (!b) return;
    var k = b.dataset.clear;
    if (k === "all") { state.q = ""; search.value = ""; GROUPS.forEach(function (g) { state.sel[g.key] = []; }); }
    else if (k === "q") { state.q = ""; search.value = ""; }
    else state.sel[k] = state.sel[k].filter(function (v) { return v !== b.dataset.v; });
    update();
  });

  /* ---------- Grid ---------- */
  var list = [], shown = 0, PAGE = 60;
  function card(t) {
    var inB = window.pqBasket.has(t.code);
    return '<li class="tcard" data-i="' + t.i + '"><button class="tc-open" aria-label="' + t.name + ', ' + t.code + '">' +
      '<span class="tc-img" style="background:' + t.avg + '"><img src="' + src(t.code) + '" alt="" width="240" height="480" loading="lazy" decoding="async"></span></button>' +
      '<div class="tc-meta"><b>' + t.name + '</b><span class="mono">' + t.code + '</span></div>' +
      '<button class="tc-add' + (inB ? " on" : "") + '" data-add="' + t.i + '" aria-pressed="' + inB + '" aria-label="' + (inB ? "Remove from" : "Add to") + ' samples">' + (inB ? "✓" : "+") + '</button></li>';
  }
  function renderGrid(reset) {
    if (reset) { shown = 0; grid.innerHTML = ""; }
    var next = list.slice(shown, shown + PAGE);
    grid.insertAdjacentHTML("beforeend", next.map(card).join(""));
    shown += next.length;
    more.hidden = shown >= list.length;
    if (!list.length) grid.innerHTML = '<li class="tx-empty"><h3 class="h4">No tiles match.</h3><p class="muted">Try removing a filter, or <a class="link" href="#" data-reset>clear everything</a>.</p></li>';
  }
  grid.addEventListener("click", function (e) {
    var r = e.target.closest("[data-reset]"); if (r) { e.preventDefault(); active.querySelector('[data-clear="all"]') && active.querySelector('[data-clear="all"]').click(); return; }
    var a = e.target.closest("[data-add]");
    if (a) { toggle(ALL[+a.dataset.add], a); return; }
    var o = e.target.closest(".tcard"); if (o) openModal(+o.dataset.i);
  });
  function toggle(t, btn) {
    var added = window.pqBasket.toggle({ code: t.code, name: t.name, collection: t.collection, finish: t.finish, avg: t.avg });
    syncButtons(); toast(added ? t.name + " added to samples" : t.name + " removed");
  }
  function syncButtons() {
    grid.querySelectorAll("[data-add]").forEach(function (b) {
      var t = ALL[+b.dataset.add], on = window.pqBasket.has(t.code);
      b.classList.toggle("on", on); b.textContent = on ? "✓" : "+"; b.setAttribute("aria-pressed", on);
      b.setAttribute("aria-label", (on ? "Remove from" : "Add to") + " samples");
    });
    if (cur != null) syncModal();
  }
  d.addEventListener("basket:change", syncButtons);
  more.querySelector("button").addEventListener("click", function () { renderGrid(); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { if (es[0].isIntersecting && !more.hidden) renderGrid(); }, { rootMargin: "600px" }).observe(more);
  }

  /* ---------- Update ---------- */
  var tmr;
  search.addEventListener("input", function () { clearTimeout(tmr); tmr = setTimeout(function () { state.q = search.value.trim(); update(); }, 120); });
  sortSel.addEventListener("change", function () { state.sort = sortSel.value; update(); });
  function update(noURL) { list = results(); renderFacets(); renderActive(list.length); renderGrid(true); if (!noURL) writeURL(); }

  /* Collection shortcuts elsewhere on the page */
  d.querySelectorAll("[data-collection]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      GROUPS.forEach(function (g) { state.sel[g.key] = []; }); state.q = ""; search.value = "";
      state.sel.collection = [a.dataset.collection]; update();
      root.scrollIntoView({ behavior: "smooth" });
    });
  });

  /* ---------- Mobile filter sheet ---------- */
  sheetBtn.addEventListener("click", function () { sheet.classList.add("open"); d.body.style.overflow = "hidden"; });
  root.querySelectorAll("[data-sheet-close]").forEach(function (b) { b.addEventListener("click", function () { sheet.classList.remove("open"); d.body.style.overflow = ""; }); });

  /* ---------- Detail modal ---------- */
  var dlg = $("#tile-dialog"), cur = null;
  function openModal(i) {
    cur = list.findIndex(function (t) { return t.i === i; }); if (cur < 0) return;
    fillModal(); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  }
  function fillModal() {
    var t = list[cur], ci = COLL_INFO[t.collection] || {};
    $(".td-img img", dlg).src = full(t.code);
    $(".td-img", dlg).style.background = t.avg;
    $(".td-name", dlg).textContent = t.name;
    $(".td-code", dlg).textContent = t.code;
    $(".td-specs", dlg).innerHTML = [["Collection", t.collection], ["Finish", t.finish], ["Size", t.size], ["Thickness", DATA.thickness], ["Colour", t.family + " · " + t.shade]]
      .map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + r[1] + "</dd>"; }).join("");
    $(".td-coll", dlg).textContent = ci.blurb || "";
    var room = $(".td-room", dlg);
    if (ci.room) { room.hidden = false; room.querySelector("img").src = ci.room; room.querySelector("figcaption").textContent = "The " + t.collection + " collection, in a room"; } else room.hidden = true;
    $(".td-quote", dlg).href = "contact.html?tile=" + encodeURIComponent(t.code + " · " + t.name + " (" + t.collection + ", 600 × 1200 mm)") + "#quote";
    $(".td-pos", dlg).textContent = (cur + 1) + " / " + list.length;
    syncModal();
  }
  function syncModal() {
    var t = list[cur], on = window.pqBasket.has(t.code), b = $(".td-add", dlg);
    b.textContent = on ? "✓ In your samples" : "+ Add to samples"; b.classList.toggle("on", on);
  }
  dlg.addEventListener("click", function (e) {
    if (e.target === dlg || e.target.closest("[data-dclose]")) close();
    if (e.target.closest(".td-add")) toggle(list[cur]);
    if (e.target.closest(".td-prev")) step(-1);
    if (e.target.closest(".td-next")) step(1);
    if (e.target.closest(".td-basket")) { close(); window.pqOpenBasket(); }
  });
  dlg.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });
  dlg.addEventListener("close", function () { cur = null; });
  function step(n) { cur = (cur + n + list.length) % list.length; fillModal(); }
  function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); cur = null; }

  /* ---------- Toast ---------- */
  var toastEl = $(".tx-toast"), tt;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { toastEl.classList.remove("on"); }, 1800); }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  readURL(); update(true);
})();
