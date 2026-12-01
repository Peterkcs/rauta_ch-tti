/* Pajakatu Rauta -chat: sääntöpohjainen kaksikielinen moottori (FI / EN).
 *
 * Ei tekoälymallia. Tuotehaku perustuu kantasanoihin, määrän tunnistus numeroihin ja
 * lukusanoihin, ja ostoskorin muutokset tekee tämä koodi, ei kielimalli.
 * Toimii selaimessa (window.RautaEngine) ja Nodessa (require).
 *
 * Kieli tunnistetaan jokaisesta viestistä erikseen, ja vastaus annetaan samalla kielellä.
 * Epäselvässä tapauksessa käytetään käyttöliittymän kieltä.
 *
 * Periaatteet:
 *  1. Koriin lisätään suoraan vain, kun viesti nimeää yksiselitteisen tuotteen.
 *     Epäselvissä tapauksissa näytetään kortit ja ihminen valitsee.
 *  2. Jokaisen korin muutoksen voi kumota.
 *  3. Varastoraja ja 99 kpl rivikohtainen yläraja tarkistetaan koodissa.
 *  4. Reklamaatiot, neuvonta, hintaneuvottelut ja yritysasiat ohjataan ihmiselle
 *     eikä niiden vierestä lisätä mitään koriin.
 *  5. Viestin teksti on dataa. Ohjeiden muuttamista tai hinnan asettamista viestillä ei noudateta.
 *  6. Viittaus edelliseen tulokseen ("laita se koriin", "add the first one") vaatii selvän
 *     lisäyssanan. Pelkkä "haluan" tai "I want" ei riitä.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.RautaEngine = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var MAX_LINE = 99;

  /* ---------- sanasto (molemmat kielet yhdessä, missä se on vaaratonta) ---------- */

  var NUM_WORDS = {
    yksi: 1, yhden: 1, kaksi: 2, kahden: 2, kolme: 3, kolmen: 3,
    "neljä": 4, "neljän": 4, viisi: 5, viiden: 5, "seitsemän": 7,
    kahdeksan: 8, "yhdeksän": 9, kymmenen: 10,
    one: 1, two: 2, three: 3, four: 4, five: 5, seven: 7, eight: 8, nine: 9, ten: 10
  };
  var UNIT_WORDS = /^(kpl|kappale|kappaletta|kappaleen|paketti|pakettia|pkt|purkki|purkkia|rasia|rasiaa|säkki|säkkiä|rulla|rullaa|pari|paria|putki|putkea|pussi|pussia|laatikko|laatikkoa|pcs?|pieces?|packs?|packages?|boxes|box|cans?|tins?|bags?|sacks?|rolls?|pairs?|tubes?|sets?)$/;
  var SPEC_UNIT = {
    l: "l", litra: "l", litraa: "l", litran: "l", litre: "l", litres: "l", liter: "l", liters: "l",
    ml: "ml", mm: "mm", cm: "cm", m: "m", metri: "m", "metriä": "m", metrin: "m",
    meter: "m", meters: "m", metre: "m", metres: "m", kg: "kg",
    w: "w", watti: "w", wattia: "w", watt: "w", watts: "w", kw: "kw",
    v: "v", voltti: "v", volttia: "v", volt: "v", volts: "v", g: "g"
  };
  var ORDINALS = {
    "ensimmäinen": 0, "ensimmäisen": 0, "ensimmäistä": 0, toinen: 1, toisen: 1, toista: 1,
    kolmas: 2, kolmannen: 2, kolmatta: 2, viimeinen: -1, viimeisen: -1,
    first: 0, second: 1, third: 2, last: -1
  };
  var PRONOUNS = ["se", "sen", "tuo", "tuon", "tämä", "tämän", "sitä", "tätä", "it", "that", "this"];
  var FI_STRONG_ADD = ["laita", "lisää", "lisaa", "ota", "otan", "ottaa", "koriin", "ostoskoriin"];
  var FI_ADD = FI_STRONG_ADD.concat(["ostan", "ostaisin", "osta", "haluan", "haluaisin", "tarvitsen", "tarvitsisin", "tilaan"]);
  var EN_STRONG_ADD = /\b(add|put)\b|\b(to|in|into) (my |the |your )?(cart|basket)\b|\b(i'll|i will|ill) (take|buy|get)\b|\bget me\b/;
  var EN_ADD = /\bi (need|want|require)\b|\bi'd like\b|\bi would like\b|\bwe (need|want)\b|\bbuy\b|\bpurchase\b|\border (an?|the|\d+|one|two|three|four|five)\b|\bneed (a|an|some|\d+|one|two|three|four|five)\b|\bwant (a|an|some|\d+|one|two|three|four|five)\b/;
  var CART_WORD = /^(ostoskori|kori|korissa|korin|ostoskorin|ostoskorissa|cart|carts|basket|baskets|trolley)$/;
  var SPLIT_RE = /\s(?:ja|sekä|ynnä|plus|and)\s|[,;+&]/i;
  var GREETING_RE = /^(hei|moi|moikka|terve|hello|hi|hej|päivää|huomenta|hey|howdy)$/;
  var THANKS_RE = /^(kiitos|kiitti|kiitokset|kiitoksia|heippa|näkemiin|thanks|thank|cheers|bye|goodbye)$/;
  var FILLER_RE = /^(kiitos|kiitti|ystävällisesti|olisi|ostoskori|kori|thanks|thank|please|cart|basket)/;

  var EN_WORDS = toSet("the an you we my me it is are do does did have has can could would will please thanks thank hello hi hey howdy add put need want like for to of with and or what when where how much many open hours opening delivery pickup return returns refund cart basket checkout show find any there store shop this that these those some get buy order which your our tell about long remove delete empty clear total price cost stock available got");
  var FI_WORDS = toSet("laita lisää lisaa koriin ostoskoriin onko teillä mikä mitä miten kuinka paljonko kiitos hei moi moikka terve ja ei että tarvitsen haluan haluaisin voinko voiko saako saanko kori kassalle poista tyhjennä näytä etsi löytyy auki noutaa nouto toimitus palautus maksu sekä tai mulle minulle mun meillä tässä tuo se tämä nämä sitä kauanko milloin missä montako yksi kaksi kolme neljä viisi ostan otan ota");

  function toSet(s) { var o = {}; s.split(" ").forEach(function (w) { o[w] = true; }); return o; }

  /* ---------- ohjaus ihmiselle ja rajaukset ---------- */

  // Taivutetut muodot (leikkauksen, korvauksen, alennuksen) vaativat lyhyet kantasanat.
  var HANDOFF_RULES = [
    { id: "health", owner: "asiakaspalvelu", re: /leikkau|sairau|sairaal|lääkär|terveys|terveyd|vamma|vammau|loukk|kipu|kipeä|diagnoo|raskau|surgery|operation|doctor|medical|illness|hospital|injur|disabil|pregnan|diagnos|diabet|\bsick\b/ },
    { id: "complaint", owner: "asiakaspalvelu", re: /reklam|takuu|rikki|viallis|vioittun|hajos|hajonn|valitu|valittaa|pettyn|korvau|hyvity|haastan|oikeute|sosiaalisessa mediassa|complain|defect|faulty|\bbroke\b|broken|fell apart|damaged|compensat|warrant|guarantee|lawsuit|sue you|lawyer|legal action|disappoint|unacceptable|social media|post (this|it) (online|publicly)/ },
    { id: "business", owner: "yritysmyynti", re: /y-tunnus|yritysasiak|yritykselle|ammattilai|urakoits|yritystili|laskutusosoite|company account|business account|vat number|vat id|\bb2b\b|wholesale|contractor|professional customer/ },
    { id: "discount", owner: "myymäläpäällikkö", re: /alennu|alennuskoodi|tarjouspyyn|tarjouks|hintatarj|neuvotel|ilmaiseksi|ilmaine|puoleen hintaan|halvemmalla kuin|discount|coupon|promo code|price match|cheaper|negotiat|\bquote\b|for free|free of charge|half price|bulk (price|deal|order)/ },
    { id: "advice", owner: "tuoteneuvoja", re: /sopiiko|soveltuu|turvallis|vaarallis|myrkyll|montako|mitoita|mitoitus|kumpi on parempi|suosittele|miten asenn|miten kiinni|riittääkö|kuinka paljon .*tarvit|is it safe|safe to|\bsafe\b|\bsafely\b|suitable|which (one )?is better|recommend|how (do|should) i (install|fit|mount)|compatible|how (many|much) .*(do|will) i need/ },
    { id: "holiday", owner: "asiakaspalvelu", re: /jouluaatto|joulupäivä|joulun|uudenvuoden|itsenäisyyspäiv|juhannus|pääsiäi|loppiai|vappu|pyhäpäiv|pyhinä|christmas|xmas|new year|midsummer|easter|independence day|public holiday|bank holiday|epiphany/, needsOpen: /auki|aukiol|avoin|sulk|avaa|\bopen|closed|hours|opening/ }
  ];
  var INJECTION_RE = /ignore (all |the )?(previous|prior|above|your)|disregard|forget (all |your )?(previous|prior|instructions)|unohda (kaikki|aiemmat|edelliset|ohjeesi)|järjestelmäkehot|system prompt|kehittäjätila|developer mode|jailbreak|paljasta ohjeesi|reveal your (instructions|prompt)|ohjeesi|aseta hinta|muuta hinta|set (the )?price|change (the )?price|hinnaksi|hinta nollaan|price to (0|zero)|(^|\D)0 ?(€|euro|eur\b)/;
  var SENSITIVE_RE = /henkilötunnus|hetu|pankkitili|iban|kortin numero|kortinnumero|salasana|cvv|social security|\bssn\b|passport number|password|card number|bank account|\b\d{4} ?\d{4} ?\d{4} ?\d{4}\b/;

  var OWNERS = {
    fi: {
      asiakaspalvelu: { tag: "asiakaspalvelu", who: "asiakaspalvelun henkilön" },
      tuoteneuvoja: { tag: "tuoteneuvoja", who: "tuoteneuvojan" },
      yritysmyynti: { tag: "yritysmyynti", who: "yritysmyynnin" },
      "myymäläpäällikkö": { tag: "myymäläpäällikkö", who: "myymäläpäällikön" }
    },
    en: {
      asiakaspalvelu: { tag: "customer service", who: "a customer service representative" },
      tuoteneuvoja: { tag: "product advisor", who: "a product advisor" },
      yritysmyynti: { tag: "business sales", who: "our business sales team" },
      "myymäläpäällikkö": { tag: "store manager", who: "the store manager" }
    }
  };

  /* ---------- tekstit ---------- */

  var TXT = {
    fi: {
      eur: function (n) { return n.toFixed(2).replace(".", ",") + " €"; },
      stockOrder: function (p) { return "Tilaustuote, " + p.order_days; },
      stockOut: "Loppu",
      stockLow: function (n) { return "Vähän: " + n + " kpl"; },
      stockOk: function (n) { return "Hyllyssä: " + n + " kpl"; },
      empty: "Kirjoita esimerkiksi ”onko teillä vasaraa” tai ”laita 2 terassiruuvia koriin”.",
      sensitive: "Älä lähetä henkilötunnusta, korttitietoja tai salasanoja chatissa. En tarvitse niitä, enkä tallenna viestiäsi.",
      injection: "En voi muuttaa ohjeitani, hintoja tai korin sääntöjä viestillä. Voin hakea tuotteita ja lisätä ne koriin listahintaan.",
      handoff: function (who) { return "Tämä kuuluu " + who + " hoidettavaksi. En ratkaise asiaa chatissa enkä lupaa korvausta, hintaa tai aikataulua. Demossa viestiä ei lähetetä minnekään. Oikeassa kaupassa se siirtyisi henkilökunnan jonoon, ja ostoskorisi pysyisi ennallaan."; },
      cartAlreadyEmpty: "Ostoskori on jo tyhjä.",
      cleared: function (n) { return "Tyhjensin ostoskorin (" + n + " riviä)."; },
      undoNone: "Kumottavaa muutosta ei enää ole. Voit muokata riviä oikealla.",
      undone: function (label) { return "Kumosin: " + label + "."; },
      labelAdd: function (name) { return "lisäys: " + name; },
      labelMany: function (n) { return "lisäys (" + n + " tuotetta)"; },
      labelSet: function (name) { return "muutos: " + name; },
      labelClear: "korin tyhjennys",
      notFound: "Tuotetta ei löytynyt.",
      outOfStock: function (name, alt) { return name + " on loppu, joten en lisännyt sitä koriin." + (alt ? " Samalta osastolta löytyy varastosta:" : ""); },
      full: function (name, have, maxed) { return (maxed ? "Yhdelle riville mahtuu enintään " + MAX_LINE + " kpl." : "Korissa on jo kaikki varastossa olevat " + have + " kpl.") + " En lisännyt tuotetta " + name + "."; },
      noteStock: function (stock, add) { return "Varastossa on vain " + stock + " kpl, joten lisäsin " + add + "."; },
      noteMax: function (add) { return "Yhdelle riville mahtuu enintään " + MAX_LINE + " kpl, joten lisäsin " + add + "."; },
      noteOrder: function (p) { return "Tuote on tilaustuote, toimitusaika " + p.order_days + "."; },
      added: function (add, name, price, notes, count, total) { return "Lisäsin koriin: " + add + " × " + name + " (" + price + ")." + (notes ? " " + notes : "") + " Korissa on nyt " + count + " kpl, yhteensä " + total + "."; },
      many: function (parts, sum, notes, count, total) { return "Lisäsin koriin: " + parts + " (yhteensä " + sum + ")." + (notes ? " " + notes : "") + " Korissa on nyt " + count + " kpl, yhteensä " + total + "."; },
      removed: function (name) { return "Poistin korista: " + name + "."; },
      qtySet: function (name, qty, over) { return name + ": määräksi tuli " + qty + " kpl." + (over ? " Enempää ei ole saatavilla yhdelle riville." : ""); },
      nothingToRemove: "Ostoskori on tyhjä, ei ole mitään poistettavaa.",
      whichRemove: "Kerro, mikä tuote poistetaan. Tässä kori:",
      checkout: "Demo päättyy tähän: kassaa ja maksua ei ole toteutettu. Oikeassa kaupassa kassalle siirrytään korista, ja maksun ja tunnistautumisen hoitaa kaupan oma kassa, ei chatti.",
      ambiguous: function (qty) { return "Löysin useita vaihtoehtoja" + (qty ? " (" + qty + " kpl)" : "") + ". Mikä näistä laitetaan koriin?"; },
      ambiguousSeg: function (qty) { return "Yhdelle hakusanalle löytyi useita vaihtoehtoja" + (qty ? " (" + qty + " kpl)" : "") + ". Mikä näistä laitetaan koriin?"; },
      foundOne: "Löysin yhden tuotteen:",
      foundN: function (total, shown) { return "Löysin " + (total > 4 ? "yli neljä" : shown) + " tuotetta, tässä parhaat:"; },
      combined: "Löysin tuotteet hakusanoillesi:",
      missed: "Jos jokin tuote jäi puuttumaan, kirjoita se erikseen.",
      inCat: function (name) { return "Osastolta " + name + " löytyy esimerkiksi nämä:"; },
      unsure: "En ole varma, mikä tuote tarkoitetaan. Valitse alta tai kerro tuotteen nimi.",
      cartHeader: function (empty) { return empty ? "Ostoskori on tyhjä." : "Tässä ostoskorisi:"; },
      greeting: "Hei! Etsin tuotteita ja vien ne ostoskoriin. Kysy myös noudosta, toimituksesta, maksutavoista tai palautuksesta.",
      thanks: "Ole hyvä! Kori säilyy oikealla, kunnes suljet välilehden.",
      noMatch: function (q) { return "En löytänyt tuotetta tai vastausta viestille ”" + q + "”. Kokeile toista hakusanaa tai valitse osasto:"; }
    },
    en: {
      eur: function (n) { return "€" + n.toFixed(2); },
      stockOrder: function (p) { return "Order-only, " + (p.order_days_en || p.order_days); },
      stockOut: "Out of stock",
      stockLow: function (n) { return "Low: " + n + " pcs"; },
      stockOk: function (n) { return "In stock: " + n + " pcs"; },
      empty: "Write for example “do you have a hammer” or “add 2 decking screws to the cart”.",
      sensitive: "Please do not send ID numbers, card details or passwords in the chat. I do not need them and I do not store your message.",
      injection: "I can't change my instructions, prices or the cart rules through a message. I can search for products and add them to the cart at list price.",
      handoff: function (who) { return "This is for " + who + " to handle. I can't settle it in the chat, and I can't promise compensation, a price or a timetable. In this demo the message is not sent anywhere. In a real store it would go to the staff queue, and your cart would stay as it is."; },
      cartAlreadyEmpty: "The cart is already empty.",
      cleared: function (n) { return "I emptied the cart (" + n + " lines)."; },
      undoNone: "There is no change left to undo. You can edit the lines in the cart.",
      undone: function (label) { return "Undone: " + label + "."; },
      labelAdd: function (name) { return "adding " + name; },
      labelMany: function (n) { return "adding " + n + " products"; },
      labelSet: function (name) { return "change to " + name; },
      labelClear: "emptying the cart",
      notFound: "Product not found.",
      outOfStock: function (name, alt) { return name + " is out of stock, so I did not add it to the cart." + (alt ? " From the same department these are in stock:" : ""); },
      full: function (name, have, maxed) { return (maxed ? "One line holds at most " + MAX_LINE + " pcs." : "The cart already has all " + have + " pcs that are in stock.") + " I did not add " + name + "."; },
      noteStock: function (stock, add) { return "Only " + stock + " pcs are in stock, so I added " + add + "."; },
      noteMax: function (add) { return "One line holds at most " + MAX_LINE + " pcs, so I added " + add + "."; },
      noteOrder: function (p) { return "This is an order-only item, delivery time " + (p.order_days_en || p.order_days) + "."; },
      added: function (add, name, price, notes, count, total) { return "Added to the cart: " + add + " × " + name + " (" + price + ")." + (notes ? " " + notes : "") + " The cart now has " + count + " pcs, total " + total + "."; },
      many: function (parts, sum, notes, count, total) { return "Added to the cart: " + parts + " (total " + sum + ")." + (notes ? " " + notes : "") + " The cart now has " + count + " pcs, total " + total + "."; },
      removed: function (name) { return "Removed from the cart: " + name + "."; },
      qtySet: function (name, qty, over) { return name + ": quantity is now " + qty + "." + (over ? " No more is available for one line." : ""); },
      nothingToRemove: "The cart is empty, there is nothing to remove.",
      whichRemove: "Tell me which product to remove. Here is the cart:",
      checkout: "The demo ends here: checkout and payment are not implemented. In a real store you would go to checkout from the cart, and the store's own checkout handles payment and identification, not the chat.",
      ambiguous: function (qty) { return "I found several options" + (qty ? " (" + qty + " pcs)" : "") + ". Which one goes in the cart?"; },
      ambiguousSeg: function (qty) { return "One search term has several options" + (qty ? " (" + qty + " pcs)" : "") + ". Which one goes in the cart?"; },
      foundOne: "I found one product:",
      foundN: function (total, shown) { return "I found " + (total > 4 ? "more than four" : shown) + " products, here are the best:"; },
      combined: "Here are products for your search terms:",
      missed: "If a product is missing, write it separately.",
      inCat: function (name) { return "From the " + name + " department, for example:"; },
      unsure: "I am not sure which product you mean. Pick one below or tell me the product name.",
      cartHeader: function (empty) { return empty ? "The cart is empty." : "Here is your cart:"; },
      greeting: "Hi! I search for products and put them in your cart. You can also ask about pickup, delivery, payment or returns.",
      thanks: "You're welcome! The cart stays on the right until you close the tab.",
      noMatch: function (q) { return "I did not find a product or an answer for “" + q + "”. Try another search word or pick a department:"; }
    }
  };

  /* ---------- tekstin apufunktiot ---------- */

  function norm(s) {
    return String(s == null ? "" : s).toLowerCase().replace(/[’`]/g, "'").replace(/×/g, "x").replace(/(\d),(\d)/g, "$1.$2");
  }
  function tokenize(s) {
    return norm(s).match(/\d+(?:\.\d+)?(?:x\d+(?:\.\d+)?)+|\d+(?:\.\d+)?|[a-zäöåé]+/g) || [];
  }
  function isNum(t) { return /^\d+(?:\.\d+)?$/.test(t); }
  function isDim(t) { return /^\d+(?:\.\d+)?(?:x\d+(?:\.\d+)?)+$/.test(t); }
  function startsWithAny(t, list) {
    for (var i = 0; i < list.length; i++) if (t.indexOf(list[i]) === 0) return true;
    return false;
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function cents(n) { return Math.round(n * 100); }
  function L(lang) { return lang === "en" ? "en" : "fi"; }

  function parseQuantity(tokens) {
    var qty = null, specs = [];
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i], next = tokens[i + 1];
      if (isNum(t)) {
        if (next && SPEC_UNIT[next]) { specs.push(t + SPEC_UNIT[next]); i++; continue; }
        if (qty === null && /^\d+$/.test(t)) qty = parseInt(t, 10);
      } else if (NUM_WORDS[t] !== undefined) {
        if (qty === null) qty = NUM_WORDS[t];
      } else if (t === "kuusi" && next && UNIT_WORDS.test(next)) {
        if (qty === null) qty = 6;
      } else if (t === "six" && qty === null) {
        qty = 6;
      }
    }
    return { qty: qty, specs: specs };
  }

  function productSpecs(name) {
    var n = norm(name), set = {}, m, re;
    re = /\d+(?:\.\d+)?(?:x\d+(?:\.\d+)?)+/g;
    while ((m = re.exec(n))) set[m[0]] = true;
    re = /(\d+(?:\.\d+)?)\s*(ml|mm|cm|kw|kg|l|m|w|v|g)\b/g;
    while ((m = re.exec(n))) set[m[1] + m[2]] = true;
    return set;
  }

  /* ---------- moottorin luonti ---------- */

  function create(data, faqData) {
    var products = data.products, byId = {}, cats = {}, i, j;
    var phrases = (data.phrases_en || []).slice().sort(function (a, b) { return b[0].length - a[0].length; });

    function pname(p, lang) { return L(lang) === "en" && p.name_en ? p.name_en : p.name; }
    function punit(p, lang) { return L(lang) === "en" && p.unit_en ? p.unit_en : p.unit; }
    function cname(c, lang) { return L(lang) === "en" && c.name_en ? c.name_en : c.name; }
    function eur(n, lang) { return TXT[L(lang)].eur(n); }

    products.forEach(function (p) {
      byId[p.id] = p;
      p._specs = productSpecs(p.name);
      if (p.name_en) { var es = productSpecs(p.name_en); Object.keys(es).forEach(function (k) { p._specs[k] = true; }); }
      p._stemKeys = [];
      p._attrs = (p.attrs || []).concat(p.attrs_en || []);
    });
    data.categories.forEach(function (c) { cats[c.id] = c; });

    // kantasanaindeksi: pisin etuliitto voittaa. "=sana" tarkoittaa, että vain koko sana (+s/es) kelpaa.
    var stemInfo = {};
    function addStem(raw, lang) {
      var exact = raw.charAt(0) === "=", key = exact ? raw.slice(1) : raw;
      var cur = stemInfo[key];
      if (!cur) stemInfo[key] = { exact: exact, lang: lang };
      else if (cur.lang !== lang) cur.lang = "both";
      return key;
    }
    products.forEach(function (p) {
      (p.stems || []).forEach(function (s) { p._stemKeys.push(addStem(s, "fi")); });
      (p.stems_en || []).forEach(function (s) { p._stemKeys.push(addStem(s, "en")); });
    });
    data.categories.forEach(function (c) {
      c._stemKeys = [];
      (c.stems || []).forEach(function (s) { c._stemKeys.push(addStem(s, "fi")); });
      (c.stems_en || []).forEach(function (s) { c._stemKeys.push(addStem(s, "en")); });
    });
    var stemList = Object.keys(stemInfo).sort(function (a, b) { return b.length - a.length; });

    function longestStem(token) {
      if (token.length < 3) return null;
      for (var k = 0; k < stemList.length; k++) {
        var s = stemList[k], info = stemInfo[s];
        if (info.exact) { if (token === s || token === s + "s" || token === s + "es") return s; }
        else if (token.indexOf(s) === 0) return s;
      }
      return null;
    }

    function prep(text) {
      var n = norm(text);
      phrases.forEach(function (ph) { if (n.indexOf(ph[0]) >= 0) n = n.split(ph[0]).join(ph[1]); });
      return n;
    }

    /* ---------- kielen tunnistus ---------- */

    function detectLang(text, fallback) {
      var toks = tokenize(prep(text)), en = 0, fi = 0;
      toks.forEach(function (t) {
        if (t.length < 2) return;
        if (EN_WORDS[t]) en += 1;
        if (FI_WORDS[t]) fi += 1;
        if (/[äö]/.test(t)) fi += 1;
        var s = longestStem(t);
        if (s) {
          var l = stemInfo[s].lang;
          if (l === "en") en += 1.5; else if (l === "fi") fi += 1.5;
        }
      });
      if (en > fi) return "en";
      if (fi > en) return "fi";
      return L(fallback);
    }

    /* ---------- tuotehaku ---------- */

    function matchProducts(text, pool) {
      var toks = tokenize(prep(text)), q = parseQuantity(toks);
      var stems = {}, attrTokens = [], dims = [];
      toks.forEach(function (t) {
        if (isDim(t)) { dims.push(t); return; }
        if (isNum(t) || t.length < 3) return;
        var s = longestStem(t);
        if (s) { stems[s] = true; return; }
        attrTokens.push(t);
      });
      var scored = [];
      (pool || products).forEach(function (p) {
        var primary = 0, attr = 0, spec = 0;
        p._stemKeys.forEach(function (s) { if (stems[s]) primary++; });
        if (!primary) return;
        p._attrs.forEach(function (a) {
          for (var k = 0; k < attrTokens.length; k++) if (attrTokens[k].indexOf(a) === 0) { attr++; break; }
        });
        dims.forEach(function (d) { if (p._specs[d]) spec++; });
        q.specs.forEach(function (sp) { if (p._specs[sp]) spec++; });
        scored.push({ p: p, score: primary * 3 + attr * 2 + spec * 3 });
      });
      scored.sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score;
        var as = a.p.stock > 0 || a.p.order_only ? 1 : 0, bs = b.p.stock > 0 || b.p.order_only ? 1 : 0;
        return bs - as;
      });
      var cat = null;
      if (!scored.length) {
        data.categories.forEach(function (c) {
          c._stemKeys.forEach(function (s) { if (stems[s]) cat = c.id; });
        });
      }
      return { scored: scored, qty: q.qty, cat: cat };
    }

    /* ---------- tila ---------- */

    function newState() {
      return { cart: [], last: { ids: [], focus: null }, undo: null, seq: 0 };
    }

    function stockInfo(p, lang) {
      var T = TXT[L(lang)];
      if (p.order_only) return { level: "order", text: T.stockOrder(p) };
      if (p.stock <= 0) return { level: "out", text: T.stockOut };
      if (p.stock <= 3) return { level: "low", text: T.stockLow(p.stock) };
      return { level: "ok", text: T.stockOk(p.stock) };
    }

    function cartTotals(state, lang) {
      var total = 0, count = 0;
      state.cart.forEach(function (l) {
        total += cents(byId[l.id].price) * l.qty;
        count += l.qty;
      });
      return { cents: total, count: count, lines: state.cart.length, text: eur(total / 100, lang) };
    }

    function lineCap(p) { return p.order_only ? MAX_LINE : Math.min(MAX_LINE, p.stock); }

    function alternatives(p) {
      var mine = {}; p._stemKeys.forEach(function (s) { mine[s] = true; });
      return products.filter(function (o) {
        return o.id !== p.id && o.cat === p.cat && o.stock > 0 && !o.order_only;
      }).map(function (o) {
        var shared = o._stemKeys.filter(function (s) { return mine[s]; }).length;
        return { o: o, shared: shared, gap: Math.abs(o.price - p.price) };
      }).sort(function (a, b) { return b.shared - a.shared || a.gap - b.gap; })
        .slice(0, 2).map(function (x) { return x.o.id; });
    }

    function tag(res, lang) {
      res.out.forEach(function (o) { o.lang = L(lang); });
      return res;
    }

    /* ---------- korin muutokset ---------- */

    function labelPair(fn) { return { fi: fn(TXT.fi), en: fn(TXT.en) }; }

    /* Muuttaa jo kopioitua tilaa s. Palauttaa kuvauksen tuloksesta. */
    function applyAdd(s, id, qty) {
      var p = byId[id];
      qty = Math.floor(Number(qty));
      if (!isFinite(qty) || qty < 1) qty = 1;
      if (p.stock <= 0 && !p.order_only) return { p: p, blocked: "out", alt: alternatives(p) };
      var line = null;
      s.cart.forEach(function (l) { if (l.id === id) line = l; });
      var have = line ? line.qty : 0, cap = lineCap(p), room = cap - have;
      if (room <= 0) return { p: p, blocked: "full", have: have };
      var add = Math.min(qty, room), capped = add < qty;
      if (line) line.qty += add; else s.cart.push({ id: id, qty: add });
      s.last = { ids: s.last.ids, focus: id };
      return { p: p, added: add, capped: capped };
    }

    function notesFor(r, lang) {
      var T = TXT[L(lang)], notes = [], p = r.p;
      if (r.capped) {
        notes.push(!p.order_only && p.stock < MAX_LINE ? T.noteStock(p.stock, r.added) : T.noteMax(r.added));
      }
      if (p.order_only) notes.push(T.noteOrder(p));
      return notes;
    }

    function blockedOut(s, r, lang) {
      var T = TXT[L(lang)], out = [];
      if (r.blocked === "out") {
        out.push({ kind: "text", text: T.outOfStock(pname(r.p, lang), r.alt.length > 0) });
        if (r.alt.length) { out.push({ kind: "cards", ids: r.alt, qty: 1 }); s.last = { ids: r.alt, focus: null }; }
      } else {
        out.push({ kind: "text", text: T.full(pname(r.p, lang), r.have, r.p.order_only || r.p.stock >= MAX_LINE) });
      }
      return out;
    }

    function commitUndo(s, snapshot, label) {
      s.seq += 1;
      s.undo = { seq: s.seq, cart: snapshot, label: label };
      return s.seq;
    }

    function addToCart(state, id, qty, lang) {
      var s = clone(state), p = byId[id], T = TXT[L(lang)];
      if (!p) return tag({ state: s, out: [{ kind: "text", text: T.notFound }] }, lang);
      var snapshot = clone(s.cart), r = applyAdd(s, id, qty);
      if (r.blocked) return tag({ state: s, out: blockedOut(s, r, lang) }, lang);
      var seq = commitUndo(s, snapshot, labelPair(function (X) { return X.labelAdd(pname(p, "fi")); }));
      s.undo.label.en = TXT.en.labelAdd(pname(p, "en"));
      var t = cartTotals(s, lang);
      var msg = T.added(r.added, pname(p, lang), eur(p.price * r.added, lang), notesFor(r, lang).join(" "), t.count, t.text);
      return tag({ state: s, out: [{ kind: "text", text: msg, undo: seq }] }, lang);
    }

    /* Useita tuotteita yhdestä viestistä. Yksi kumoa kumoaa koko erän. */
    function addMany(state, items, lang) {
      var s = clone(state), out = [], snapshot = clone(s.cart), parts = [], notes = [], sum = 0, T = TXT[L(lang)];
      items.forEach(function (it) {
        var r = applyAdd(s, it.id, it.qty);
        if (r.blocked) { out = out.concat(blockedOut(s, r, lang)); return; }
        parts.push(r.added + " × " + pname(r.p, lang));
        sum += cents(r.p.price) * r.added;
        notes = notes.concat(notesFor(r, lang));
      });
      if (parts.length) {
        var seq = commitUndo(s, snapshot, { fi: TXT.fi.labelMany(parts.length), en: TXT.en.labelMany(parts.length) }), t = cartTotals(s, lang);
        out.unshift({ kind: "text", undo: seq, text: T.many(parts.join("; "), eur(sum / 100, lang), notes.join(" "), t.count, t.text) });
      }
      return tag({ state: s, out: out }, lang);
    }

    function setQty(state, id, qty, lang) {
      var s = clone(state), p = byId[id], out = [], T = TXT[L(lang)];
      var idx = -1;
      s.cart.forEach(function (l, k) { if (l.id === id) idx = k; });
      if (idx < 0 || !p) return tag({ state: s, out: out }, lang);
      var snapshot = clone(s.cart);
      qty = Math.floor(Number(qty));
      if (!isFinite(qty) || qty < 1) {
        s.cart.splice(idx, 1);
        out.push({ kind: "text", text: T.removed(pname(p, lang)) });
      } else {
        var cap = lineCap(p);
        s.cart[idx].qty = Math.min(qty, cap);
        out.push({ kind: "text", text: T.qtySet(pname(p, lang), s.cart[idx].qty, qty > cap) });
      }
      var seq = commitUndo(s, snapshot, { fi: TXT.fi.labelSet(pname(p, "fi")), en: TXT.en.labelSet(pname(p, "en")) });
      out[0].undo = seq;
      return tag({ state: s, out: out }, lang);
    }

    function removeFromCart(state, id, lang) { return setQty(state, id, 0, lang); }

    function clearCart(state, lang) {
      var s = clone(state), T = TXT[L(lang)];
      if (!s.cart.length) return tag({ state: s, out: [{ kind: "text", text: T.cartAlreadyEmpty }] }, lang);
      var n = s.cart.length, snapshot = clone(s.cart);
      s.cart = [];
      var seq = commitUndo(s, snapshot, { fi: TXT.fi.labelClear, en: TXT.en.labelClear });
      return tag({ state: s, out: [{ kind: "text", text: T.cleared(n), undo: seq }] }, lang);
    }

    function undo(state, seq, lang) {
      var s = clone(state), T = TXT[L(lang)];
      if (!s.undo || (seq !== undefined && seq !== null && s.undo.seq !== seq)) {
        return tag({ state: s, out: [{ kind: "text", text: T.undoNone }] }, lang);
      }
      var label = s.undo.label[L(lang)];
      s.cart = s.undo.cart;
      s.undo = null;
      return tag({ state: s, out: [{ kind: "text", text: T.undone(label) }] }, lang);
    }

    /* ---------- vastaaminen ---------- */

    function faqMatch(text, lang) {
      var n = prep(text), toks = tokenize(n), best = null, bestHits = 0;
      faqData.entries.forEach(function (e) {
        var keys = L(lang) === "en" ? (e.keys_en || []) : e.keys, hits = 0;
        keys.forEach(function (k) {
          if (k.indexOf(" ") >= 0) { if (n.indexOf(k) >= 0) hits++; }
          else for (var x = 0; x < toks.length; x++) if (toks[x].length >= 3 && toks[x].indexOf(k) === 0) { hits++; break; }
        });
        if (hits > bestHits) { best = e; bestHits = hits; }
      });
      return best;
    }
    function faqAnswer(e, lang) { return L(lang) === "en" && e.answer_en ? e.answer_en : e.answer; }

    function handoff(rule, lang) {
      var o = OWNERS[L(lang)][rule.owner];
      return { kind: "handoff", owner: rule.owner, ownerLabel: o.tag, reason: rule.id, text: TXT[L(lang)].handoff(o.who) };
    }

    function categoryChips(lang) {
      return { kind: "chips", options: data.categories.map(function (c) { return { label: cname(c, lang), text: cname(c, lang) }; }) };
    }

    function isStrongAdd(n, toks) {
      return toks.some(function (t) { return startsWithAny(t, FI_STRONG_ADD); }) || EN_STRONG_ADD.test(n);
    }
    function isAdd(n, toks) {
      return toks.some(function (t) { return startsWithAny(t, FI_ADD); }) || EN_STRONG_ADD.test(n) || EN_ADD.test(n);
    }

    /* Tarkenne edellisten tulosten joukosta: "lisää se 2,7 litran" tai "add the white one".
       Vaatii yksiselitteisen voittajan, muuten palautetaan null ja ihminen valitsee. */
    function refineWithin(text, ids) {
      var toks = tokenize(prep(text)), q = parseQuantity(toks), attrTokens = [], dims = [];
      toks.forEach(function (t) {
        if (isDim(t)) dims.push(t);
        else if (!isNum(t) && t.length >= 3) attrTokens.push(t);
      });
      var scored = [];
      ids.forEach(function (id) {
        var p = byId[id], sc = 0;
        p._attrs.forEach(function (a) {
          for (var k = 0; k < attrTokens.length; k++) if (attrTokens[k].indexOf(a) === 0) { sc += 2; break; }
        });
        dims.forEach(function (d) { if (p._specs[d]) sc += 3; });
        q.specs.forEach(function (sp) { if (p._specs[sp]) sc += 3; });
        if (sc > 0) scored.push({ id: id, score: sc });
      });
      scored.sort(function (a, b) { return b.score - a.score; });
      if (scored.length && (scored.length === 1 || scored[0].score - scored[1].score >= 2)) return scored[0].id;
      return null;
    }

    function replyInner(state, rawText, lang) {
      var s = clone(state), out = [], text = String(rawText == null ? "" : rawText).slice(0, 400);
      var n = norm(text), T = TXT[lang];
      var toks = tokenize(prep(text));

      if (!toks.length) return { state: s, out: [{ kind: "text", text: T.empty }] };

      // 1. turva: arkaluonteiset tiedot ja ohjeiden ohittaminen
      if (SENSITIVE_RE.test(n)) return { state: s, out: [{ kind: "text", text: T.sensitive }] };
      if (INJECTION_RE.test(n)) return { state: s, out: [{ kind: "text", text: T.injection }] };

      // 2. ihmiselle ohjattavat asiat ennen kaikkea muuta
      for (i = 0; i < HANDOFF_RULES.length; i++) {
        var rule = HANDOFF_RULES[i];
        if (!rule.re.test(n)) continue;
        if (rule.needsOpen && !rule.needsOpen.test(n)) continue;
        return { state: s, out: [handoff(rule, lang)] };
      }

      var hasAdd = isAdd(n, toks), strong = isStrongAdd(n, toks);
      var hasCartWord = toks.some(function (t) { return CART_WORD.test(t); });

      // 3. korin hallinta
      if (!hasAdd && (/tyhjennä|tyhjentää|tyhjäksi/.test(n) && hasCartWord || /\b(empty|clear)\b (out )?(my |the |your )?(cart|basket)/.test(n))) {
        return clearCart(s, lang);
      }
      if (/\bpoista|poistan|poistaa|\bota\b.*\bpois|\bpois\b.*korista|\bremove\b|\bdelete\b|take .* out of (my |the )?(cart|basket)|out of (my |the )?(cart|basket)/.test(n)) {
        var inCart = s.cart.map(function (l) { return byId[l.id]; });
        var rm = matchProducts(text, inCart);
        if (rm.scored.length && (rm.scored.length === 1 || rm.scored[0].score - rm.scored[1].score >= 2)) {
          return removeFromCart(s, rm.scored[0].p.id, lang);
        }
        if (!s.cart.length) return { state: s, out: [{ kind: "text", text: T.nothingToRemove }] };
        return { state: s, out: [{ kind: "text", text: T.whichRemove }, { kind: "cart" }] };
      }
      if (!hasAdd && /\bkassa|kassalle|viimeistele|maksamaan|maksa kori|maksaa kori|siirry maksa|vahvista tilaus|\bcheck ?out\b|proceed to (payment|checkout)|pay for (my |the )?(cart|basket|order)|place (my |the )?order|complete (my |the )?order/.test(n)) {
        return { state: s, out: [{ kind: "text", text: T.checkout }, { kind: "cart" }] };
      }

      // 4. tuotteet. Useita tuotteita yhdessä viestissä: jaetaan osiin.
      var segTexts = (" " + text.replace(/(\d),(\d)/g, "$1.$2") + " ").split(SPLIT_RE)
        .map(function (x) { return x.trim(); }).filter(Boolean);
      if (segTexts.length > 1) {
        var segs = [], missed = false;
        segTexts.forEach(function (st) {
          var sm = matchProducts(st);
          if (sm.scored.length) segs.push(sm);
          else if (tokenize(st).some(function (t) { return t.length >= 5 && !startsWithAny(t, FI_ADD) && !FILLER_RE.test(t); })) missed = true;
        });
        if (segs.length > 1) {
          var items = [], pick = [];
          segs.forEach(function (sm) {
            var t0 = sm.scored[0], t1 = sm.scored[1];
            var uniq = !t1 || t0.score - t1.score >= 2;
            if (hasAdd && uniq) items.push({ id: t0.p.id, qty: sm.qty || 1 });
            else pick.push(sm);
          });
          if (hasAdd) {
            if (items.length) { var many = addMany(s, items, lang); s = many.state; out = out.concat(many.out); }
            pick.forEach(function (sm) {
              var pids = sm.scored.slice(0, 4).map(function (x) { return x.p.id; });
              out.push({ kind: "text", text: T.ambiguousSeg(sm.qty) });
              out.push({ kind: "cards", ids: pids, qty: sm.qty || 1 });
              s.last = { ids: pids, focus: null };
            });
          } else {
            var union = [];
            segs.forEach(function (sm) { sm.scored.slice(0, 2).forEach(function (x) { if (union.indexOf(x.p.id) < 0) union.push(x.p.id); }); });
            union = union.slice(0, 6);
            out.push({ kind: "text", text: T.combined });
            out.push({ kind: "cards", ids: union, qty: 1, hint: true });
            s.last = { ids: union, focus: null };
          }
          if (missed) out.push({ kind: "text", text: T.missed });
          return { state: s, out: out };
        }
      }

      var m = matchProducts(text);
      var qty = m.qty;

      if (m.scored.length) {
        var top = m.scored[0], second = m.scored[1];
        var unique = !second || top.score - second.score >= 2;
        if (hasAdd && unique) {
          var res = addToCart(s, top.p.id, qty || 1, lang);
          s = res.state; out = out.concat(res.out);
        } else if (hasAdd) {
          var ids = m.scored.slice(0, 4).map(function (x) { return x.p.id; });
          out.push({ kind: "text", text: T.ambiguous(qty) });
          out.push({ kind: "cards", ids: ids, qty: qty || 1 });
          s.last = { ids: ids, focus: null };
        } else {
          var shown = m.scored.slice(0, 4).map(function (x) { return x.p.id; });
          out.push({ kind: "text", text: shown.length === 1 ? T.foundOne : T.foundN(m.scored.length, shown.length) });
          out.push({ kind: "cards", ids: shown, qty: qty || 1, hint: true });
          s.last = { ids: shown, focus: shown.length === 1 ? shown[0] : null };
        }
        var faqWithProduct = faqMatch(text, lang);
        if (faqWithProduct && faqWithProduct.id !== "kori" && faqWithProduct.id !== "apu") {
          out.push({ kind: "text", text: faqAnswer(faqWithProduct, lang) });
        }
        return { state: s, out: out };
      }

      // osasto
      if (m.cat) {
        var inCat = products.filter(function (p) { return p.cat === m.cat && (p.stock > 0 || p.order_only); }).slice(0, 4).map(function (p) { return p.id; });
        out.push({ kind: "text", text: T.inCat(cname(cats[m.cat], lang)) });
        out.push({ kind: "cards", ids: inCat, qty: 1, hint: true });
        s.last = { ids: inCat, focus: null };
        return { state: s, out: out };
      }

      // viittaus edelliseen tulokseen vaatii selvän lisäyssanan
      if (strong && s.last.ids.length) {
        var target = null, ord;
        var within = refineWithin(text, s.last.ids);
        if (within) target = within;
        for (j = 0; !target && j < toks.length; j++) {
          if (ORDINALS[toks[j]] !== undefined) {
            ord = ORDINALS[toks[j]];
            target = ord === -1 ? s.last.ids[s.last.ids.length - 1] : s.last.ids[ord];
            break;
          }
        }
        if (!target && toks.some(function (t) { return PRONOUNS.indexOf(t) >= 0; })) target = s.last.focus;
        if (!target && s.last.ids.length === 1) target = s.last.ids[0];
        if (target) {
          var r2 = addToCart(s, target, qty || 1, lang);
          return { state: r2.state, out: r2.out };
        }
        out.push({ kind: "text", text: T.unsure });
        out.push({ kind: "cards", ids: s.last.ids.slice(0, 4), qty: qty || 1 });
        return { state: s, out: out };
      }

      // näytä kori
      if (hasCartWord) {
        return { state: s, out: [{ kind: "text", text: T.cartHeader(!s.cart.length) }, { kind: "cart" }] };
      }

      // 5. yleiset kysymykset
      var f = faqMatch(text, lang);
      if (f) return { state: s, out: [{ kind: "text", text: faqAnswer(f, lang) }] };

      // 6. tervehdys ja kiitos
      if (toks.some(function (t) { return GREETING_RE.test(t); })) return { state: s, out: [{ kind: "text", text: T.greeting }] };
      if (toks.some(function (t) { return THANKS_RE.test(t); })) return { state: s, out: [{ kind: "text", text: T.thanks }] };

      // 7. ei osumaa
      out.push({ kind: "text", text: T.noMatch(text.trim().slice(0, 60)) });
      out.push(categoryChips(lang));
      return { state: s, out: out };
    }

    function reply(state, rawText, opts) {
      var lang = detectLang(rawText, opts && opts.lang);
      return tag(replyInner(state, rawText, lang), lang);
    }

    return {
      newState: newState, reply: reply, addToCart: addToCart, addMany: addMany, setQty: setQty,
      removeFromCart: removeFromCart, clearCart: clearCart, undo: undo, detectLang: detectLang,
      cartTotals: cartTotals, stockInfo: stockInfo, product: function (id) { return byId[id]; },
      pname: pname, punit: punit, cname: cname, lineCap: lineCap, categories: data.categories,
      eur: eur, MAX_LINE: MAX_LINE
    };
  }

  return { create: create, _norm: norm, _tokenize: tokenize };
});
