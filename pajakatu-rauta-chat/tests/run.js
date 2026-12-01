#!/usr/bin/env node
/* Ajaa tests/scenarios.json moottoria vasten. Käyttö: node tests/run.js */
"use strict";
const fs = require("fs");
const path = require("path");
const Engine = require("../engine.js");

const root = path.join(__dirname, "..");
const data = JSON.parse(fs.readFileSync(path.join(root, "data", "products.json"), "utf8"));
const faq = JSON.parse(fs.readFileSync(path.join(root, "data", "faq.json"), "utf8"));
const spec = { scenarios: [] };
["scenarios.json", "scenarios.en.json"].forEach(f => {
  spec.scenarios = spec.scenarios.concat(JSON.parse(fs.readFileSync(path.join(__dirname, f), "utf8")).scenarios);
});

const eng = Engine.create(data, faq);
let pass = 0, fail = 0;

function texts(out) {
  return out.map(o => (o.text || "")).join(" ");
}

for (const sc of spec.scenarios) {
  let state = eng.newState();
  let lastUndo = null;
  const problems = [];
  sc.steps.forEach((step, i) => {
    let out;
    if (step.say !== undefined) {
      const r = eng.reply(state, step.say, { lang: step.ui });
      state = r.state; out = r.out;
    } else if (step.undo) {
      const r = eng.undo(state, lastUndo, step.lang);
      state = r.state; out = r.out;
    }
    const undoMsg = out.filter(o => o.undo).pop();
    lastUndo = undoMsg ? undoMsg.undo : null;

    const where = `askel ${i + 1}`;
    if (step.outLang) {
      const langs = Array.from(new Set(out.map(o => o.lang))).join(",");
      if (langs !== step.outLang) problems.push(`${where}: vastauskieli ${langs}, odotettiin ${step.outLang}`);
    }
    if (step.cart) {
      const got = JSON.stringify(state.cart.map(l => [l.id, l.qty]));
      if (got !== JSON.stringify(step.cart)) problems.push(`${where}: kori ${got}, odotettiin ${JSON.stringify(step.cart)}`);
    }
    if (step.kinds) {
      const got = out.map(o => o.kind).join(",");
      if (got !== step.kinds.join(",")) problems.push(`${where}: viestityypit ${got}, odotettiin ${step.kinds.join(",")}`);
    }
    const all = texts(out);
    (step.includes || []).forEach(s => { if (all.indexOf(s) < 0) problems.push(`${where}: tekstistä puuttuu "${s}" (tuli: ${all.slice(0, 160)})`); });
    (step.excludes || []).forEach(s => { if (all.toLowerCase().indexOf(s.toLowerCase()) >= 0) problems.push(`${where}: tekstissä ei saa olla "${s}"`); });
    if (step.cards) {
      const c = out.filter(o => o.kind === "cards")[0];
      const ids = c ? c.ids : [];
      if (JSON.stringify(ids) !== JSON.stringify(step.cards) && !step.cards.every(x => ids.indexOf(x) >= 0)) {
        problems.push(`${where}: kortit ${JSON.stringify(ids)}, odotettiin ${JSON.stringify(step.cards)}`);
      }
    }
    if (step.handoff) {
      const h = out.filter(o => o.kind === "handoff")[0];
      if (!h || h.owner !== step.handoff) problems.push(`${where}: odotettiin ohjausta (${step.handoff}), tuli ${h ? h.owner : "ei ohjausta"}`);
    }
    if (step.total_cents !== undefined) {
      const t = eng.cartTotals(state, step.ui || "fi").cents;
      if (t !== step.total_cents) problems.push(`${where}: summa ${t} snt, odotettiin ${step.total_cents}`);
    }
  });
  if (problems.length) {
    fail++;
    console.log("FAIL  " + sc.name);
    problems.forEach(p => console.log("      " + p));
  } else {
    pass++;
    console.log("ok    " + sc.name);
  }
}

console.log(`\n${pass} läpi, ${fail} kaatui, yhteensä ${pass + fail}.`);
process.exit(fail ? 1 : 0);
