/* Käyttöliittymä: chat, tuotekortit ja ostoskori (FI / EN). Logiikka on engine.js:ssä. */
(function () {
  "use strict";

  var STORE_KEY = "pajakatu_cart_v1";
  var LANG_KEY = "pajakatu_lang";
  var engine, state, ui = "fi", userCount = 0;
  var log = document.getElementById("log");
  var form = document.getElementById("composer");
  var input = document.getElementById("msg");
  var live = document.getElementById("live");
  var undoButtons = [];

  /* ---------- käyttöliittymän tekstit ---------- */

  var I18N = {
    fi: {
      title: "Pajakatu Rauta: chat ja ostoskori (konseptidemo)",
      desc: "Konseptidemo: rautakaupan chat-avustaja, joka hakee tuotteita, vie ne ostoskoriin ja vastaa yleisimpiin kysymyksiin. Kaikki data on keksittyä.",
      skip: "Siirry viestikenttään", badgeStrong: "Konseptidemo.",
      badgeText: "Tuotteet, hinnat ja käytännöt on keksitty. Ei yhteyttä oikeaan kauppaan.",
      langLabel: "Kieli / Language", viewLabel: "Näkymä", tabChat: "Chatti", tabCart: "Ostoskori",
      chatLabel: "Chat", quickLabel: "Ehdotuksia", composerLabel: "Kirjoita viesti",
      placeholder: "Esim. laita 2 terassiruuvia koriin", send: "Lähetä",
      cartTitle: "Ostoskori", reset: "Aloita alusta", cartEmpty: "Kori on tyhjä. Pyydä chatissa tuotetta koriin.",
      total: "Yhteensä", checkout: "Siirry kassalle",
      checkoutHint: "Kassaa ja maksua ei ole toteutettu. Hinnat sisältävät arvonlisäveron. Kori on vain tämän välilehden muistissa.",
      foot: "Chat toimii sääntöpohjaisesti ilman tekoälymallia. Korin muutokset tekee koodi, ei kielimalli. Kuvitukset on piirretty tätä demoa varten. Lisää README.md:ssä.",
      welcome1: "Hei! Olen Pajakatu Raudan chat-avustaja. Etsin tuotteita ja vien ne ostoskoriin, ja vastaan nouto-, toimitus-, maksu-, palautus- ja aukiolokysymyksiin. Voit kirjoittaa myös englanniksi.",
      welcome2: "Huomaa: tämä on konseptidemo. Toimin sääntöpohjaisesti ilman tekoälymallia, ja tuotteet, hinnat ja käytännöt on keksitty. Reklamaatiot, hintaneuvottelut ja käyttöneuvonta ohjaan ihmiselle.",
      undo: "Kumoa", undone: "Kumottu", addToCart: "Lisää koriin", outOfStock: "Loppu",
      decQty: "Vähennä määrää: ", incQty: "Lisää määrää: ", cartAdd: "Lisää koriin: ",
      dec: "Vähennä: ", inc: "Lisää: ", remove: "Poista", removeLabel: "Poista korista: ",
      hint: "Voit myös kirjoittaa esimerkiksi ”laita ensimmäinen koriin”.",
      handoffTag: "Ohjataan ihmiselle", product: "Tuote", price: "Hinta", cartContents: "Ostoskorin sisältö",
      announce: function (n, t) { return "Korissa " + n + " kpl, yhteensä " + t + "."; },
      loadError: function (m) { return "Tietojen lataus epäonnistui (" + m + "). Avaa sivu palvelimen kautta, ei suoraan tiedostona: python -m http.server."; },
      quick: ["Onko teillä vasaraa?", "Laita 2 terassiruuvia koriin", "Tarvitsen 9 l sisämaalia", "Laita vasara ja mittanauha koriin", "Mikä on noutoaika?", "Näytä kori"]
    },
    en: {
      title: "Pajakatu Rauta: chat and cart (concept demo)",
      desc: "Concept demo: a hardware store chat assistant that searches products, puts them in the cart and answers common questions. All data is invented.",
      skip: "Skip to the message field", badgeStrong: "Concept demo.",
      badgeText: "Products, prices and policies are invented. No connection to a real store.",
      langLabel: "Kieli / Language", viewLabel: "View", tabChat: "Chat", tabCart: "Cart",
      chatLabel: "Chat", quickLabel: "Suggestions", composerLabel: "Write a message",
      placeholder: "E.g. add 2 decking screws to the cart", send: "Send",
      cartTitle: "Cart", reset: "Start over", cartEmpty: "The cart is empty. Ask the chat to add a product.",
      total: "Total", checkout: "Go to checkout",
      checkoutHint: "Checkout and payment are not implemented. Prices include VAT. The cart lives only in this tab's memory.",
      foot: "The chat is rule-based and uses no AI model. Cart changes are made by code, not by a language model. The illustrations were drawn for this demo. More in README.md.",
      welcome1: "Hi! I am the Pajakatu Rauta chat assistant. I search for products and put them in your cart, and I answer questions about pickup, delivery, payment, returns and opening hours. You can also write in Finnish.",
      welcome2: "Note: this is a concept demo. I am rule-based and use no AI model, and the products, prices and policies are invented. I pass complaints, price negotiation and usage advice to a person.",
      undo: "Undo", undone: "Undone", addToCart: "Add to cart", outOfStock: "Out of stock",
      decQty: "Decrease quantity: ", incQty: "Increase quantity: ", cartAdd: "Add to cart: ",
      dec: "Decrease: ", inc: "Increase: ", remove: "Remove", removeLabel: "Remove from cart: ",
      hint: "You can also write for example “add the first one”.",
      handoffTag: "Handed to a person", product: "Product", price: "Price", cartContents: "Cart contents",
      announce: function (n, t) { return n + " pcs in the cart, total " + t + "."; },
      loadError: function (m) { return "Loading the data failed (" + m + "). Open the page through a server, not directly as a file: python -m http.server."; },
      quick: ["Do you have a hammer?", "Add 2 decking screws to the cart", "I need 9 l interior paint", "Add a hammer and a tape measure", "How does pickup work?", "Show cart"]
    }
  };
  function T(lang) { return I18N[lang === "en" ? "en" : "fi"]; }

  var TINT = {
    kiinnitys: "#e7ecf1", tyokalut: "#f6ecd2", puutavara: "#f3e6d2", maalit: "#f6e1dc",
    piha: "#e1eedc", sahko: "#fbf2cc", lvi: "#dcebf4", koti: "#ece6f2"
  };

  /* ---------- apurit ---------- */

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "class") n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function getJson(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error(url + ": " + r.status);
      return r.json();
    });
  }
  function scrollDown() { log.scrollTop = log.scrollHeight; }
  function announce(text) { live.textContent = ""; setTimeout(function () { live.textContent = text; }, 30); }

  function save() {
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify(state.cart)); } catch (e) { /* ei haittaa */ }
  }
  function restore() {
    try {
      var raw = sessionStorage.getItem(STORE_KEY);
      if (!raw) return;
      JSON.parse(raw).forEach(function (l) {
        var p = engine.product(l.id);
        if (p && l.qty > 0) state.cart.push({ id: l.id, qty: Math.min(l.qty, engine.lineCap(p) || 0) });
      });
      state.cart = state.cart.filter(function (l) { return l.qty > 0; });
    } catch (e) { /* ei haittaa */ }
  }

  /* Kuvitus: oma SVG tai tuotteen img-kenttä (oma kuva, jonka käyttöoikeus on tarkistettu). */
  function thumb(p, size) {
    var box = el("span", { class: "thumb " + (size || ""), "aria-hidden": "true" });
    box.style.background = TINT[p.cat] || "#eee";
    function drawSvg() { box.innerHTML = window.RautaIcons.svg(p.icon); }
    if (p.img) {
      var im = el("img", { src: p.img, alt: "", loading: "lazy" });
      im.addEventListener("error", drawSvg);
      box.appendChild(im);
    } else drawSvg();
    return box;
  }

  /* ---------- viestit ---------- */

  function addMsg(cls, node) {
    var wrap = el("div", { class: "msg " + cls }, [node]);
    log.appendChild(wrap);
    scrollDown();
    return wrap;
  }
  function bubble(text, lang) {
    var b = el("div", { class: "bubble", text: text });
    if (lang) b.setAttribute("lang", lang);
    return b;
  }

  function userMsg(text) { userCount++; addMsg("user", bubble(text)); }

  function botText(text, undoSeq, lang) {
    var wrap = addMsg("bot", bubble(text, lang));
    if (undoSeq) {
      var btn = el("button", { type: "button", class: "undo", text: T(lang).undo });
      btn.dataset.seq = undoSeq;
      btn.dataset.lang = lang || ui;
      btn.addEventListener("click", function () { doUndo(Number(btn.dataset.seq), btn); });
      undoButtons.push(btn);
      wrap.appendChild(el("div", { class: "undo-row" }, [btn]));
    }
  }

  function handoffMsg(o) {
    var b = el("div", { class: "bubble", lang: o.lang }, [
      el("span", { class: "tag", text: T(o.lang).handoffTag + ": " + o.ownerLabel }),
      el("div", { text: o.text })
    ]);
    addMsg("bot handoff", b);
  }

  function chipsMsg(o) {
    var box = el("div", { class: "chips" });
    o.options.forEach(function (opt) {
      var c = el("button", { type: "button", class: "chip", text: opt.label });
      c.addEventListener("click", function () { send(opt.text); });
      box.appendChild(c);
    });
    addMsg("bot wide", box);
  }

  function inlineCart(lang) {
    if (!state.cart.length) return;
    var X = T(lang), t = engine.cartTotals(state, lang);
    var tbody = el("tbody");
    state.cart.forEach(function (l) {
      var p = engine.product(l.id);
      tbody.appendChild(el("tr", {}, [
        el("td", { text: l.qty + " × " + engine.pname(p, lang) }),
        el("td", { text: engine.eur(p.price * l.qty, lang) })
      ]));
    });
    tbody.appendChild(el("tr", {}, [el("td", { text: X.total }), el("td", { text: t.text })]));
    var table = el("table", { class: "mini", lang: lang }, [
      el("caption", { class: "sr", text: X.cartContents }),
      el("thead", { class: "sr" }, [el("tr", {}, [el("th", { scope: "col", text: X.product }), el("th", { scope: "col", text: X.price })])]),
      tbody
    ]);
    addMsg("bot wide", table);
  }

  function productCard(id, startQty, lang) {
    var X = T(lang), p = engine.product(id), info = engine.stockInfo(p, lang), name = engine.pname(p, lang);
    var cap = Math.max(1, engine.lineCap(p));
    var qty = Math.min(Math.max(1, startQty || 1), cap);
    var out = el("output", { text: String(qty), "aria-live": "off" });
    var minus = el("button", { type: "button", "aria-label": X.decQty + name, text: "−" });
    var plus = el("button", { type: "button", "aria-label": X.incQty + name, text: "+" });
    var add = el("button", { type: "button", class: "add", "aria-label": X.cartAdd + name });
    var unavailable = info.level === "out";

    function paint() {
      out.textContent = String(qty);
      minus.disabled = unavailable || qty <= 1;
      plus.disabled = unavailable || qty >= cap;
      add.textContent = unavailable ? X.outOfStock : X.addToCart;
      add.disabled = unavailable;
    }
    minus.addEventListener("click", function () { qty--; paint(); });
    plus.addEventListener("click", function () { qty++; paint(); });
    add.addEventListener("click", function () {
      userMsg(X.cartAdd + qty + " × " + name);
      apply(engine.addToCart(state, id, qty, lang));
    });
    paint();

    return el("article", { class: "card", lang: lang }, [
      el("div", { class: "card-head" }, [
        thumb(p),
        el("div", {}, [el("h3", { text: name }), el("div", { class: "sku", text: p.id })])
      ]),
      el("div", { class: "price" }, [document.createTextNode(engine.eur(p.price, lang) + " "), el("small", { text: "/ " + engine.punit(p, lang) })]),
      el("span", { class: "stock " + info.level, text: info.text }),
      el("div", { class: "row" }, [el("div", { class: "stepper" }, [minus, out, plus]), add])
    ]);
  }

  function cardsMsg(o) {
    var grid = el("div", { class: "cards" });
    o.ids.forEach(function (id) { grid.appendChild(productCard(id, o.qty, o.lang)); });
    var box = el("div", {}, [grid]);
    if (o.hint) box.appendChild(el("p", { class: "hint", lang: o.lang, text: T(o.lang).hint }));
    addMsg("bot wide", box);
  }

  function render(out) {
    out.forEach(function (o) {
      if (o.kind === "text") botText(o.text, o.undo, o.lang);
      else if (o.kind === "handoff") handoffMsg(o);
      else if (o.kind === "cards") cardsMsg(o);
      else if (o.kind === "chips") chipsMsg(o);
      else if (o.kind === "cart") inlineCart(o.lang);
    });
  }

  /* ---------- toiminnot ---------- */

  function apply(r) {
    state = r.state;
    save();
    render(r.out);
    paintCart();
    refreshUndo();
  }

  function send(text) {
    text = String(text || "").trim();
    if (!text) return;
    userMsg(text);
    apply(engine.reply(state, text, { lang: ui }));
  }

  function doUndo(seq, btn) {
    var lang = btn ? btn.dataset.lang : ui;
    var r = engine.undo(state, seq, lang);
    state = r.state;
    save();
    if (btn) { btn.textContent = T(lang).undone; btn.disabled = true; }
    render(r.out);
    paintCart();
    refreshUndo();
  }

  function refreshUndo() {
    undoButtons.forEach(function (b) {
      if (b.disabled) return;
      if (!state.undo || Number(b.dataset.seq) !== state.undo.seq) b.disabled = true;
    });
  }

  /* ---------- ostoskoripaneeli (käyttöliittymän kielellä) ---------- */

  var noteTimer = null;
  function showNote(text, seq) {
    var note = document.getElementById("cartNote");
    note.textContent = "";
    note.appendChild(el("span", { text: text }));
    if (seq) {
      var b = el("button", { type: "button", class: "undo", text: T(ui).undo });
      b.addEventListener("click", function () { doUndo(seq); note.hidden = true; });
      note.appendChild(b);
    }
    note.hidden = false;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(function () { note.hidden = true; }, 10000);
  }

  function panelChange(r, withNote) {
    state = r.state;
    save();
    paintCart();
    refreshUndo();
    if (withNote && r.out[0]) showNote(r.out[0].text, r.out[0].undo);
  }

  function paintCart(silent) {
    var X = T(ui), ul = document.getElementById("cartLines");
    var t = engine.cartTotals(state, ui);
    ul.textContent = "";
    state.cart.forEach(function (l) {
      var p = engine.product(l.id), cap = engine.lineCap(p), info = engine.stockInfo(p, ui), name = engine.pname(p, ui);
      var minus = el("button", { type: "button", "aria-label": X.dec + name, text: "−" });
      var plus = el("button", { type: "button", "aria-label": X.inc + name, text: "+" });
      plus.disabled = l.qty >= cap;
      minus.addEventListener("click", function () { panelChange(engine.setQty(state, l.id, l.qty - 1, ui), l.qty - 1 < 1); });
      plus.addEventListener("click", function () { panelChange(engine.setQty(state, l.id, l.qty + 1, ui), false); });
      var rm = el("button", { type: "button", class: "rm", "aria-label": X.removeLabel + name, text: X.remove });
      rm.addEventListener("click", function () { panelChange(engine.removeFromCart(state, l.id, ui), true); });
      var li = el("li", { class: "line" }, [
        thumb(p, "sm"),
        el("div", { class: "n", text: name }),
        el("div", { class: "sum", text: engine.eur(p.price * l.qty, ui) }),
        info.level === "order" ? el("span", { class: "tag", text: info.text }) : null,
        el("div", { class: "ctl" }, [
          el("div", { class: "stepper" }, [minus, el("output", { text: String(l.qty) }), plus]),
          el("span", { class: "unit", text: engine.eur(p.price, ui) + " / " + engine.punit(p, ui) }),
          rm
        ])
      ]);
      ul.appendChild(li);
    });
    document.getElementById("cartEmpty").hidden = state.cart.length > 0;
    document.getElementById("cartTotal").hidden = state.cart.length === 0;
    document.getElementById("cartSum").textContent = t.text;
    document.getElementById("tabCount").textContent = String(t.count);
    if (!silent) announce(X.announce(t.count, t.text));
  }

  /* ---------- kieli ---------- */

  function applyStaticText() {
    var X = T(ui);
    document.documentElement.setAttribute("lang", ui);
    document.title = X.title;
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", X.desc);
    document.querySelectorAll("[data-i18n]").forEach(function (n) { n.textContent = X[n.getAttribute("data-i18n")]; });
    document.querySelectorAll("[data-i18n-attr]").forEach(function (n) {
      n.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var kv = pair.split(":");
        n.setAttribute(kv[0], X[kv[1]]);
      });
    });
    document.getElementById("langFi").setAttribute("aria-pressed", String(ui === "fi"));
    document.getElementById("langEn").setAttribute("aria-pressed", String(ui === "en"));
  }

  function paintQuick() {
    var q = document.getElementById("quick");
    q.textContent = "";
    T(ui).quick.forEach(function (t) {
      var c = el("button", { type: "button", class: "chip", text: t });
      c.addEventListener("click", function () { send(t); input.focus(); });
      q.appendChild(c);
    });
  }

  function welcome() {
    botText(T(ui).welcome1, null, ui);
    botText(T(ui).welcome2, null, ui);
  }

  function setLang(l, initial) {
    ui = l === "en" ? "en" : "fi";
    try { sessionStorage.setItem(LANG_KEY, ui); } catch (e) { /* ei haittaa */ }
    applyStaticText();
    if (!engine) return;
    paintQuick();
    paintCart(true);
    // Jos keskustelua ei ole aloitettu, tervehdys vaihtuu kielen mukana. Muuten vanhat viestit pysyvät ennallaan.
    if (!initial && userCount === 0) { log.textContent = ""; undoButtons = []; welcome(); }
  }

  function reset() {
    log.textContent = "";
    undoButtons = [];
    userCount = 0;
    state = engine.newState();
    save();
    welcome();
    paintCart();
  }

  function setView(v) {
    document.getElementById("app").dataset.view = v;
    document.getElementById("tabChat").setAttribute("aria-pressed", String(v === "chat"));
    document.getElementById("tabCart").setAttribute("aria-pressed", String(v === "cart"));
  }

  function initialLang() {
    try {
      var s = sessionStorage.getItem(LANG_KEY);
      if (s === "fi" || s === "en") return s;
    } catch (e) { /* ei haittaa */ }
    var nav = (navigator.language || "fi").toLowerCase();
    return nav.indexOf("fi") === 0 ? "fi" : "en";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var t = input.value;
    input.value = "";
    send(t);
  });
  document.getElementById("reset").addEventListener("click", reset);
  document.getElementById("tabChat").addEventListener("click", function () { setView("chat"); });
  document.getElementById("tabCart").addEventListener("click", function () { setView("cart"); });
  document.getElementById("langFi").addEventListener("click", function () { setLang("fi"); });
  document.getElementById("langEn").addEventListener("click", function () { setLang("en"); });

  ui = initialLang();
  applyStaticText();

  Promise.all([getJson("data/products.json"), getJson("data/faq.json")]).then(function (d) {
    engine = window.RautaEngine.create(d[0], d[1]);
    state = engine.newState();
    restore();
    paintQuick();
    welcome();
    paintCart(true);
  }).catch(function (err) {
    log.appendChild(el("div", { class: "msg bot" }, [bubble(T(ui).loadError(err.message))]));
  });
})();
