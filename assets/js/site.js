/* Qonstruct Infra — shared behaviour. Plain JS, no dependencies. */
window.PQ_CONFIG = {
  whatsapp: "919985353915",          // international format, digits only
  email: "info@qonstructinfra.com",
  // Enquiries (with any attached BOQ / drawings) are emailed to info@qonstructinfra.com through FormSubmit (formsubmit.co).
  // The very first enquiry triggers a one-time "Activate form" email to info@qonstructinfra.com: click it once.
  // Set to "" to fall back to opening the visitor's email app instead (attachments are not possible then).
  formEndpoint: "https://formsubmit.co/info@qonstructinfra.com",
  maxUploadMB: 10
};

(function () {
  var d = document, root = d.documentElement, C = window.PQ_CONFIG;
  root.classList.add("js");

  /* Start every page at the top unless a section is linked */
  try { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; } catch (e) {}
  function toTop() { if (!location.hash) { window.scrollTo(0, 0); try { d.documentElement.scrollIntoView({ block: "start" }); } catch (e) {} } }
  toTop(); window.addEventListener("load", toTop);

  /* ---------- Mobile nav ---------- */
  var burger = d.querySelector(".nav-burger");
  if (burger) burger.addEventListener("click", function () {
    var open = d.body.classList.toggle("nav-open");
    burger.setAttribute("aria-expanded", open);
  });
  d.querySelectorAll(".dd>button").forEach(function (b) {
    b.addEventListener("click", function () {
      var dd = b.parentNode, open = dd.classList.toggle("open");
      b.setAttribute("aria-expanded", open);
    });
  });
  d.addEventListener("click", function (e) {
    d.querySelectorAll(".dd.open").forEach(function (dd) { if (!dd.contains(e.target)) { dd.classList.remove("open"); dd.firstElementChild.setAttribute("aria-expanded", false); } });
  });
  d.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { d.body.classList.remove("nav-open"); d.querySelectorAll(".dd.open").forEach(function (dd) { dd.classList.remove("open"); }); }
  });

  /* ---------- Home hero switcher ---------- */
  var hx = d.querySelector(".hx");
  if (hx) {
    var tabs = [].slice.call(hx.querySelectorAll(".hx-tab")), bgs = hx.querySelectorAll(".hx-bg"), cur = 0, timer;
    var DUR = 6500, still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    hx.style.setProperty("--hx-dur", DUR + "ms");
    function show(i, user) {
      cur = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, k) {
        var on = k === cur; t.classList.toggle("on", false); t.setAttribute("aria-selected", on);
        d.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
      bgs.forEach(function (b, k) { b.classList.toggle("on", k === cur); });
      void hx.offsetWidth; tabs[cur].classList.add("on");
      if (user) { hx.classList.add("static"); clearTimeout(timer); } else schedule();
    }
    function schedule() { clearTimeout(timer); if (!still && !hx.classList.contains("static")) timer = setTimeout(function () { if (!hx.classList.contains("paused")) show(cur + 1); else schedule(); }, DUR); }
    tabs.forEach(function (t, k) {
      t.addEventListener("click", function () { show(k, true); });
      t.addEventListener("mouseenter", function () { if (matchMedia("(hover:hover)").matches) show(k, true); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") { var n = cur + (e.key === "ArrowRight" ? 1 : -1); show(n, true); tabs[cur].focus(); }
      });
    });
    hx.addEventListener("focusin", function () { hx.classList.add("paused"); });
    hx.addEventListener("focusout", function () { hx.classList.remove("paused"); });
    if (still) hx.classList.add("static");
    show(0);
  }

  /* ---------- Reveal on scroll ---------- */
  var rv = d.querySelectorAll(".rv");
  if ("IntersectionObserver" in window && rv.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add("in"); });

  /* ---------- WhatsApp helper ---------- */
  window.pqWhatsApp = function (text) {
    return "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(text);
  };
  d.querySelectorAll("[data-wa]").forEach(function (a) {
    a.href = window.pqWhatsApp(a.getAttribute("data-wa") || "Hello Qonstruct Infra, I'd like a quote.");
    a.target = "_blank"; a.rel = "noopener";
  });

  /* ---------- Sample basket (shared) ---------- */
  var KEY = "pq-samples";
  var store = {
    get: function () { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return store._mem || []; } },
    set: function (v) { store._mem = v; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  };
  window.pqBasket = {
    list: store.get,
    has: function (code) { return store.get().some(function (x) { return x.code === code; }); },
    toggle: function (item) {
      var l = store.get(), i = l.findIndex(function (x) { return x.code === item.code; });
      if (i > -1) l.splice(i, 1); else l.push(item);
      store.set(l); render(); d.dispatchEvent(new CustomEvent("basket:change"));
      return i === -1;
    },
    remove: function (code) { store.set(store.get().filter(function (x) { return x.code !== code; })); render(); d.dispatchEvent(new CustomEvent("basket:change")); },
    clear: function () { store.set([]); render(); d.dispatchEvent(new CustomEvent("basket:change")); },
    message: function () {
      var l = store.get();
      return "Hello Qonstruct Infra, I'd like samples and a quote for these tiles (600 × 1200 mm):\n" +
        l.map(function (x, i) { return (i + 1) + ". " + x.code + " · " + x.name + " (" + x.collection + ")"; }).join("\n");
    }
  };

  var pill, drawer;
  function el(h) { var t = d.createElement("template"); t.innerHTML = h.trim(); return t.content.firstChild; }
  function build() {
    if (pill) return;
    pill = el('<button class="basket-pill" type="button" aria-haspopup="dialog"><span class="bp-dots"></span><span class="bp-label">Samples</span><b class="bp-count">0</b></button>');
    drawer = el('<div class="drawer" role="dialog" aria-modal="true" aria-label="Your sample list" hidden>' +
      '<div class="drawer-scrim" data-close></div><div class="drawer-panel">' +
      '<div class="drawer-head"><div><h2 class="h3">Your samples</h2><p class="small muted">Shortlist tiles by Qonstruct code. We\'ll send samples and a clear quote.</p></div><button class="icon-btn" data-close aria-label="Close">✕</button></div>' +
      '<ul class="drawer-list"></ul>' +
      '<div class="drawer-foot"><a class="btn btn-primary" data-act="quote" href="contact.html">Request a quote for these tiles</a><button class="btn btn-ghost btn-sm" data-act="clear" type="button">Clear list</button></div>' +
      '</div></div>');
    d.body.appendChild(pill); d.body.appendChild(drawer);
    pill.addEventListener("click", openDrawer);
    drawer.addEventListener("click", function (e) {
      if (e.target.closest("[data-close]")) closeDrawer();
      var rm = e.target.closest("[data-rm]"); if (rm) window.pqBasket.remove(rm.getAttribute("data-rm"));
      if (e.target.closest('[data-act="clear"]')) window.pqBasket.clear();
    });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && !drawer.hidden) closeDrawer(); });
  }
  var lastFocus;
  function openDrawer() { lastFocus = d.activeElement; drawer.hidden = false; d.body.style.overflow = "hidden"; requestAnimationFrame(function () { drawer.classList.add("on"); drawer.querySelector(".icon-btn").focus(); }); }
  function closeDrawer() { drawer.classList.remove("on"); d.body.style.overflow = ""; setTimeout(function () { drawer.hidden = true; }, 250); if (lastFocus) lastFocus.focus(); }
  window.pqOpenBasket = function () { build(); render(); openDrawer(); };

  function render() {
    var l = store.get();
    if (!l.length && !pill) return;
    build();
    d.body.classList.toggle("has-basket", l.length > 0);
    pill.hidden = !l.length;
    pill.querySelector(".bp-count").textContent = l.length;
    pill.querySelector(".bp-dots").innerHTML = l.slice(-3).map(function (x) { return '<i style="background:' + x.avg + '"></i>'; }).join("");
    var ul = drawer.querySelector(".drawer-list");
    ul.innerHTML = l.length ? l.map(function (x) {
      return '<li><img src="' + ((window.PQ_TILE_IMG && window.PQ_TILE_IMG[x.code]) || ("assets/img/tiles/" + x.code + ".webp")) + '" alt="" width="40" height="80" loading="lazy" style="background:' + x.avg + '" onerror="this.removeAttribute(\'src\')"><div><b>' + x.name + '</b><span class="mono">' + x.code + '</span><span class="small muted">' + x.collection + ' · ' + x.finish + '</span></div><button class="icon-btn" data-rm="' + x.code + '" aria-label="Remove ' + x.name + '">✕</button></li>';
    }).join("") : '<li class="empty">No tiles yet. Tap + on any tile to add it.</li>';
    drawer.querySelector('[data-act="quote"]').href = "contact.html?samples=" + l.map(function (x) { return x.code; }).join(",") + "#quote";
    drawer.querySelector(".drawer-foot").style.display = l.length ? "" : "none";
  }
  render();

  /* ---------- Quote form ---------- */
  var form = d.getElementById("quote-form");
  if (form) {
    var params = new URLSearchParams(location.search);
    var line = params.get("line"), samples = params.get("samples"), tile = params.get("tile");
    if (tile && form.message) { if (form.line) form.line.value = "Tiles"; form.message.value = "Samples and a quote for:\n" + tile + "\n\nApprox. area (sq ft): "; }
    if (line && form.line) form.line.value = line;
    if (samples && form.message) {
      if (form.line) form.line.value = "Tiles";
      var items = store.get().filter(function (x) { return samples.split(",").indexOf(x.code) > -1; });
      form.message.value = "Samples and a quote for:\n" + (items.length ? items.map(function (x) { return x.code + " · " + x.name + " (" + x.collection + ")"; }).join("\n") : samples.split(",").join("\n")) + "\n\nApprox. area (sq ft): \nSite city: ";
    }
    /* Country -> state / province -> city */
    var cSel = form.querySelector("#f-country"), sSel = form.querySelector("#f-state"), phone = form.querySelector("#f-phone");
    if (cSel && window.PQ_REGIONS) {
      var R = {};
      cSel.insertAdjacentHTML("beforeend", window.PQ_REGIONS.map(function (r, i) {
        R[r[1]] = r; return (i === 1 ? '<option disabled>──────────</option>' : "") + '<option>' + r[1] + "</option>";
      }).join(""));
      function fillStates() {
        var r = R[cSel.value], st = r ? r[3] : [];
        if (!r) { sSel.innerHTML = '<option value="">Choose a country first</option>'; sSel.disabled = true; return; }
        if (!st.length) { sSel.innerHTML = '<option value="Not applicable">Not applicable</option>'; sSel.disabled = false; sSel.value = "Not applicable"; }
        else { sSel.innerHTML = '<option value="">Choose…</option>' + st.map(function (x) { return "<option>" + x + "</option>"; }).join(""); sSel.disabled = false; }
        if (phone && r[2]) phone.placeholder = r[2] + " …";
      }
      cSel.addEventListener("change", fillStates);
      cSel.value = "India"; fillStates();
    }
    var files = form.querySelector("#f-files"), list = form.querySelector(".drop-list"), drop = form.querySelector(".drop");
    function totalMB() { var t = 0; if (files) for (var i = 0; i < files.files.length; i++) t += files.files[i].size; return t / 1048576; }
    function showFiles() {
      if (!files) return;
      var n = files.files.length, mb = totalMB();
      list.innerHTML = n ? [].map.call(files.files, function (f) { return "<span>" + f.name.replace(/[<>&]/g, "") + "</span>"; }).join("") +
        '<em class="' + (mb > C.maxUploadMB ? "over" : "") + '">' + mb.toFixed(1) + " MB of " + C.maxUploadMB + " MB</em>" : "";
      drop.classList.toggle("has", n > 0);
    }
    if (files) {
      files.addEventListener("change", showFiles);
      ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function () { drop.classList.add("over"); }); });
      ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function () { drop.classList.remove("over"); }); });
    }
    if (params.get("sent") === "1") {
      var ok = form.querySelector(".form-status"); ok.className = "form-status ok";
      ok.textContent = "Thank you. Your enquiry has been sent and we'll reply within one working day.";
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var st = form.querySelector(".form-status");
      if (form._honey && form._honey.value) return;
      form.classList.add("tried");
      if (!form.checkValidity()) { st.className = "form-status err"; st.textContent = "Please fill in every field."; form.reportValidity(); return; }
      if (totalMB() > C.maxUploadMB) { st.className = "form-status err"; st.textContent = "Attachments add up to more than " + C.maxUploadMB + " MB. Please remove some, or zip them."; return; }
      var data = {}; new FormData(form).forEach(function (v, k) { if (k.charAt(0) !== "_" && k !== "attachment") data[k] = v; });
      var subject = "Website enquiry: " + (data.line || "General") + " — " + (data.name || "") + (data.company ? ", " + data.company : "");
      if (!C.formEndpoint) {
        var body = Object.keys(data).map(function (k) { return k.charAt(0).toUpperCase() + k.slice(1) + ": " + data[k]; }).join("\n");
        location.href = "mailto:" + C.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        st.className = "form-status ok"; st.textContent = "Your email app should open with the enquiry ready to send. Please attach your files there.";
        return;
      }
      function hidden(n, v) { var i = form.querySelector('input[name="' + n + '"][type=hidden]'); if (!i) { i = d.createElement("input"); i.type = "hidden"; i.name = n; form.appendChild(i); } i.value = v; }
      hidden("_subject", subject); hidden("_template", "table"); hidden("_captcha", "false"); hidden("_replyto", data.email || "");
      hidden("_next", location.origin + location.pathname + "?sent=1#quote");
      form.action = C.formEndpoint; form.method = "post"; form.enctype = "multipart/form-data";
      st.className = "form-status"; st.textContent = "Sending…";
      form.querySelector('button[type="submit"]').disabled = true;
      HTMLFormElement.prototype.submit.call(form);
    });
  }
})();
