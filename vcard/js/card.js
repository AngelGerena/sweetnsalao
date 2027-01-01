/* Sweet & Salao vCard engine: content, language, pop-ups, ordering, catering, contact.
   (c) Finesse Media LLC. All rights reserved. */
(function () {
  "use strict";
  var SS = window.SS = {};
  var KEY = "ss-card-content", $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  SS.$ = $; SS.$$ = $$;
  SS.copy = function (o) { return JSON.parse(JSON.stringify(o)); };
  SS.get = function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  SS.set = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  SS.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var esc = SS.esc;
  SS.ic = function (n, c) { return '<svg class="ic ' + (c || "") + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  var ic = SS.ic;

  /* ---------- content ---------- */
  SS.loadContent = function () {
    var saved = SS.get(KEY, null), c = SS.copy(window.SS_DEFAULTS);
    if (saved && typeof saved === "object") Object.keys(c).forEach(function (k) { if (saved[k] != null) c[k] = Array.isArray(c[k]) ? saved[k] : Object.assign(c[k], saved[k]); });
    return c;
  };
  SS.saveContent = function (c) { var ok = SS.set(KEY, c); if (ok) { SS.C = SS.loadContent(); SS.render(); } return ok; };
  SS.C = SS.loadContent();

  /* ---------- language ---------- */
  var q = new URLSearchParams(location.search);
  SS.lang = q.get("lang") || SS.get("ss-lang", null) || (/^en/i.test(navigator.language || "") ? "en" : "es");
  if (SS.lang !== "en") SS.lang = "es";
  SS.t = function (es, en) { return SS.lang === "es" ? es : en; };
  var t = SS.t;
  SS.tx = function (k) { return esc(SS.C.text[k][SS.lang] || SS.C.text[k].es); };
  SS.setLang = function (l) { SS.lang = l; SS.set("ss-lang", l); document.documentElement.lang = l; SS.render(); };

  /* ---------- time: always Deltona time, always AM/PM ---------- */
  var DAYS = { es: ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"], en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] };
  var MON = { es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"], en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] };
  SS.DAYS = DAYS;
  SS.day = function (i) { var d = DAYS[SS.lang][i]; return d.charAt(0).toUpperCase() + d.slice(1); };
  SS.ampm = function (hm) { var p = hm.split(":"), h = +p[0]; return ((h % 12) || 12) + ":" + p[1] + " " + (h < 12 ? "AM" : "PM"); };
  var ampm = SS.ampm;
  SS.now = function () {
    var p = {}; new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
    return new Date(p.year, p.month - 1, p.day, p.hour, p.minute);
  };
  function mins(hm) { var p = hm.split(":"); return +p[0] * 60 + +p[1]; }
  SS.status = function () {
    var n = SS.now(), H = SS.C.hours, h = H[n.getDay()], m = n.getHours() * 60 + n.getMinutes();
    if (SS.C.away.on) return { open: false, txt: t("Cerrado hoy", "Closed today"), sub: SS.C.away[SS.lang] };
    if (h && m >= mins(h.o) && m < mins(h.c)) return { open: true, txt: t("Abierto ahora", "Open now"), sub: t("Hasta las ", "Until ") + ampm(h.c) };
    for (var i = 0; i < 8; i++) {
      var d = (n.getDay() + i) % 7, x = H[d];
      if (x && (i > 0 || m < mins(x.o))) return { open: false, txt: t("Cerrado ahora", "Closed now"), sub: i === 0 ? t("Abre hoy a las ", "Opens today at ") + ampm(x.o) : t("Abre el ", "Opens ") + DAYS[SS.lang][d] + t(" a las ", " at ") + ampm(x.o) };
    }
    return { open: false, txt: t("Cerrado", "Closed"), sub: t("Síguenos para saber cuándo abrimos", "Follow us for opening days") };
  };
  function dateText(d) { return SS.lang === "es" ? DAYS.es[d.getDay()] + ", " + d.getDate() + " de " + MON.es[d.getMonth()] + " de " + d.getFullYear() : DAYS.en[d.getDay()] + ", " + MON.en[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear(); }

  /* ---------- stats and requests (kept on this device in the preview) ---------- */
  SS.track = function (k, detail) {
    if (document.body.classList.contains("office-open")) return;
    var s = SS.get("ss-stats", []); s.push([Date.now(), k, detail || ""]); SS.set("ss-stats", s.slice(-3000));
  };
  SS.addRequest = function (r) { var l = SS.get("ss-requests", []); r.id = "r" + Date.now(); r.at = Date.now(); r.st = "new"; l.unshift(r); SS.set("ss-requests", l.slice(0, 300)); };

  /* ---------- links ---------- */
  var digits = function (p) { return String(p).replace(/\D/g, "").replace(/^1(?=\d{10}$)/, ""); };
  SS.tel = function (p) { return "tel:+1" + digits(p); };
  SS.sms = function (p, b) { return "sms:+1" + digits(p) + "?&body=" + encodeURIComponent(b || ""); };
  SS.wa = function (p, b) { return "https://wa.me/1" + digits(p) + "?text=" + encodeURIComponent(b || ""); };
  SS.money = function (n) { return "$" + (Math.round(n * 100) % 100 ? n.toFixed(2) : n.toFixed(0)); };
  var money2 = function (n) { return "$" + n.toFixed(2); };
  SS.price = function (p) { return p.price == null ? t("Precio del día", "Market price") : SS.money(p.price); };
  SS.addr = function () { var b = SS.C.biz; return b.street + ", " + b.city; };
  var hello = function () { return t("Hola Chef Carmen, vi tu tarjeta digital y quiero hacer una pregunta.", "Hi Chef Carmen, I saw your digital card and have a question."); };
  SS.hello = hello;

  /* ---------- pop-up sheet ---------- */
  var stack = [];
  SS.sheet = function (title, html, o) {
    o = o || {};
    var el = document.createElement("div"), last = document.activeElement;
    el.className = "sheet " + (o.cls || ""); el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", title);
    el.innerHTML = '<div class="sheet-box"><header class="sheet-h"><h2>' + esc(title) + '</h2><button type="button" class="sheet-x" aria-label="' + t("Cerrar", "Close") + '">' + ic("x") + '</button></header><div class="sheet-b">' + html + "</div>" + (o.foot ? '<footer class="sheet-f">' + o.foot + "</footer>" : "") + "</div>";
    var host = o.host || $("#stage"); host.appendChild(el); document.documentElement.classList.add("locked");
    var api = { el: el, close: function () {
      if (!el.isConnected) return; el.remove(); stack = stack.filter(function (x) { return x !== api; });
      if (!stack.length) document.documentElement.classList.remove("locked");
      if (o.onClose) o.onClose(); if (last && last.isConnected) last.focus();
    } };
    el.addEventListener("click", function (e) { if (e.target === el || e.target.closest(".sheet-x")) api.close(); });
    stack.push(api); $(".sheet-x", el).focus(); return api;
  };
  SS.closeAll = function () { stack.slice().forEach(function (s) { s.close(); }); };
  document.addEventListener("keydown", function (e) {
    var top = stack[stack.length - 1]; if (!top) return;
    if (e.key === "Escape") { top.close(); return; }
    if (e.key === "Tab") {
      var f = $$('button:not([disabled]),a[href]:not([aria-disabled="true"]),input,select,textarea,iframe,video', top.el).filter(function (x) { return x.offsetParent; });
      if (!f.length) return; var a = document.activeElement, i = f.indexOf(a);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (i === f.length - 1 || i < 0)) { e.preventDefault(); f[0].focus(); }
    }
  });
  SS.toast = function (m) { var n = $("#toast"); n.textContent = m; n.classList.add("on"); clearTimeout(SS._tt); SS._tt = setTimeout(function () { n.classList.remove("on"); }, 2600); };

  /* iframe with loading and slow-load messages */
  function frame(src, titleText, outUrl, outLabel, cls) {
    return '<div class="frame ' + (cls || "") + '"><p class="frame-load">' + t("Cargando", "Loading") + '</p><iframe src="' + esc(src) + '" title="' + esc(titleText) + '" loading="eager" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>' +
      (outUrl ? '<p class="frame-out"><a href="' + esc(outUrl) + '" target="_blank" rel="noopener">' + outLabel + "</a></p>" : "");
  }
  function watchFrame(el) {
    var f = $("iframe", el), p = $(".frame-load", el); if (!f) return;
    var timer = setTimeout(function () { if (p) p.textContent = t("Está tardando un poco. Puedes abrirlo con el enlace de abajo.", "This is taking a while. You can open it with the link below."); }, 9000);
    f.addEventListener("load", function () { clearTimeout(timer); if (p) p.hidden = true; });
  }

  /* ---------- cart and menu ---------- */
  var cart = {}; SS.cart = cart;
  var CATS = [["Starters", "Para picar", "Starters"], ["Entrees", "Platos", "Entrees"], ["Seafood Cups", "Vasos de mariscos", "Seafood cups"], ["Kids Menu", "Para niños", "Kids"], ["Sweets", "Dulces", "Sweets"], ["Drinks", "Bebidas", "Drinks"], ["Sides", "Acompañantes", "Sides"]];
  SS.CATS = CATS;
  SS.find = function (id) { return SS.C.products.filter(function (p) { return p.id === id; })[0]; };
  SS.totals = function () {
    var n = 0, s = 0; Object.keys(cart).forEach(function (id) { var p = SS.find(id); if (!p || !p.on || p.price == null) return; n += cart[id]; s += cart[id] * p.price; });
    var x = Math.round(s * SS.C.biz.tax * 100) / 100; return { n: n, sub: s, tax: x, total: s + x };
  };
  SS.add = function (id, d) { var v = Math.max(0, Math.min(20, (cart[id] || 0) + d)); if (v) cart[id] = v; else delete cart[id]; document.dispatchEvent(new CustomEvent("ss-cart")); };
  function qty(p) {
    if (!p.on) return '<span class="sold">' + t("Agotado", "Sold out") + "</span>";
    if (p.price == null) return '<a class="ask" href="' + esc(SS.sms(SS.C.biz.phone, t("Hola Chef Carmen, ¿cuál es el precio de hoy de ", "Hi Chef Carmen, what is today's price for ") + p.name + "?")) + '">' + t("Preguntar", "Ask") + "</a>";
    var n = cart[p.id] || 0;
    return '<span class="qty">' + (n ? '<button type="button" data-add="-1" data-id="' + p.id + '" aria-label="' + t("Quitar uno", "Remove one") + '">' + ic("minus") + "</button><b>" + n + "</b>" : "") + '<button type="button" data-add="1" data-id="' + p.id + '" aria-label="' + t("Añadir ", "Add ") + esc(p.name) + '">' + ic("plus") + "</button></span>";
  }
  SS.qty = qty;
  function row(p) {
    return '<li class="mi' + (p.on ? "" : " off") + '">' + (p.img ? '<img src="' + esc(SS.pic(p.img, 1)) + '" alt="" width="72" height="72" loading="lazy">' : "") + '<div class="mi-t"><h3>' + esc(p.name) + "</h3><p>" + esc(p[SS.lang]) + '</p><strong>' + SS.price(p) + '</strong></div><div data-qty="' + p.id + '">' + qty(p) + "</div></li>";
  }
  SS.pic = function (src, small) { return /^images\/food\/[\w-]+$/.test(src) ? src + (small ? "-s.webp" : ".webp") : (SS.blobs && SS.blobs[src]) || src; };
  function cartBar() { var x = SS.totals(); return x.n ? '<button type="button" class="btn go" data-act="checkout">' + t("Ver orden", "View order") + " (" + x.n + ")<span>" + money2(x.total) + "</span></button>" : '<p class="foot-hint">' + t("Añade tus platos con el botón de más.", "Add your dishes with the plus button.") + "</p>"; }
  SS.openMenu = function (cat) {
    SS.track("menu");
    var cats = CATS.filter(function (c) { return SS.C.products.some(function (p) { return p.cat === c[0]; }); });
    var cur = cat || cats[0][0];
    var s = SS.sheet(t("Menú", "Menu"), '<div class="tabs" role="tablist"></div><ul class="mlist"></ul>', { foot: cartBar(), cls: "tall" });
    function draw() {
      $(".tabs", s.el).innerHTML = cats.map(function (c) { return '<button type="button" role="tab" data-cat="' + c[0] + '" aria-selected="' + (c[0] === cur) + '">' + t(c[1], c[2]) + "</button>"; }).join("");
      $(".mlist", s.el).innerHTML = SS.C.products.filter(function (p) { return p.cat === cur; }).map(row).join("");
    }
    s.el.addEventListener("click", function (e) { var b = e.target.closest("[data-cat]"); if (b) { cur = b.dataset.cat; draw(); $(".sheet-b", s.el).scrollTop = 0; var n = $('[data-cat="' + cur + '"]', s.el); n.focus(); n.scrollIntoView({ inline: "center", block: "nearest" }); } });
    draw(); s.el.dataset.menu = "1"; return s;
  };
  document.addEventListener("ss-cart", function () {
    $$("[data-qty]").forEach(function (q) { var p = SS.find(q.dataset.qty), f = q.contains(document.activeElement); q.innerHTML = qty(p); if (f) { var b = $('[data-add="1"]', q); if (b) b.focus(); } });
    $$(".sheet[data-menu] .sheet-f").forEach(function (f) { f.innerHTML = cartBar(); });
    SS.drawCart();
  });
  SS.drawCart = function () {
    var x = SS.totals();
    $$("[data-cart-count]").forEach(function (n) { n.textContent = x.n || ""; n.hidden = !x.n; });
    $$("[data-ticket]").forEach(function (n) { n.innerHTML = SS.ticket(); });
  };
  SS.ticket = function () {
    var x = SS.totals(); if (!x.n) return "";
    return '<ul class="tk">' + Object.keys(cart).map(function (id) { var p = SS.find(id); return p ? "<li><span>" + cart[id] + " x " + esc(p.name) + "</span><b>" + money2(cart[id] * p.price) + "</b></li>" : ""; }).join("") + "</ul><dl class=\"tk-sum\"><div><dt>Subtotal</dt><dd>" + money2(x.sub) + "</dd></div><div><dt>" + t("Impuesto", "Tax") + " (6.5%)</dt><dd>" + money2(x.tax) + '</dd></div><div class="tot"><dt>Total</dt><dd>' + money2(x.total) + "</dd></div></dl>";
  };

  /* pickup days: only days the truck is open, in the next two weeks */
  function pickDays() { var out = [], n = SS.now(); for (var i = 0; i < 15; i++) { var d = new Date(n.getFullYear(), n.getMonth(), n.getDate() + i), h = SS.C.hours[d.getDay()]; if (!h || (i === 0 && SS.C.away.on)) continue; var sl = slots(h, i === 0 ? n.getHours() * 60 + n.getMinutes() + 20 : 0); if (sl.length) out.push({ d: d, slots: sl }); } return out; }
  function slots(h, min) { var o = []; for (var m = mins(h.o); m < mins(h.c); m += 30) if (m >= min) o.push(("0" + Math.floor(m / 60)).slice(-2) + ":" + ("0" + m % 60).slice(-2)); return o; }
  SS.checkout = function () {
    if (!SS.totals().n) return SS.openMenu();
    var days = pickDays(), sel = { d: null, h: null };
    var s = SS.sheet(t("Tu orden para recoger", "Your pickup order"),
      '<div class="tkbox">' + SS.ticket() + '</div><h3 class="step">' + t("¿Qué día la recoges?", "Which day will you pick it up?") + '</h3><div class="chips" data-days></div><h3 class="step">' + t("¿A qué hora?", "What time?") + '</h3><div class="chips" data-hours></div>' +
      '<div class="fields"><label>' + t("Tu nombre", "Your name") + '<input name="n" autocomplete="name"></label><label>' + t("Notas", "Notes") + '<textarea name="x" rows="2" placeholder="' + t("Ejemplo: sin cebolla", "Example: no onions") + '"></textarea></label></div>' +
      '<p class="fine">' + t("Chef Carmen te confirma la orden y el pago por mensaje. Puedes pagar con Zelle o Cash App.", "Chef Carmen confirms your order and payment by message. You can pay with Zelle or Cash App.") + ' <button type="button" class="lnk" data-act="pay">' + t("Ver cómo pagar", "See how to pay") + "</button></p>", { foot: sendFoot(), cls: "tall" });
    function draw() {
      $("[data-days]", s.el).innerHTML = days.length ? days.map(function (x, i) { return '<button type="button" class="chip" data-d="' + i + '" aria-pressed="' + (sel.d === i) + '">' + SS.day(x.d.getDay()).slice(0, 3) + " " + (x.d.getMonth() + 1) + "/" + x.d.getDate() + "</button>"; }).join("") : "<p>" + t("No hay días abiertos por ahora. Llámanos.", "No open days right now. Give us a call.") + "</p>";
      $("[data-hours]", s.el).innerHTML = sel.d === null ? '<p class="fine">' + t("Elige el día primero.", "Pick the day first.") + "</p>" : days[sel.d].slots.map(function (h) { return '<button type="button" class="chip" data-h="' + h + '" aria-pressed="' + (sel.h === h) + '">' + ampm(h) + "</button>"; }).join("");
      upd();
    }
    function body() {
      var x = SS.totals(), n = $('[name=n]', s.el).value.trim(), no = $('[name=x]', s.el).value.trim();
      return { n: n, no: no, msg: t("Hola Chef Carmen, quiero ordenar para recoger.", "Hi Chef Carmen, I'd like to order for pickup.") + "\n" + Object.keys(cart).map(function (id) { return cart[id] + " x " + SS.find(id).name; }).join("\n") + "\nTotal: " + money2(x.total) + t(" (con impuesto)", " (with tax)") + "\n" + t("Recogido: ", "Pickup: ") + dateText(days[sel.d].d) + ", " + ampm(sel.h) + "\n" + t("Nombre: ", "Name: ") + n + (no ? "\n" + t("Notas: ", "Notes: ") + no : "") };
    }
    function upd() { setSend(s.el, sel.d !== null && sel.h && $('[name=n]', s.el).value.trim() ? body().msg : null); }
    s.el.addEventListener("input", upd);
    s.el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-d]"); if (b) { sel.d = +b.dataset.d; sel.h = null; draw(); return; }
      b = e.target.closest("[data-h]"); if (b) { sel.h = b.dataset.h; draw(); return; }
      b = e.target.closest("[data-send]"); if (b && b.getAttribute("aria-disabled") !== "true") { var x = body(); SS.track("order"); SS.addRequest({ type: "order", name: x.n, msg: x.msg, total: SS.totals().total }); }
    });
    draw();
  };
  function sendFoot() { return '<p class="foot-hint" data-hint>' + t("Completa los datos para enviar.", "Fill in the details to send.") + '</p><div class="send"><a class="btn wa" data-send="wa" target="_blank" rel="noopener" aria-disabled="true">' + ic("wa") + 'WhatsApp</a><a class="btn" data-send="sms" aria-disabled="true">' + ic("text") + t("Texto", "Text") + "</a></div>"; }
  function setSend(el, msg) {
    var w = $('[data-send="wa"]', el), m = $('[data-send="sms"]', el), h = $("[data-hint]", el);
    [w, m].forEach(function (a) { if (msg) a.removeAttribute("aria-disabled"); else { a.setAttribute("aria-disabled", "true"); a.removeAttribute("href"); } });
    if (msg) { w.href = SS.wa(SS.C.biz.wa, msg); m.href = SS.sms(SS.C.biz.phone, msg); }
    h.textContent = msg ? t("Listo. ¿Cómo lo enviamos?", "Ready. How should we send it?") : t("Completa los datos para enviar.", "Fill in the details to send.");
  }

  /* ---------- catering calendar ---------- */
  SS.catering = function () {
    SS.track("catering");
    var n = SS.now(), today = new Date(n.getFullYear(), n.getMonth(), n.getDate()), view = new Date(today.getFullYear(), today.getMonth(), 1), sel = { d: null, h: null, t: null };
    var types = t("Cumpleaños|Escuela|Iglesia|Empresa|Boda|Otro", "Birthday|School|Church|Company|Wedding|Other").split("|"), sizes = t("Menos de 25|25 a 50|50 a 100|Más de 100", "Under 25|25 to 50|50 to 100|Over 100").split("|");
    var s = SS.sheet(t("Catering para tu evento", "Catering for your event"),
      '<h3 class="step">' + t("Elige el día", "Pick the day") + '</h3><div class="cal"></div><h3 class="step">' + t("Hora del evento", "Event time") + '</h3><div class="slots"></div><h3 class="step">' + t("Cuéntanos del evento", "Tell us about the event") + '</h3><div class="chips" data-types></div><div class="fields"><label>' + t("Tu nombre", "Your name") + '<input name="n" autocomplete="name"></label><label>' + t("Ciudad", "City") + '<input name="c" autocomplete="address-level2"></label><label>' + t("Cantidad de personas", "Number of people") + '<select name="s"><option value="">' + t("Elige una", "Choose one") + "</option>" + sizes.map(function (x) { return "<option>" + x + "</option>"; }).join("") + "</select></label></div>", { foot: sendFoot(), cls: "tall" });
    function cal() {
      var y = view.getFullYear(), m = view.getMonth(), lead = view.getDay(), dim = new Date(y, m + 1, 0).getDate(), h = "";
      for (var i = 0; i < lead; i++) h += "<span></span>";
      for (var d = 1; d <= dim; d++) { var x = new Date(y, m, d); h += '<button type="button" data-day="' + d + '"' + (x <= today ? " disabled" : "") + ' aria-pressed="' + !!(sel.d && +sel.d === +x) + '" aria-label="' + dateText(x) + '">' + d + "</button>"; }
      $(".cal", s.el).innerHTML = '<div class="cal-h"><button type="button" data-mv="-1" aria-label="' + t("Mes anterior", "Previous month") + '"' + (view <= today ? " disabled" : "") + ">" + ic("left") + "</button><b>" + MON[SS.lang][m] + " " + y + '</b><button type="button" data-mv="1" aria-label="' + t("Mes siguiente", "Next month") + '"' + (view >= new Date(today.getFullYear() + 1, today.getMonth(), 1) ? " disabled" : "") + ">" + ic("right") + '</button></div><div class="cal-d">' + DAYS[SS.lang].map(function (x) { return "<span>" + x.slice(0, 3) + "</span>"; }).join("") + '</div><div class="cal-g">' + h + "</div>";
    }
    function chips() {
      var h = ""; for (var i = 8; i <= 19; i++) { var v = ("0" + i).slice(-2) + ":00"; h += '<button type="button" class="chip" data-h="' + v + '" aria-pressed="' + (sel.h === v) + '">' + ampm(v) + "</button>"; }
      $(".slots", s.el).innerHTML = h;
      $("[data-types]", s.el).innerHTML = types.map(function (x, i) { return '<button type="button" class="chip" data-ty="' + i + '" aria-pressed="' + (sel.t === i) + '">' + x + "</button>"; }).join("");
    }
    function val(k) { return $("[name=" + k + "]", s.el).value.trim(); }
    function msg() {
      var no = t("Por confirmar", "To be confirmed");
      return t("Hola Chef Carmen, quiero catering para un evento.", "Hi Chef Carmen, I'd like catering for an event.") + "\n" + t("Fecha: ", "Date: ") + dateText(sel.d) + "\n" + t("Hora: ", "Time: ") + ampm(sel.h) + "\n" + t("Evento: ", "Event: ") + (sel.t === null ? no : types[sel.t]) + "\n" + t("Ciudad: ", "City: ") + (val("c") || no) + "\n" + t("Personas: ", "People: ") + (val("s") || no) + "\n" + t("Nombre: ", "Name: ") + (val("n") || no);
    }
    function upd() { setSend(s.el, sel.d && sel.h ? msg() : null); }
    s.el.addEventListener("input", upd);
    s.el.addEventListener("click", function (e) {
      var b = e.target.closest("button,a"); if (!b) return;
      if (b.dataset.mv) { view = new Date(view.getFullYear(), view.getMonth() + +b.dataset.mv, 1); cal(); }
      else if (b.dataset.day) { sel.d = new Date(view.getFullYear(), view.getMonth(), +b.dataset.day); cal(); }
      else if (b.dataset.h) { sel.h = b.dataset.h; chips(); }
      else if (b.dataset.ty) { sel.t = sel.t === +b.dataset.ty ? null : +b.dataset.ty; chips(); }
      else if (b.dataset.send && b.getAttribute("aria-disabled") !== "true") SS.addRequest({ type: "catering", name: val("n"), msg: msg() });
      upd();
    });
    cal(); chips(); upd();
  };

  /* ---------- map, pay, DoorDash, contact, share ---------- */
  SS.map = function () {
    SS.track("map"); var a = encodeURIComponent(SS.addr()), b = SS.C.biz;
    var s = SS.sheet(t("Encuentra el truck", "Find the truck"), frame("https://www.google.com/maps?q=" + a + "&output=embed", t("Mapa", "Map"), "", "", "map") + '<p class="addr"><b>' + esc(b.street) + "</b><br>" + esc(b.city) + "<br>" + t("En el estacionamiento de ", "In the parking lot at ") + esc(b.placedAt) + '</p><div class="send"><a class="btn" href="https://www.google.com/maps/dir/?api=1&destination=' + a + '" target="_blank" rel="noopener">Google Maps</a><a class="btn alt" href="https://maps.apple.com/?daddr=' + a + '" target="_blank" rel="noopener">Apple Maps</a></div>');
    watchFrame(s.el);
  };
  SS.pay = function () {
    var b = SS.C.biz;
    SS.sheet(t("Cómo pagar", "How to pay"), '<div class="pays"><section><h3>Zelle</h3>' + (b.zelle === window.SS_DEFAULTS.biz.zelle ? '<img src="images/qr-zelle.png" width="180" height="180" alt="Zelle QR">' : "") + '<p>' + esc(b.zelle) + '</p><button type="button" class="btn alt" data-copy="' + esc(b.zelle) + '">' + t("Copiar número", "Copy number") + '</button></section><section><h3>Cash App</h3>' + (b.cashapp === window.SS_DEFAULTS.biz.cashapp ? '<img src="images/qr-cashapp.png" width="180" height="180" alt="Cash App QR">' : "") + '<p>' + esc(b.cashapp) + '</p><button type="button" class="btn alt" data-copy="' + esc(b.cashapp) + '">' + t("Copiar usuario", "Copy username") + '</button></section></div><p class="fine">' + t("Espera la confirmación de Chef Carmen antes de pasar a recoger.", "Wait for Chef Carmen's confirmation before you come to pick up.") + "</p>");
  };
  SS.doordash = function () {
    SS.track("doordash");
    SS.sheet("DoorDash", '<p class="big">' + t("¿Prefieres que te llegue a la puerta? DoorDash cobra y entrega la orden.", "Want it at your door? DoorDash takes the payment and delivers.") + '</p><p class="fine">' + t("Su página no abre dentro de otras páginas, así que se abre aparte.", "Their site doesn't open inside other pages, so it opens separately.") + '</p><div class="send"><a class="btn" href="' + esc(SS.C.biz.doordash) + '" target="_blank" rel="noopener">' + t("Abrir en DoorDash", "Open on DoorDash") + '</a><button type="button" class="btn alt" data-act="menu">' + t("Mejor recojo yo", "I'll pick it up") + "</button></div>");
  };
  SS.contact = function () {
    var b = SS.C.biz, c = function (p) { return '<div class="crow"><b>' + esc(p) + '</b><a class="btn" href="' + SS.tel(p) + '">' + ic("phone") + t("Llamar", "Call") + '</a><a class="btn alt" href="' + esc(SS.sms(p, hello())) + '">' + ic("text") + t("Texto", "Text") + "</a></div>"; };
    SS.sheet(t("Habla con nosotros", "Talk to us"), c(b.phone) + c(b.phone2) + '<div class="crow"><b>WhatsApp</b><a class="btn wa" href="' + esc(SS.wa(b.wa, hello())) + '" target="_blank" rel="noopener">' + ic("wa") + t("Escribir", "Message") + '</a></div><div class="crow"><b class="em">' + esc(b.email) + '</b><a class="btn alt" href="mailto:' + esc(b.email) + '">' + ic("mail") + t("Correo", "Email") + "</a></div>");
  };
  SS.cardUrl = "https://sweetnsalao.com/vcard/";
  SS.share = function () {
    SS.track("share"); var m = t("Mira la tarjeta de Sweet & Salao, comida boricua en Deltona: ", "Check out Sweet & Salao, Puerto Rican food in Deltona: ") + SS.cardUrl, e = encodeURIComponent(m);
    var s = SS.sheet(t("Comparte la tarjeta", "Share the card"), '<button type="button" class="qrb" data-act="qr" aria-label="' + t("Ver el código en pantalla completa", "Show the code full screen") + '"><img src="images/qr.png" width="200" height="200" alt="' + t("Código QR de la tarjeta", "QR code for this card") + '"></button><p class="fine c">' + t("Presiona el código para verlo en pantalla completa", "Press the code to show it full screen") + '</p><div class="send w"><button type="button" class="btn" data-copy="' + SS.cardUrl + '">' + ic("copy") + t("Copiar enlace", "Copy link") + '</button><a class="btn alt" href="sms:?&body=' + e + '">' + ic("text") + t("Texto", "Text") + '</a><a class="btn alt" href="https://wa.me/?text=' + e + '" target="_blank" rel="noopener">' + ic("wa") + 'WhatsApp</a><a class="btn alt" href="mailto:?subject=Sweet%20%26%20Salao&body=' + e + '">' + ic("mail") + t("Correo", "Email") + "</a></div>"); return s;
  };
  SS.qrFull = function () {
    var s = SS.sheet("QR", '<img src="images/qr.png" alt="' + t("Código QR", "QR code") + '"><p><b>' + t("Escanea para guardar la tarjeta de Sweet & Salao", "Scan to save Sweet & Salao's card") + "</b></p>", { cls: "qrfull" });
    $(".sheet-b", s.el).addEventListener("click", s.close);
  };

  /* ---------- gallery and video ---------- */
  SS.media = function () { return SS.C.gallery.filter(function (g) { return g.on && !g.trash; }); };
  SS.lightbox = function (i) {
    var L = SS.media(), x0 = null;
    var s = SS.sheet(t("Galería", "Gallery"), '<figure class="lb"></figure>', { cls: "lbx" });
    function draw() {
      var g = L[i]; $(".lb", s.el).innerHTML = (g.video ? '<video src="' + esc(SS.pic(g.src)) + '" controls playsinline autoplay></video>' : '<img src="' + esc(SS.pic(g.src)) + '" alt="' + esc(g[SS.lang]) + '">') + "<figcaption>" + esc(g[SS.lang]) + "<small>" + (i + 1) + " / " + L.length + '</small></figcaption><button type="button" class="nav p" data-go="-1" aria-label="' + t("Anterior", "Previous") + '">' + ic("left") + '</button><button type="button" class="nav n" data-go="1" aria-label="' + t("Siguiente", "Next") + '">' + ic("right") + "</button>";
    }
    function go(d) { i = (i + d + L.length) % L.length; draw(); }
    s.el.addEventListener("click", function (e) { var b = e.target.closest("[data-go]"); if (b) { go(+b.dataset.go); $('[data-go="' + b.dataset.go + '"]', s.el).focus(); } });
    s.el.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); });
    s.el.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    s.el.addEventListener("touchend", function (e) { var d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 45) go(d < 0 ? 1 : -1); });
    draw();
  };
  SS.video = function (id) {
    var v = SS.C.videos.filter(function (x) { return x.id === id; })[0]; if (!v) return; SS.track("video", id);
    var url = "https://www.facebook.com/reel/" + v.id;
    var s = SS.sheet(v[SS.lang], v.src ? '<video class="vid" src="' + esc(v.src) + '"' + (v.poster ? ' poster="' + esc(v.poster) + '"' : "") + " controls playsinline autoplay></video>" : frame("https://www.facebook.com/plugins/video.php?href=" + encodeURIComponent(url) + "&show_text=false&autoplay=true&mute=1", v[SS.lang], url, t("¿No se ve el video? Ábrelo en Facebook", "Video not playing? Open it on Facebook"), "reel"), { cls: "vids" });
    if (!v.src) watchFrame(s.el);
  };

  /* ---------- save contact ---------- */
  function cityParts(c) { var m = /^(.*?),\s*([A-Za-z]{2})\s+(\d{5})/.exec(c); return m ? [m[1], m[2], m[3]] : [c, "", ""]; }
  SS.save = function () {
    SS.track("save"); var b = SS.C.biz;
    fetch("images/vcard-photo.jpg").then(function (r) { return r.ok ? r.blob() : Promise.reject(); }).then(function (bl) { return new Promise(function (ok) { var f = new FileReader(); f.onload = function () { ok(String(f.result).split(",")[1]); }; f.readAsDataURL(bl); }); }).catch(function () { return ""; }).then(function (ph) {
      var v = function (s) { return String(s).replace(/([,;\\])/g, "\\$1"); };
      var L = ["BEGIN:VCARD", "VERSION:3.0", "N:;" + v(b.name) + ";;;", "FN:" + v(b.name), "ORG:" + v(b.legal), "TITLE:Food truck", "TEL;TYPE=CELL,VOICE,PREF:" + SS.tel(b.phone).slice(4), "TEL;TYPE=CELL,VOICE:" + SS.tel(b.phone2).slice(4), "EMAIL;TYPE=INTERNET:" + b.email, "ADR;TYPE=WORK:;;" + v(b.street) + ";" + cityParts(b.city).map(v).join(";") + ";USA", "URL:" + SS.cardUrl, "NOTE:" + v(SS.hoursLine())];
      if (ph) L.push(("PHOTO;ENCODING=b;TYPE=JPEG:" + ph).replace(/(.{74})(?=.)/g, "$1\r\n "));
      L.push("END:VCARD", "");
      var u = URL.createObjectURL(new Blob([L.join("\r\n")], { type: "text/vcard;charset=utf-8" })), a = document.createElement("a");
      a.href = u; a.download = "Sweet-and-Salao.vcf"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 2000);
      SS.toast(t("Contacto guardado en tus descargas", "Contact saved to your downloads"));
    });
  };
  SS.hoursLine = function () { return [1, 2, 3, 4, 5, 6, 0].filter(function (i) { return SS.C.hours[i]; }).map(function (i) { return SS.day(i) + " " + ampm(SS.C.hours[i].o) + t(" a ", " to ") + ampm(SS.C.hours[i].c); }).join(", "); };

  /* ---------- clicks ---------- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act],[data-add],[data-copy],[data-lb],[data-vid],[aria-disabled=true],[data-track]"); if (!b) return;
    if (b.getAttribute("aria-disabled") === "true") { e.preventDefault(); return; }
    var d = b.dataset;
    if (d.track) SS.track(d.track);
    if (d.add) SS.add(d.id, +d.add);
    else if (d.copy) { var ok = function () { SS.toast(t("Copiado", "Copied")); }; (navigator.clipboard ? navigator.clipboard.writeText(d.copy) : Promise.reject()).then(ok, function () { window.prompt(t("Copia esto:", "Copy this:"), d.copy); }); }
    else if (d.lb) SS.lightbox(+d.lb);
    else if (d.vid) SS.video(d.vid);
    else if (d.act) ({ menu: function () { SS.openMenu(d.cat); }, checkout: SS.checkout, catering: SS.catering, map: SS.map, pay: SS.pay, doordash: SS.doordash, contact: SS.contact, share: SS.share, qr: SS.qrFull, save: SS.save, lang: function () { SS.setLang(SS.lang === "es" ? "en" : "es"); }, office: function () { SS.officeDoor(); } }[d.act] || function () {})();
  });

  /* The site's own admin already marks dishes sold out and sets prices. Follow it unless the office changed the menu here. */
  SS.sync = function () {
    if (!/sweetnsalao\.com$/.test(location.hostname)) return;
    fetch("/api/content").then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.content) return; var saved = SS.get(KEY, null), m = {};
      (j.content.products || []).forEach(function (p) { m[p.id] = p; });
      if (!saved || !saved.products) SS.C.products.forEach(function (p) { var x = m[p.id]; if (!x) return; p.on = !!x.available; p.price = x.marketPrice || x.price == null ? null : Number(x.price); });
      var a = j.content.availability; if (a && a.away && !(saved && saved.away)) SS.C.away = { on: true, es: a.message_es || a.message, en: a.message };
      SS.render();
    }).catch(function () {});
  };
})();
