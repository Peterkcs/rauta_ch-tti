/* Pajakatu Rauta: alkuperäiset litteät SVG-kuvitukset tuotetyypeille.
 *
 * Kaikki kuvat on piirretty tätä demoa varten. Mikään ei ole peräisin Keskon, K-Rautan,
 * valmistajien tai muiden kolmansien osapuolten kuvista, logoista tai pakkauksista.
 *
 * Käyttö: RautaIcons.svg("hammer") palauttaa <svg>-merkkijonon (viewBox 0 0 64 64).
 * Oma tuotekuva: lisää tuotteelle products.json:iin kenttä "img": "kuvat/vasara.jpg".
 * Käytä vain kuvia, joihin sinulla on käyttöoikeus. Julkiseen käyttöön tarvitaan lupa.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.RautaIcons = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var C = {
    steel: "#8a96a3", steelD: "#5b6672", steelL: "#c5ccd3", chrome: "#b9c3cc",
    wood: "#c99b62", woodD: "#9c6f3d", woodL: "#e2c192",
    green: "#1f4d3a", greenL: "#5f8f74", orange: "#b8420f", orangeL: "#e08a4f",
    yellow: "#e3b341", yellowD: "#c99a24", red: "#b33a2e", blue: "#4a7fa5", blueD: "#2f5f85",
    ink: "#2f3438", paper: "#efe4cf", white: "#fbfaf6", grey: "#b0b4b8", greyD: "#6e7378"
  };

  function r(x, y, w, h, fill, rx, extra) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' +
      (rx ? ' rx="' + rx + '"' : "") + ' fill="' + fill + '"' + (extra || "") + "/>";
  }
  function c(cx, cy, rad, fill, extra) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + rad + '" fill="' + fill + '"' + (extra || "") + "/>";
  }
  function e(cx, cy, rx, ry, fill, extra) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (extra || "") + "/>";
  }
  function p(d, fill, extra) { return '<path d="' + d + '" fill="' + fill + '"' + (extra || "") + "/>"; }
  function poly(pts, fill, extra) { return '<polygon points="' + pts + '" fill="' + fill + '"' + (extra || "") + "/>"; }
  function ln(d, stroke, w, extra) {
    return '<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (extra || "") + "/>";
  }
  function g(tf, inner) { return '<g transform="' + tf + '">' + inner + "</g>"; }

  /* Lankku/lauta kolmiulotteisena: etusivu, yläpinta ja päätysivu. */
  function plank(h, face, top, end, grain) {
    var y0 = 34 - h / 2, s = "";
    s += r(6, y0, 40, h, face);
    s += poly("6," + y0 + " 46," + y0 + " 58," + (y0 - 8) + " 18," + (y0 - 8), top);
    s += poly("46," + y0 + " 58," + (y0 - 8) + " 58," + (y0 - 8 + h) + " 46," + (y0 + h), end);
    for (var i = 1; i <= 2; i++) {
      var yy = y0 + (h * i) / 3;
      s += ln("M9 " + yy + " q10 -2 20 0 t14 0", grain, 1, ' opacity=".55"');
    }
    return s;
  }

  function bag(body, label, mark) {
    return p("M16 12h32l4 6v34q0 4-4 4H16q-4 0-4-4V18z", body) +
      p("M16 12h32l4 6H12z", "#000", ' opacity=".12"') +
      r(19, 26, 26, 20, label, 2) + mark;
  }

  function can(color) {
    return r(14, 24, 36, 28, C.steelL, 3) + e(32, 24, 18, 5, color) + e(32, 52, 18, 5, C.steel) +
      r(14, 30, 36, 14, color, 0) + r(14, 30, 36, 2, "#000", 0, ' opacity=".1"') +
      ln("M14 24 Q32 -2 50 24", C.steelD, 2) + e(32, 24, 18, 5, "none", ' stroke="' + C.steelD + '" stroke-width="1.5"') +
      p("M24 28 v8 q0 3 3 3 q3 0 3 -3 v-8z", color, ' opacity=".9"');
  }

  function tapeRoll(color, rad, hole) {
    return c(32, 34, rad, color) + c(32, 34, rad - 1, "none", ' stroke="#000" stroke-opacity=".12" stroke-width="2"') +
      c(32, 34, hole, C.paper) + c(32, 34, hole, "none", ' stroke="' + C.steelD + '" stroke-width="2"') +
      p("M" + (32 + rad - 2) + " 34 l9 6 l-6 3 z", color, ' opacity=".9"');
  }

  var ICONS = {
    screw: function () {
      var t = "";
      for (var i = 0; i < 6; i++) t += ln("M28 " + (22 + i * 6) + "l8 -2", C.steelL, 1.6);
      return g("rotate(35 32 32)",
        r(21, 6, 22, 7, C.steelD, 3.5) + r(30, 6, 4, 7, C.ink, 1, ' opacity=".35"') +
        poly("27,13 37,13 33.5,54 32,60 30.5,54", C.steel) + t);
    },
    nail: function () {
      return g("rotate(35 32 32)",
        e(32, 9, 9, 3, C.steelD) + r(30.5, 9, 3, 44, C.steel) + poly("30.5,53 33.5,53 32,60", C.steelD));
    },
    plug: function () {
      var rib = "";
      for (var i = 0; i < 6; i++) rib += ln("M22 " + (22 + i * 6) + "h20", "#b9b09a", 2);
      return r(22, 14, 20, 38, "#ddd5c3", 5) + rib + r(17, 10, 30, 6, "#cfc6b0", 2) +
        r(29, 17, 6, 31, "#8c8575", 3) + poly("22,48 42,48 38,56 26,56", "#cfc6b0");
    },
    bracket: function () {
      return p("M12 12H24V38H52V50H12Z", C.steel) + poly("24,28 38,38 24,38", C.steelD) +
        c(18, 20, 2.5, C.paper) + c(18, 32, 2.5, C.paper) + c(33, 44, 2.5, C.paper) + c(45, 44, 2.5, C.paper) +
        r(12, 12, 12, 2, "#fff", 0, ' opacity=".35"');
    },
    hammer: function () {
      return g("rotate(-38 32 32)",
        r(28.5, 20, 7, 40, C.orangeL, 3.5) + r(28.5, 42, 7, 18, C.orange, 3.5) +
        r(14, 8, 32, 13, C.steelD, 2) + r(38, 8, 8, 13, C.steel, 2) +
        p("M14 10 q-9 2 -11 10 l7 -3 q3 -3 4 -4z", C.steelD) + r(14, 8, 32, 3, "#fff", 0, ' opacity=".25"'));
    },
    screwdriver: function () {
      var rid = "";
      for (var i = 0; i < 4; i++) rid += ln("M27 " + (38 + i * 4.5) + "h10", "#000", 1.2, ' opacity=".25"');
      return g("rotate(40 32 32)", r(30, 8, 4, 30, C.steel) + poly("30,8 34,8 33,3 31,3", C.steelD) +
        r(26, 34, 12, 24, C.orange, 6) + rid);
    },
    drill: function () {
      return r(10, 15, 36, 15, C.green, 5) + r(44, 18, 9, 9, C.steel, 1.5) + ln("M53 22.5h8", C.steelL, 2.5) +
        r(23, 28, 11, 22, C.ink, 3.5) + r(19, 49, 20, 8, C.orange, 2.5) + r(14, 19, 12, 3, "#fff", 0, ' opacity=".25"') +
        r(30, 28, 3, 6, C.orangeL, 1.5);
    },
    bits: function () {
      var s = r(8, 16, 48, 32, C.ink, 4) + r(10, 18, 44, 28, "#3d4349", 3);
      for (var i = 0; i < 7; i++) s += r(13 + i * 6, 23, 3, 14, C.steelL, 1) + poly((13 + i * 6) + ",37 " + (16 + i * 6) + ",37 " + (14.5 + i * 6) + ",42", C.steel);
      return s + r(10, 44, 44, 4, C.orange, 1.5);
    },
    tapemeasure: function () {
      var t = "";
      for (var i = 0; i < 5; i++) t += ln("M" + (42 + i * 4) + " 42v" + (i % 2 ? 3 : 5), C.ink, 1);
      return r(10, 14, 36, 36, C.yellow, 10) + c(28, 32, 10, C.yellowD) + c(28, 32, 4, C.paper) +
        r(38, 40, 20, 8, "#fff3b8", 1) + t + r(57, 38, 3, 12, C.steelD, 1) + r(14, 18, 14, 3, "#fff", 2, ' opacity=".3"');
    },
    level: function () {
      return g("rotate(-18 32 32)", r(4, 25, 56, 14, C.yellow, 2.5) + r(4, 25, 56, 3, "#fff", 0, ' opacity=".3"') +
        r(24, 28, 16, 8, "#f4f1cf", 4) + c(32, 32, 2.6, C.greenL) + r(8, 29, 6, 6, C.ink, 1.5, ' opacity=".35"') +
        r(50, 29, 6, 6, C.ink, 1.5, ' opacity=".35"'));
    },
    circsaw: function () {
      return c(27, 38, 17, C.steelL) + c(27, 38, 17, "none", ' stroke="' + C.steelD + '" stroke-width="3" stroke-dasharray="3 2.4"') +
        c(27, 38, 4, C.steelD) + p("M8 38A19 19 0 0 1 46 38Z", C.green) + r(38, 26, 18, 14, C.green, 3) +
        ln("M46 26v-9h11v9", C.orange, 5) + r(16, 30, 10, 3, "#fff", 1.5, ' opacity=".3"');
    },
    handsaw: function () {
      var teeth = "M5 38";
      for (var i = 0; i < 9; i++) teeth += " l2.6 3 l2.6 -3";
      return poly("5,28 44,18 44,32 5,38", C.steelL) + p(teeth + " L44 32 L44 30 L5 36 Z", C.steel) +
        ln("M8 31 L42 22", "#fff", 1.5, ' opacity=".7"') +
        p("M44 14h12q4 0 4 4v14q0 4-4 4H44z", C.orange) + r(49, 20, 7, 10, C.paper, 3.5);
    },
    gloves: function () {
      return r(19, 42, 26, 12, C.woodD, 3) + r(19, 28, 28, 18, "#b9764a", 7) +
        r(19, 11, 7, 22, "#b9764a", 3.5) + r(27, 7, 7, 26, "#b9764a", 3.5) + r(35, 10, 7, 23, "#b9764a", 3.5) +
        r(43, 15, 6.5, 20, "#b9764a", 3.2) + g("rotate(-32 17 38)", r(7, 29, 8, 20, "#a8693a", 4)) +
        ln("M22 36q9 3 22 0", "#d9a06c", 1.5, ' stroke-dasharray="2 2"') + r(19, 46, 26, 2, "#000", 0, ' opacity=".12"');
    },
    goggles: function () {
      return ln("M8 28 q-4 4 0 12", C.ink, 3.5) + ln("M56 28 q4 4 0 12", C.ink, 3.5) +
        e(21, 34, 13, 10, "#cfe6ef", ' stroke="' + C.ink + '" stroke-width="3"') +
        e(43, 34, 13, 10, "#cfe6ef", ' stroke="' + C.ink + '" stroke-width="3"') +
        ln("M33 33h-2", C.ink, 3) + ln("M14 30q4-3 9-2", "#fff", 2, ' opacity=".85"') + ln("M36 30q4-3 9-2", "#fff", 2, ' opacity=".85"');
    },
    earmuffs: function () {
      return ln("M14 38 A18 24 0 0 1 50 38", C.ink, 5) + r(7, 32, 14, 24, C.orange, 7) + r(43, 32, 14, 24, C.orange, 7) +
        r(7, 32, 5, 24, C.ink, 3, ' opacity=".3"') + r(52, 32, 5, 24, C.ink, 3, ' opacity=".3"');
    },
    beam: function () { return plank(24, C.wood, C.woodL, C.woodD, C.woodD); },
    board: function () { return plank(10, C.wood, C.woodL, C.woodD, C.woodD); },
    plasterboard: function () {
      return poly("14,8 50,8 50,56 14,56", "#eceae2") + poly("50,8 57,13 57,61 50,56", "#c9c6bb") +
        r(14, 8, 36, 5, "#d9d4c4") + r(14, 51, 36, 5, "#d9d4c4") + ln("M20 22h24M20 30h24M20 38h18", "#d4d0c4", 2);
    },
    plywood: function () {
      var edge = "";
      for (var i = 0; i < 6; i++) edge += r(52, 28 + i * 3.4, 6, 1.4, i % 2 ? C.woodD : "#b88955", 0, ' transform="skewY(-38)" transform-origin="52 28" opacity=".0"');
      var layers = "";
      for (var j = 0; j < 6; j++) layers += poly("52," + (26 + j * 3.6) + " 58," + (20 + j * 3.6) + " 58," + (22.2 + j * 3.6) + " 52," + (28.2 + j * 3.6), j % 2 ? "#a9793f" : "#d3a469");
      return poly("8,26 52,26 58,20 14,20", C.woodL) + r(8, 26, 44, 22, "#d9b27a") + layers +
        ln("M11 31q10-3 20 0t18 0M11 37q10-3 20 0t18 0M11 43q10-3 20 0t18 0", "#b88955", 1.2, ' opacity=".7"');
    },
    decking: function () {
      var gr = "";
      for (var i = 0; i < 4; i++) gr += ln("M" + (14 + i * 9) + " 22l12 -6", "#6f7b45", 1.2, ' opacity=".7"');
      return plank(14, "#8d9b5b", "#a8b574", "#6f7b45", "#6f7b45") + gr;
    },
    insulation: function () {
      var f = "";
      for (var i = 0; i < 5; i++) f += ln("M" + (12 + i * 9) + " 24q3 4 0 8t0 8", "#d9b630", 1.6);
      return r(8, 18, 48, 30, "#f0cf4e", 7) + f + r(8, 28, 48, 10, "#fff", 0, ' opacity=".35"') +
        r(8, 18, 48, 30, "none", 7, ' stroke="#d9b630" stroke-width="1.5"') + r(24, 31, 16, 5, C.green, 2);
    },
    "bag-cement": function () {
      return bag("#aaa498", C.white, r(22, 30, 20, 3, C.ink, 1.5) + r(22, 36, 14, 3, C.steel, 1.5));
    },
    "bag-lawn": function () {
      var gr = "";
      for (var i = 0; i < 5; i++) gr += ln("M" + (24 + i * 4) + " 44q" + (i % 2 ? 2 : -2) + " -9 " + (i - 2) + " -13", C.green, 2);
      return bag("#6a9e53", "#eaf3dd", gr);
    },
    "bag-soil": function () {
      return bag("#6b4c33", "#efe4cf", ln("M32 44v-10", C.green, 2) + p("M32 36q-8-1-8-8q7 0 8 8z", C.greenL) + p("M32 34q7-1 8-7q-7 0-8 7z", C.green));
    },
    "can-white": function () { return can("#f4f1ea"); },
    "can-red": function () { return can(C.red); },
    "can-stain": function () { return can("#b98a4d"); },
    roller: function () {
      return r(8, 10, 38, 16, "#e8e1d2", 5) + r(8, 10, 38, 16, "none", 5, ' stroke="#c9c1ae" stroke-width="1.5"') +
        r(8, 18, 38, 8, C.green, 0, ' opacity=".18"') + ln("M46 18h8v16H33v8", C.steel, 3) + r(28.5, 42, 9, 16, C.orange, 4);
    },
    "tape-roll": function () { return tapeRoll("#e8d9a5", 22, 9); },
    "tape-ptfe": function () { return tapeRoll("#fafaf7", 15, 6) + c(32, 34, 15, "none", ' stroke="' + C.steelL + '" stroke-width="2"'); },
    laminate: function () {
      var s = "";
      var tone = ["#cda26a", "#b98a4d", "#d8b280"];
      for (var i = 0; i < 3; i++) {
        var y = 40 - i * 11;
        s += poly("8," + y + " 44," + y + " 56," + (y - 8) + " 20," + (y - 8), tone[i]) +
          poly("8," + y + " 44," + y + " 44," + (y + 5) + " 8," + (y + 5), "#8f6a3b") +
          poly("44," + y + " 56," + (y - 8) + " 56," + (y - 3) + " 44," + (y + 5), "#7a5a31") +
          ln("M14 " + (y - 2) + "l30 0", "#fff", 1, ' opacity=".25"');
      }
      return s;
    },
    shovel: function () {
      return g("rotate(32 32 32)", ln("M32 6v34", C.woodD, 4.5) + ln("M26 6h12", C.woodD, 4.5) +
        p("M23 38h18q3 13-9 23q-12-10-9-23z", C.steel) + p("M32 40v18", "none", ' stroke="' + C.steelD + '" stroke-width="1.5"') +
        r(28, 34, 8, 6, C.steelD, 1.5));
    },
    rake: function () {
      var t = "";
      for (var i = 0; i < 8; i++) t += r(13 + i * 5, 40, 2, 14, C.steelD, 1);
      return g("rotate(28 32 32)", ln("M32 4v30", C.woodD, 4.5) + poly("28,32 36,32 46,40 18,40", C.steel) +
        r(12, 38, 40, 4, C.steel, 1.5) + t);
    },
    mower: function () {
      return ln("M44 34L56 8", C.ink, 3.5) + ln("M52 12h8", C.orange, 4.5) + r(8, 32, 38, 14, C.green, 6) +
        r(26, 22, 14, 11, C.orange, 3) + r(14, 36, 14, 3, "#fff", 2, ' opacity=".25"') +
        c(16, 50, 7, C.ink) + c(16, 50, 3, C.steelL) + c(40, 50, 7, C.ink) + c(40, 50, 3, C.steelL);
    },
    wheelbarrow: function () {
      return p("M12 22h34l-6 22H22z", C.orange) + p("M12 22h34l-1 4H13z", "#000", ' opacity=".15"') +
        ln("M42 38L60 44M40 34L58 38", C.woodD, 3.5) + ln("M34 44l4 12", C.steelD, 3) + ln("M22 44l-6 12", C.steelD, 3) +
        c(11, 49, 8, C.ink) + c(11, 49, 3, C.steelL) + ln("M18 40l-2 6", C.steelD, 2.5);
    },
    hose: function () {
      return c(32, 36, 21, "none", ' stroke="#2f7d52" stroke-width="6"') + c(32, 36, 12, "none", ' stroke="#3f9a68" stroke-width="6"') +
        ln("M32 15V8h14", "#2f7d52", 6) + r(44, 3, 10, 10, C.yellowD, 2) + r(54, 5, 5, 6, C.steelD, 1.5) +
        ln("M16 26q4-8 12-10", "#fff", 1.5, ' opacity=".4"');
    },
    paver: function () {
      var d = "";
      [[16, 38], [24, 36], [30, 40], [20, 33]].forEach(function (q) { d += c(q[0], q[1], 0.9, "#8d9297"); });
      return poly("6,32 40,32 56,20 22,20", C.grey) + r(6, 32, 34, 16, "#8d9297") + poly("40,32 56,20 56,36 40,48", C.greyD) +
        d + ln("M12 28l26 0", "#fff", 1.2, ' opacity=".35"');
    },
    cord: function () {
      var s = r(8, 12, 32, 20, C.white, 5) + r(8, 12, 32, 20, "none", 5, ' stroke="' + C.steelL + '" stroke-width="2"');
      for (var i = 0; i < 3; i++) s += c(16 + i * 10, 22, 3.4, C.ink) + r(15 + i * 10, 21, 2, 2, "#555", 0);
      return s + ln("M24 32q0 16 12 14t14 -2", C.ink, 3.2) + r(46, 38, 12, 12, C.ink, 3) +
        r(58, 40, 4, 2.2, C.steelL, 1) + r(58, 46, 4, 2.2, C.steelL, 1);
    },
    bulb: function () {
      return ln("M12 10l4 4M52 10l-4 4M8 24h5M51 24h5", C.yellow, 2.5) + c(32, 24, 14, "#fff0a3") +
        c(32, 24, 14, "none", ' stroke="#f1d462" stroke-width="2"') + ln("M26 26l3-6 3 6 3-6 3 6", C.orangeL, 1.6) +
        p("M25 34h14l-2 6h-10z", "#fff0a3") + r(24, 40, 16, 12, C.steelL, 2) + ln("M24 44h16M24 48h16", C.steelD, 1.5) + r(28, 52, 8, 4, C.steelD, 2);
    },
    floodlight: function () {
      var gr = ln("M14 28h36M14 34h36M24 22v20M34 22v20M44 22v20", "#d8d4a8", 1, ' opacity=".8"');
      return ln("M8 54q24-16 48 0", C.steelD, 3.5) + r(10, 14, 44, 32, "#3a3f45", 6) + r(14, 20, 36, 22, "#f6f2c8", 3) + gr +
        ln("M2 22l6 2M2 30h6M2 38l6-2", C.yellow, 2.2) + ln("M62 22l-6 2M62 30h-6M62 38l-6-2", C.yellow, 2.2);
    },
    cable: function () {
      return c(32, 32, 22, "none", ' stroke="#4b5560" stroke-width="12"') + c(32, 32, 22, "none", ' stroke="#8a96a3" stroke-width="2" stroke-dasharray="4 4"') +
        c(32, 32, 9, C.paper) + c(32, 32, 9, "none", ' stroke="' + C.steelD + '" stroke-width="1.5"') + ln("M54 32q6 0 6 8", "#4b5560", 3.5) +
        r(56, 40, 6, 4, C.orange, 1);
    },
    switch: function () {
      return r(16, 8, 32, 48, "#f6f5f0", 5) + r(16, 8, 32, 48, "none", 5, ' stroke="#d4d2c8" stroke-width="1.5"') +
        r(23, 17, 18, 30, "#e9e7df", 3) + poly("23,17 41,17 41,32 23,32", "#ffffff") + r(23, 17, 18, 30, "none", 3, ' stroke="#cfcdc3" stroke-width="1"') +
        c(32, 12, 1.5, C.steel) + c(32, 52, 1.5, C.steel);
    },
    battery: function () {
      function one(x) {
        return r(x + 4, 8, 6, 4, C.steelL, 1.5) + r(x, 11, 14, 42, C.ink, 4) + r(x, 22, 14, 14, C.greenL, 0) +
          ln("M" + (x + 7) + " 25v8M" + (x + 3) + " 29h8", "#fff", 1.6) + r(x + 2, 13, 3, 38, "#fff", 1.5, ' opacity=".18"');
      }
      return one(10) + one(34);
    },
    faucet: function () {
      return r(14, 48, 18, 8, C.chrome, 2) + r(18, 40, 10, 10, C.steelL, 1) + ln("M23 42V26q0-12 14-12h12v10", C.chrome, 8) +
        ln("M23 42V26q0-12 14-12h12", "#fff", 1.6, ' opacity=".5" transform="translate(-1 -1)"') + r(46, 24, 8, 4, C.steelD, 1.5) +
        p("M50 34q-4 6 0 9q4-3 0-9z", C.blue) + ln("M23 37H9", C.orange, 4.5);
    },
    shower: function () {
      var d = "";
      for (var i = 0; i < 4; i++) d += ln("M" + (16 + i * 11) + " 40v" + (14 - (i % 2) * 5), C.blue, 2.4, ' stroke-dasharray="4 4"');
      return ln("M6 8h20v8", C.chrome, 4.5) + poly("27,14 37,14 55,31 9,31", C.chrome) + e(32, 31, 23, 4.5, C.steelL) +
        d + ln("M24 22l7 6", "#fff", 1.6, ' opacity=".6"');
    },
    silicone: function () {
      return r(4, 24, 8, 14, C.steelD, 2) + r(10, 22, 36, 18, C.white, 3) + r(10, 22, 36, 18, "none", 3, ' stroke="' + C.steelL + '" stroke-width="1.5"') +
        r(10, 28, 36, 6, C.green, 0) + poly("46,26 60,31 46,36", C.steelL) + ln("M58 33q-6 10 -14 12t-18 8", "#f4f4f0", 3, ' opacity=".9"') + r(14, 24, 8, 2, "#fff", 1, ' opacity=".5"');
    },
    heater: function () {
      var st = "", gx = "";
      [[22, 14], [30, 12], [38, 14], [46, 12], [26, 18], [36, 18]].forEach(function (q, i) { st += e(q[0], q[1], 5, 4, i % 2 ? "#6e7378" : "#8d9297"); });
      for (var i = 0; i < 4; i++) gx += r(20, 30 + i * 5, 24, 2.4, C.orange, 1);
      return st + r(14, 18, 36, 36, "#3a3f45", 3) + r(14, 18, 36, 4, "#000", 0, ' opacity=".18"') + gx + r(16, 54, 5, 5, C.ink, 1) + r(43, 54, 5, 5, C.ink, 1);
    },
    panel: function () {
      var s = "", tone = ["#d6ab6e", "#c99b62", "#dcb47c", "#cda26a"];
      for (var i = 0; i < 4; i++) {
        s += r(8 + i * 12, 6, 11, 52, tone[i], 1) + ln("M" + (13.5 + i * 12) + " 10v44", "#b88955", 1, ' opacity=".6"') +
          e(11 + i * 12, 22 + i * 6, 1.6, 2.4, "#a9793f", ' opacity=".7"');
      }
      return s;
    },
    box: function () {
      return poly("10,28 54,28 50,56 14,56", C.blue) + r(7, 20, 50, 9, C.blueD, 2) + r(24, 34, 16, 4, "#1f4566", 2) +
        r(10, 21, 44, 2, "#fff", 1, ' opacity=".3"') + ln("M16 44h32", "#fff", 1.2, ' opacity=".25"');
    },
    shelf: function () {
      var s = r(10, 6, 4, 52, C.steelD, 1) + r(50, 6, 4, 52, C.steelD, 1);
      for (var i = 0; i < 4; i++) s += r(10, 16 + i * 12, 44, 3, C.steel, 1);
      return s + r(18, 6, 10, 10, C.orange, 1) + r(32, 8, 8, 8, C.greenL, 1) + r(16, 20, 12, 8, C.yellow, 1) + r(34, 18, 12, 10, C.blue, 1) +
        r(20, 32, 10, 8, C.red, 1) + r(36, 34, 10, 6, C.paper, 1) + r(16, 44, 14, 8, C.woodL, 1);
    },
    hooks: function () {
      function hook(x) {
        return r(x - 5, 10, 10, 5, C.yellowD, 1.5) + ln("M" + x + " 15v22q0 9-8 9q-5 0-5-5", C.yellowD, 3.6) + c(x, 12.5, 1, C.paper);
      }
      return hook(20) + hook(44) + ln("M15 54l8 -2", C.steelD, 2) + ln("M40 54l8 -2", C.steelD, 2);
    },
    generic: function () {
      return r(10, 20, 44, 32, C.woodL, 3) + r(10, 20, 44, 10, C.wood, 3) + r(26, 30, 12, 4, C.woodD, 2);
    }
  };

  function svg(key, cls) {
    var f = ICONS[key] || ICONS.generic;
    return '<svg class="' + (cls || "ico") + '" viewBox="0 0 64 64" role="img" aria-hidden="true" focusable="false">' + f() + "</svg>";
  }

  return { svg: svg, keys: function () { return Object.keys(ICONS).filter(function (k) { return k !== "generic"; }); }, ICONS: ICONS };
});
