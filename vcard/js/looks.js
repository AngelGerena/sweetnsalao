/* Eight looks for Sweet & Salao. Each has its own opening scene, menu treatment and section order. */
(function () {
  "use strict";
  var SS = window.SS, $ = SS.$, esc = SS.esc, ic = SS.ic, t = SS.t, tx = SS.tx, pic = SS.pic;
  var ANGEL = "4079609004";
  var stars = function () { return SS.C.products.filter(function (p) { return p.star && p.on; }).sort(function (a, b) { return a.star - b.star; }); };
  var img = function (src, alt, c, small, eager) { return '<img class="' + (c || "") + '" src="' + esc(pic(src, small)) + '" alt="' + esc(alt || "") + '"' + (eager ? "" : ' loading="lazy"') + ">"; };
  var logo = function (c) { return '<img class="logo ' + (c || "") + '" data-hold src="images/logo.webp" width="720" height="565" alt="Sweet &amp; Salao by Chef Carmen" draggable="false">'; };
  var lang = function () { return '<button type="button" class="langb" data-act="lang" aria-label="' + t("Switch to English", "Cambiar a español") + '">' + (SS.lang === "es" ? "EN" : "ES") + "</button>"; };
  var status = function () { var s = SS.status(); return '<p class="status ' + (s.open ? "open" : "shut") + '" role="status"><i></i><b>' + s.txt + "</b><span>" + esc(s.sub) + "</span></p>"; };
  var cut = function (n, alt, c) { return '<img class="cut ' + (c || "") + '" src="images/cut-' + n + '.webp" alt="' + esc(alt) + '">'; };
  var V = { cup: function (c) { return cut("vaso-ensalada-pulpo", t("Vaso de ensalada de pulpo con tostones", "Octopus salad cup with plantain skewer"), c); }, pin: function (c) { return cut("pinchos-papas-locas", t("Pinchos con papas locas", "Chicken skewers over loaded fries"), c); }, pec: function (c) { return cut("pechuga-grill", t("Pechuga a la parrilla", "Grilled chicken breast"), c); } };

  /* ---------- shared pieces, styled by each look ---------- */
  function acts() {
    var b = SS.C.biz, a = function (h, i, l, k, x) { return '<a class="act" href="' + esc(h) + '" data-track="' + k + '"' + (x || "") + "><span>" + ic(i) + "</span>" + l + "</a>"; }, n = function (act, i, l) { return '<button type="button" class="act" data-act="' + act + '"><span>' + ic(i) + "</span>" + l + "</button>"; };
    return '<div class="acts">' + a(SS.tel(b.phone), "phone", t("Llamar", "Call"), "call") + a(SS.sms(b.phone, SS.hello()), "text", t("Texto", "Text"), "text") + a(SS.wa(b.wa, SS.hello()), "wa", "WhatsApp", "whatsapp", ' target="_blank" rel="noopener"') + n("map", "pin", t("Llegar", "Directions")) + "</div>";
  }
  function mains() { return '<div class="mains"><button type="button" class="btn big" data-act="menu">' + ic("bag") + t("Ordenar para recoger", "Order for pickup") + '</button><button type="button" class="btn alt big" data-act="save">' + ic("save") + t("Guardar contacto", "Save contact") + "</button></div>"; }
  function h2(k) { return '<h2 data-edit="' + k + '">' + tx(k) + "</h2>"; }
  function specials() {
    var n = SS.now(), today = n.getFullYear() + "-" + ("0" + (n.getMonth() + 1)).slice(-2) + "-" + ("0" + n.getDate()).slice(-2);
    var L = SS.C.specials.filter(function (s) { return s.on && !(s.end && s.end < today); }); if (!L.length) return "";
    return '<section class="sec specials"><h2>' + t("Especiales", "Specials") + "</h2>" + L.map(function (s) { var x = s[SS.lang].t ? s[SS.lang] : s.es; return '<article class="spc"><h3>' + esc(x.t) + "</h3><p>" + esc(x.d) + "</p><b>" + esc(s.price) + "</b></article>"; }).join("") + "</section>";
  }
  function menu(style, n) {
    var L = stars().slice(0, n || 6), cards = L.map(function (p, i) {
      return '<article class="dish d' + i + '">' + (p.img ? img(p.img, p.name, "", style !== "editorial") : "") + '<div class="dish-t"><h3>' + esc(p.name) + "</h3>" + (style === "editorial" || style === "rows" ? "<p>" + esc(p[SS.lang]) + "</p>" : "") + "<strong>" + SS.price(p) + '</strong></div><div class="dish-q" data-qty="' + p.id + '">' + SS.qty(p) + "</div></article>";
    }).join("");
    return '<section class="sec menu m-' + style + '">' + h2("menuTitle") + '<div class="dishes">' + cards + '</div><div class="mains one"><button type="button" class="btn big" data-act="menu">' + t("Ver el menú completo", "See the full menu") + '</button><button type="button" class="btn alt big" data-act="doordash">' + t("Pedir por DoorDash", "Order on DoorDash") + "</button></div></section>";
  }
  function gallery() {
    var L = SS.media(), v = SS.C.videos.filter(function (x) { return x.on; });
    return '<section class="sec gal">' + h2("galleryTitle") + (L.length ? '<div class="thumbs">' + L.slice(0, 9).map(function (g, i) { return '<button type="button" class="th th' + i + '" data-lb="' + i + '" aria-label="' + esc(g[SS.lang]) + '">' + (g.video ? '<video src="' + esc(pic(g.src)) + '" muted playsinline preload="metadata"></video><i>' + ic("play") + "</i>" : img(g.src, "", "", true)) + "</button>"; }).join("") + "</div>" : "") +
      (v.length ? '<div class="reels">' + v.map(function (x) { return '<button type="button" class="reelb' + (x.poster ? " has" : "") + '" data-vid="' + esc(x.id) + '">' + (x.poster ? '<img src="' + esc(x.poster) + '" alt="" loading="lazy">' : "") + "<i>" + ic("play") + "</i><b>" + esc(x[SS.lang]) + "</b></button>"; }).join("") + "</div>" : "") + "</section>";
  }
  function catering() { return '<section class="sec cater">' + h2("cateringTitle") + '<p data-edit="cateringText">' + tx("cateringText") + '</p><button type="button" class="btn big" data-act="catering">' + ic("cal") + t("Pedir una fecha", "Request a date") + "</button></section>"; }
  function where() {
    var b = SS.C.biz, d = SS.now().getDay();
    return '<section class="sec where">' + h2("whereTitle") + '<button type="button" class="place" data-act="map">' + ic("pin") + "<span><b>" + esc(b.street) + "</b><br>" + esc(b.city) + "<small>" + t("Estacionamiento de ", "Parking lot at ") + esc(b.placedAt) + '</small></span></button><table class="hrs"><caption>' + t("Horario", "Hours") + "</caption><tbody>" + [1, 2, 3, 4, 5, 6, 0].map(function (i) { var h = SS.C.hours[i]; return '<tr class="' + (i === d ? "now" : "") + (h ? "" : " cl") + '"><th scope="row">' + SS.day(i) + "</th><td>" + (h ? SS.ampm(h.o) + t(" a ", " to ") + SS.ampm(h.c) : t("Cerrado", "Closed")) + "</td></tr>"; }).join("") + '</tbody></table><div class="mains one"><button type="button" class="btn alt" data-act="contact">' + ic("phone") + t("Teléfonos y correo", "Phones and email") + '</button><button type="button" class="btn alt" data-act="pay">' + ic("pay") + "Zelle / Cash App</button></div></section>";
  }
  function reviews() { return '<section class="sec revs"><h2>' + t("Lo que dicen los clientes", "What customers say") + "</h2>" + SS.C.reviews.map(function (r) { return "<blockquote><p>" + esc(r[SS.lang]) + "</p><cite>" + esc(r.name) + "</cite></blockquote>"; }).join("") + '<p class="social"><a class="btn alt" target="_blank" rel="noopener" href="' + esc(SS.C.biz.facebook) + '">' + ic("fb") + 'Facebook</a><a class="btn alt" target="_blank" rel="noopener" href="' + esc(SS.C.biz.instagram) + '">' + ic("ig") + "Instagram</a></p></section>"; }
  function end() {
    var m = "Hi Angel, I really like the vCard you made for Sweet & Salao, and I would like you to create one for me as well. Please contact me at your earliest convenience. Thank you!";
    return '<section class="sec share"><button type="button" class="qrb" data-act="qr" aria-label="' + t("Ver el código en pantalla completa", "Show the code full screen") + '"><img src="images/qr.png" width="132" height="132" alt="' + t("Código QR de la tarjeta", "QR code for this card") + '"></button><div><h2>' + t("Pásala a un amigo", "Pass it to a friend") + "</h2><p>" + t("Presiona el código para verlo en pantalla completa.", "Press the code to show it full screen.") + '</p><button type="button" class="btn alt" data-act="share">' + ic("share") + t("Compartir", "Share") + '</button></div></section><footer class="foot"><p class="verse" data-edit="verse">' + tx("verse") + '</p><a class="btn own" target="_blank" rel="noopener" href="' + esc(SS.wa(ANGEL, m)) + '">' + t("Obtén tu propia vCard", "Get your own vCard") + '</a><a class="own-sms" href="' + esc(SS.sms(ANGEL, m)) + '">' + t("¿Prefieres texto? Envíalo por mensaje", "Prefer a text? Send it by text message") + '</a><p class="credit"><a href="https://finessemedia.pro" target="_blank" rel="noopener">Crafted by Finesse Media LLC</a></p></footer>';
  }
  function dock() { return '<nav class="dock" aria-label="' + t("Accesos rápidos", "Quick actions") + '"><button type="button" data-act="menu">' + ic("bag") + "<em data-cart-count hidden></em>" + t("Ordenar", "Order") + '</button><a href="' + SS.tel(SS.C.biz.phone) + '" data-track="call">' + ic("phone") + t("Llamar", "Call") + '</a><button type="button" data-act="map">' + ic("pin") + t("Llegar", "Directions") + '</button><button type="button" data-act="save">' + ic("save") + t("Guardar", "Save") + "</button></nav>"; }
  var div = function (d, c) { return '<svg class="divr ' + (c || "") + '" viewBox="0 0 430 60" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var H1 = '<h1>Sweet <span>&amp;</span> Salao</h1>';
  var intro = function () { return '<p class="intro" data-edit="intro">' + tx("intro") + "</p>"; };
  var tag = function () { return '<p class="tag" data-edit="tagline">' + tx("tagline") + "</p>"; };

  /* ---------- the looks ---------- */
  var star = function (n, r1, r2, c) { var p = []; for (var i = 0; i < n * 2; i++) { var r = i % 2 ? r2 : r1, a = Math.PI * i / n - Math.PI / 2; p.push((c + r * Math.cos(a)).toFixed(1) + "," + (c + r * Math.sin(a)).toFixed(1)); } return p.join(" "); };
  function awning() { var s = ""; for (var i = 0; i < 9; i++) s += '<path class="' + (i % 2 ? "w" : "p") + '" d="M' + (20 + i * 40) + " 0h40l" + ((i - 3.5) * 2.6).toFixed(1) + " 62a20 18 0 0 1-" + (42.6).toFixed(1) + ' 0z"/>'; return '<svg class="awning" viewBox="0 0 400 84" aria-hidden="true">' + s + "</svg>"; }
  function spiral() {
    var s = ""; for (var i = 0; i < 12; i++) { var a = i * 30 * Math.PI / 180, pts = [], k, r, b; for (k = 0; k <= 24; k++) { r = k / 24 * 200; b = a + k / 24 * 2.3; pts.push((200 + r * Math.cos(b)).toFixed(1) + " " + (200 + r * Math.sin(b)).toFixed(1)); } for (k = 24; k >= 0; k--) { r = k / 24 * 200; b = a + Math.PI / 6 + k / 24 * 2.3; pts.push((200 + r * Math.cos(b)).toFixed(1) + " " + (200 + r * Math.sin(b)).toFixed(1)); } s += '<path class="s' + i % 3 + '" d="M' + pts.join("L") + 'z"/>'; }
    return '<svg class="swirl" viewBox="0 0 400 400" aria-hidden="true"><circle class="s0" cx="200" cy="200" r="200"/>' + s + "</svg>";
  }
  function tiles() { return '<svg class="tilebg" aria-hidden="true"><defs><pattern id="tl" width="86" height="86" patternUnits="userSpaceOnUse"><rect width="86" height="86" fill="#fff"/><path d="M43 4c9 14 9 22 0 34-9-12-9-20 0-34zM43 82c9-14 9-22 0-34-9 12-9 20 0 34zM4 43c14-9 22-9 34 0-12 9-20 9-34 0zM82 43c-14-9-22-9-34 0 12 9 20 9 34 0z" fill="#2456a6"/><circle cx="43" cy="43" r="5" fill="#f5b72e"/><path d="M0 0h22A22 22 0 0 1 0 22zM86 0v22A22 22 0 0 1 64 0zM0 86V64a22 22 0 0 1 22 22zM86 86H64a22 22 0 0 1 22-22z" fill="#7ab6e0"/><path d="M0 0h10A10 10 0 0 1 0 10zM86 0v10A10 10 0 0 1 76 0zM0 86V76a10 10 0 0 1 10 10zM86 86H76a10 10 0 0 1 10-10z" fill="#2456a6"/><path d="M.5 0v86M0 .5h86" stroke="#c9d8ea"/></pattern></defs><rect width="100%" height="100%" fill="url(#tl)"/></svg>'; }

  SS.LOOKS = [
    { id: "ventanilla", es: "La Ventanilla", en: "Truck Window", nes: "El food truck hecho tarjeta: toldo rosado, tu plato en la ventanilla y un letrero que cambia solo según tu horario.", nen: "The truck as a card: pink awning, your dish in the window, and a sign that flips by itself with your hours.", color: "#1ba7a5",
      html: function () {
        var L = stars().filter(function (p) { return p.img; }).slice(0, 5), i = Math.min(SS._win || 0, L.length - 1), p = L[i], s = SS.status();
        return '<header class="hero">' + lang() + logo() + '<div class="truck">' + awning() + '<div class="window">' + (p ? img(p.img, p.name, "", false, true) : "") + '<p class="sign ' + (s.open ? "open" : "") + '"><b>' + s.txt + "</b>" + esc(s.sub) + "</p>" + (p ? '<p class="label"><b>' + esc(p.name) + "</b> " + SS.price(p) + "</p>" : "") + '</div><div class="counter">' + L.map(function (x, k) { return '<button type="button" class="plate" data-win="' + k + '" aria-pressed="' + (k === i) + '" aria-label="' + esc(x.name) + '">' + img(x.img, "", "", true, true) + "</button>"; }).join("") + '</div><div class="truckside">' + H1 + tag() + acts() + '</div></div><div class="road"><i></i><i></i></div></header><div class="body">' + intro() + mains() + specials() + menu("rows", 6) + where() + gallery() + catering() + reviews() + end() + "</div>";
      } },
    { id: "dulceosalao", es: "Dulce o Salao", en: "Sweet or Salao", nes: "Tu nombre hecho juego: mueve el control y la tarjeta cambia de dulce a salao.", nen: "Your name as a game: move the handle and the card goes from sweet to salao.", color: "#d81e6f",
      html: function () {
        var L = function (c) { return SS.C.products.filter(function (p) { return p.on && c.indexOf(p.cat) >= 0; }); };
        var li = function (a) { return "<ul>" + a.map(function (p) { return "<li><span>" + esc(p.name) + "</span><b>" + SS.price(p) + "</b></li>"; }).join("") + "</ul>"; };
        return '<header class="hero" style="--x:50%"><div class="side sweet"><p class="word">' + t("Dulce", "Sweet") + "</p>" + li(L(["Sweets"]).concat(L(["Drinks"]).filter(function (p) { return /jugos|malta/.test(p.id); }))) + '</div><div class="side salao"><p class="word">Salao</p>' + li(stars().slice(0, 4)) + "</div>" + lang() + logo() + '<div class="duel">' + V.pin() + '</div><label class="slide"><span class="vh">' + t("Mueve entre dulce y salao", "Move between sweet and salao") + '</span><input type="range" min="8" max="92" value="50" data-slide></label></header><div class="body"><h1 class="vh">Sweet &amp; Salao</h1>' + tag() + status() + intro() + acts() + mains() + specials() + menu("split", 6) + catering() + gallery() + reviews() + where() + end() + "</div>";
      } },
    { id: "paleta", es: "La Paleta", en: "Lollipop", nes: "La paleta de tu logo en grande, girando suave detrás de tu vaso de mariscos. Botones como caramelos.", nen: "The lollipop from your logo, big and slowly turning behind your seafood cup. Buttons like hard candy.", color: "#f2821f",
      html: function () { return '<header class="hero">' + lang() + '<div class="pop">' + spiral() + V.cup() + "</div>" + logo() + "</header>" + div("M0 60V30C80-8 150 0 215 24S360 58 430 14V60z") + '<div class="body"><h1 class="vh">Sweet &amp; Salao</h1>' + tag() + status() + intro() + acts() + mains() + specials() + menu("candy", 6) + gallery() + catering() + where() + reviews() + end() + "</div>"; } },
    { id: "azulejo", es: "Azulejo", en: "San Juan Tile", nes: "Una fachada del Viejo San Juan: losetas pintadas, puerta en arco y azul añil.", nen: "An Old San Juan facade: painted tile, an arched doorway and deep indigo.", color: "#2456a6",
      html: function () { return '<header class="hero">' + tiles() + lang() + '<div class="arch">' + img("images/food/shrimp-amarillo-bowl", t("Camarones en canasta de plátano", "Shrimp in a plantain basket"), "", false, true) + '</div></header><div class="body"><div class="plaque">' + logo() + H1 + tag() + status() + "</div>" + intro() + acts() + mains() + specials() + menu("tiles", 6) + where() + catering() + gallery() + reviews() + end() + "</div>"; } },
    { id: "edicion", es: "Edición Sabor", en: "Flavor Issue", nes: "Portada de revista de comida: tu foto a página completa y tus platos como titulares.", nen: "A food magazine cover: your photo full page and your dishes as the headlines.", color: "#e3262e",
      html: function () {
        var L = ["papas-tostones-locos-mar-y-tierra", "pechuga", "vaso-pulpo"].map(SS.find).filter(Boolean);
        return '<header class="hero">' + img("images/food/papas-locas-churrasco", t("Papas locas de churrasco", "Churrasco loaded fries"), "cover", false, true) + '<div class="mast">' + lang() + "<h1>SALAO</h1><p>" + t("La edición de Chef Carmen", "The Chef Carmen issue") + '</p></div><div class="lines">' + L.map(function (p) { return "<p><b>" + esc(p.name) + "</b>" + SS.price(p) + "</p>"; }).join("") + "</div>" + logo() + '</header><div class="body">' + tag() + intro() + status() + mains() + acts() + specials() + menu("editorial", 5) + reviews() + gallery() + catering() + where() + end() + "</div>";
      } },
    { id: "comanda", es: "La Comanda", en: "Order Ticket", nes: "La comanda de la cocina: cada plato que añades se imprime en el ticket con el total al momento.", nen: "The kitchen ticket: every dish you add prints on it with a running total.", color: "#ffc91f",
      html: function () {
        var s = SS.status();
        return '<header class="hero">' + lang() + logo() + '</header><div class="body"><div class="receipt"><h1>Sweet &amp; Salao</h1><p class="rc">' + esc(SS.C.biz.street) + "<br>" + esc(SS.C.biz.city) + "<br>" + esc(SS.C.biz.phone) + '</p><p class="stamp ' + (s.open ? "open" : "") + '"><b>' + s.txt + "</b>" + esc(s.sub) + "</p>" + menu("ticket", 8) + '<div data-ticket aria-live="polite">' + SS.ticket() + '</div><button type="button" class="btn big" data-act="checkout">' + t("Enviar la orden", "Send the order") + "</button>" + intro() + "</div>" + acts() + '<div class="mains one"><button type="button" class="btn alt big" data-act="save">' + ic("save") + t("Guardar contacto", "Save contact") + "</button></div>" + specials() + gallery() + where() + catering() + reviews() + end() + "</div>";
      } },
    { id: "isla", es: "La Isla", en: "The Island", nes: "La bandera al viento, la estrella y tu plato al frente. Orgullo boricua desde Deltona.", nen: "The flag in the wind, the star, and your plate up front. Puerto Rican pride from Deltona.", color: "#3b8fd6",
      html: function () {
        var w = ""; for (var i = 0; i < 5; i++) { var y = i * 92; w += '<path class="' + (i % 2 ? "w" : "r") + '" d="M0 ' + y + "C110 " + (y - 34) + " 200 " + (y + 42) + " 300 " + (y + 8) + "S400 " + (y - 16) + " 430 " + (y + 4) + "V" + (y + 96) + "C400 " + (y + 76) + " 400 " + (y + 66) + " 300 " + (y + 100) + "S110 " + (y + 58) + " 0 " + (y + 92) + 'z"/>'; }
        return '<header class="hero"><svg class="flag" viewBox="0 0 430 460" preserveAspectRatio="none" aria-hidden="true"><rect width="430" height="460" class="w"/>' + w + '<path class="b" d="M0-10C90 60 190 150 262 232 190 320 90 400 0 470z"/></svg><svg class="star" viewBox="0 0 200 200" aria-hidden="true"><polygon points="' + star(5, 98, 40, 100) + '"/></svg>' + lang() + V.pec() + logo() + "</header>" + div("M0 60V22c70 30 150 34 220 12S360-6 430 20v40z") + '<div class="body">' + H1 + tag() + status() + intro() + acts() + mains() + specials() + menu("rail", 8) + catering() + gallery() + where() + reviews() + end() + "</div>";
      } },
    { id: "vidriera", es: "Vidriera", en: "Glass Case", nes: "Cristal líquido sobre los colores de tu logo, con tus fotos como tarjetas que se pasan con el dedo.", nen: "Liquid glass over your logo colors, with your photos as a deck you flip with a finger.", color: "#e86aa4",
      html: function () {
        var L = stars().filter(function (p) { return p.img; }), o = SS._deck || 0;
        return '<div class="blobs" aria-hidden="true"><i></i><i></i><i></i><i></i></div><header class="hero">' + lang() + logo() + '<div class="deck" data-deck>' + L.slice(0, 5).map(function (p, k) { var z = (k - o % 5 + 5) % 5; return '<button type="button" class="pane z' + z + '" data-pane tabindex="' + (z ? -1 : 0) + '" aria-label="' + esc(p.name) + ". " + t("Ver el siguiente", "See the next one") + '">' + img(p.img, "", "", false, true) + "<span><b>" + esc(p.name) + "</b>" + SS.price(p) + "</span></button>"; }).join("") + '</div></header><div class="body"><h1 class="script">' + tx("tagline") + "</h1>" + status() + intro() + acts() + mains() + specials() + menu("glass", 6) + gallery() + catering() + where() + reviews() + end() + "</div>";
      } }
  ];

  /* ---------- picker and render ---------- */
  SS.look = new URLSearchParams(location.search).get("look") || SS.get("ss-look", null);
  if (!SS.LOOKS.some(function (l) { return l.id === SS.look; })) SS.look = SS.LOOKS[0].id;
  SS.solo = document.documentElement.hasAttribute("data-solo");
  function picker() {
    var l = SS.LOOKS.filter(function (x) { return x.id === SS.look; })[0];
    var m = "Hola Angel, soy Chef Carmen de Sweet & Salao. Quiero el diseño " + l.es + " para mi vCard.";
    $("#picker").innerHTML = '<div class="pk"><div class="pk-top"><p><b>Sweet &amp; Salao</b> ' + t("Elige tu diseño", "Pick your design") + '</p><button type="button" class="pk-off" data-act="office">' + ic("lock") + t("Panel", "Back office") + '</button></div><div class="pk-tabs" role="tablist" aria-label="' + t("Diseños", "Designs") + '">' + SS.LOOKS.map(function (x) { return '<button type="button" role="tab" data-look="' + x.id + '" aria-selected="' + (x.id === SS.look) + '"><i style="background:' + x.color + '"></i>' + x[SS.lang] + "</button>"; }).join("") + '</div><p class="pk-note">' + l["n" + SS.lang] + '</p><div class="pk-pick"><span>' + t("Quiero este:", "I want this one:") + '</span><a target="_blank" rel="noopener" href="' + esc(SS.wa(ANGEL, m)) + '">' + ic("wa") + 'WhatsApp</a><a href="' + esc(SS.sms(ANGEL, m)) + '">' + ic("text") + t("Texto", "Text") + "</a></div></div>";
    $("#client").innerHTML = "<p>" + t("Carmen, estos ocho diseños funcionan de verdad: abre, ordena, guarda el contacto y prueba tu panel. Dinos cuál te gusta y lo dejamos listo.", "Carmen, all eight designs really work: open them, order, save the contact and try your back office. Tell us which one you like and we'll finish it.") + '</p><p>Angel Gerena, Finesse Media LLC<br><a href="tel:+14079609004">(407) 960-9004</a> &middot; <a href="https://finessemedia.pro" target="_blank" rel="noopener">finessemedia.pro</a></p>';
  }
  SS.render = function () {
    SS.closeAll();
    var l = SS.LOOKS.filter(function (x) { return x.id === SS.look; })[0], st = $("#stage");
    document.documentElement.lang = SS.lang; document.body.dataset.look = l.id;
    if (!SS.solo) picker();
    st.className = "stage k-" + l.id; st.innerHTML = '<main class="card">' + l.html() + dock() + "</main>";
    SS.drawCart();
  };
  SS.setLook = function (id) { SS.look = id; SS.set("ss-look", id); SS.render(); var a = $('[data-look="' + id + '"]'); if (a) { var tabs = a.parentNode; tabs.scrollLeft = a.offsetLeft - tabs.clientWidth / 2 + a.offsetWidth / 2; a.focus({ preventScroll: true }); } window.scrollTo(0, 0); };

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-look],[data-win],[data-pane]"); if (!b || b === document.body) return;
    if (b.matches("button[data-look]")) return SS.setLook(b.dataset.look);
    if (b.dataset.win) { SS._win = +b.dataset.win; var y = window.scrollY; SS.render(); window.scrollTo(0, y); var n = $('[data-win="' + SS._win + '"]'); if (n) n.focus({ preventScroll: true }); return; }
    if (b.hasAttribute("data-pane")) flip(1);
  });
  function flip(d) { SS._deck = ((SS._deck || 0) + d + 5) % 5; SS.$$(".pane").forEach(function (p, k) { var z = (k - SS._deck + 5) % 5; p.className = "pane z" + z; p.tabIndex = z ? -1 : 0; if (!z) p.focus({ preventScroll: true }); }); }
  document.addEventListener("input", function (e) { if (e.target.hasAttribute("data-slide")) { var v = +e.target.value, h = e.target.closest(".hero"); h.style.setProperty("--x", v + "%"); } });

  SS.render(); SS.sync();
  try { if (!sessionStorage.getItem("ss-seen")) { sessionStorage.setItem("ss-seen", "1"); SS.track("view", new URLSearchParams(location.search).get("s") === "qr" ? "qr" : "link"); } } catch (e) {}
  setInterval(function () { SS.$$(".status").forEach(function (n) { n.outerHTML = status(); }); }, 60000);
})();
