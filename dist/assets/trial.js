// "Try it" on the home page: five subjects, one question of each type in the app.
// Questions come from the live courses; grading follows src/screens/QuizTypes.jsx in the app repo.
(() => {
  const root = document.querySelector("[data-trial]");
  if (!root) return;

  const TYPES = [["mc", "Choose one"], ["ms", "Select all that apply"], ["fb", "Fill the blank"], ["order", "Put in order"], ["match", "Match the pairs"], ["classify", "Sort into groups"], ["in", "Type the answer"], ["essay", "Write your answer"]];
  const SUBJECTS = [
    { name: "Biology", who: "darwin", c: "#3f7a52", q: {
      mc: { q: "A plant’s leaves turn to face a window. Which characteristic is this?", o: ["nutrition", "respiration", "excretion", "sensitivity"], a: 3, e: "Detecting light direction and responding." },
      ms: { q: "Select ALL parts of the central nervous system.", o: ["optic nerve", "sciatic nerve", "muscles", "spinal cord", "brain"], a: [3, 4], e: "Peripheral nerves are outside it." },
      fb: { q: "A disease-causing organism is a ______.", a: ["pathogen"], e: "It could be a bacterium, a virus or a fungus." },
      order: { q: "Order the emulsion test for fat.", o: ["Shake food with ethanol", "Pour off the ethanol", "Add it to water", "Look for a milky emulsion"], e: "Ethanol first, then water." },
      match: { q: "Match the characteristic to its meaning.", pairs: [["movement", "change of position or place"], ["reproduction", "making more of the same kind"], ["excretion", "removal of metabolic waste"], ["sensitivity", "detecting and responding to change"]], e: "Learn the exact wording." },
      classify: { q: "Liver or kidney?", buckets: ["Liver", "Kidney"], items: [["deamination", 0], ["makes urea", 0], ["filtration", 1], ["reabsorption of glucose", 1]], e: "Two organs, two jobs." },
      in: { q: "A potato cylinder goes from 2.40 g to 2.70 g. What is the percentage change?", a: 12.5, u: "%", tol: 2, e: "0.30 ÷ 2.40 × 100. Divide by the starting mass." },
      essay: { q: "Explain why a plant short of magnesium ions has yellow leaves.", kw: [["chlorophyll"], ["magnesium", "mg"], ["less", "lack", "not enough", "cannot make"]], mw: 10, e: "Magnesium is needed to make chlorophyll. Without it less chlorophyll forms, so the leaves are yellow." } } },
    { name: "Chemistry", who: "ibhayyan", c: "#2a7a62", q: {
      mc: { q: "Why can a liquid be poured but a solid cannot?", o: ["liquid particles can move past each other", "solid particles are bigger", "liquid particles are far apart", "liquids have no forces"], a: 0, e: "Particles in a solid are held in fixed positions." },
      ms: { q: "Select ALL typical properties of ionic compounds.", o: ["conduct when dissolved", "conduct when molten", "conduct when solid", "made of molecules", "high melting point"], a: [0, 1, 4], e: "They are giant lattices of ions." },
      fb: { q: "A solution that can dissolve no more solute at that temperature is ______.", a: ["saturated"], e: "It is at its maximum concentration." },
      order: { q: "Order the stages of water treatment.", o: ["sedimentation", "filtration", "carbon treatment", "chlorination"], e: "Solids first, microbes last." },
      match: { q: "Match each gas to its test.", pairs: [["hydrogen", "lighted splint pops"], ["oxygen", "glowing splint relights"], ["carbon dioxide", "limewater turns milky"], ["chlorine", "bleaches damp litmus"]], e: "Learn every gas test." },
      classify: { q: "Exothermic or endothermic?", buckets: ["Exothermic", "Endothermic"], items: [["combustion of ethanol", 0], ["neutralisation", 0], ["photosynthesis", 1], ["thermal decomposition", 1]], e: "Does it give out heat or take it in?" },
      in: { q: "What is the Mr of H₂SO₄? (H 1, S 32, O 16)", a: 98, tol: 0.5, e: "2 × 1 + 32 + 4 × 16 = 98." },
      essay: { q: "Explain why metals conduct electricity.", kw: [["delocalised", "free", "mobile"], ["electrons"], ["move", "flow"]], mw: 6, e: "Metals have delocalised electrons that are free to move through the structure." } } },
    { name: "Physics", who: "newton", c: "#2d4a78", q: {
      mc: { q: "Why time 20 oscillations of a pendulum instead of one?", o: ["it removes parallax", "the period gets longer", "the pendulum swings faster", "it reduces the reaction-time effect"], a: 3, e: "The same reaction error is spread over 20 swings." },
      ms: { q: "Select ALL the vectors.", o: ["acceleration", "gravitational field strength", "time", "force", "distance"], a: [0, 1, 3], e: "Vectors need a direction." },
      fb: { q: "A line joining the crests of a wave is called a ______.", a: ["wavefront", "wave front"], e: "You can see them in a ripple tank." },
      order: { q: "Order the convection current in a heated pan of water.", o: ["Water at the bottom is heated", "It expands and becomes less dense", "It rises; cooler denser water sinks", "A circulating current forms"], e: "Density changes drive it." },
      match: { q: "Match the measurement to the best instrument.", pairs: [["Diameter of a wire", "micrometer screw gauge"], ["Height of a bench", "metre rule"], ["Volume of a liquid", "measuring cylinder"], ["Time of a fall", "stopwatch"]], e: "Choose by size and precision." },
      classify: { q: "Analogue or digital?", buckets: ["Analogue", "Digital"], items: [["sound wave in air", 0], ["dimmer switch", 0], ["computer data", 1], ["binary code", 1]], e: "Continuous, or only two levels?" },
      in: { q: "You see lightning, then hear thunder 3.0 s later (v = 340 m/s). How far away was it?", a: 1020, u: "m", tol: 2, e: "340 × 3.0. The time light takes is negligible." },
      essay: { q: "Define work done.", kw: [["force"], ["distance"], ["direction"]], mw: 6, e: "Work done = force × distance moved in the direction of the force." } } },
    { name: "Maths", who: "alkhwarizmi", c: "#b03a23", q: {
      mc: { q: "A triangle has sides 4, 6 and 9 cm. The largest angle is opposite the side of…", o: ["9 cm", "6 cm", "4 cm", "any side"], a: 0, e: "The largest angle faces the longest side." },
      ms: { q: "Which pairs are mutually exclusive on one dice roll?", o: ["rolling a 2 and rolling a 5", "rolling under 4 and rolling a 3", "rolling even and rolling a 2", "rolling odd and rolling even"], a: [0, 3], e: "They can’t both happen." },
      fb: { q: "A whole number with exactly two factors is called a ______ number.", a: ["prime"], e: "1 is not prime: it has one factor." },
      order: { q: "Order the steps to construct a perpendicular bisector of AB.", o: ["Open compasses more than half AB", "Draw arcs from A above and below", "Repeat from B with the same radius", "Join the two crossing points"], e: "Keep the compass width fixed." },
      match: { q: "Match each line to its gradient.", pairs: [["y = 4 − 2x", "−2"], ["2y = x + 1", "½"], ["y = 5", "0"], ["y = 3x", "3"]], e: "Rearrange to y = mx + c." },
      classify: { q: "Arithmetic or geometric?", buckets: ["Arithmetic", "Geometric"], items: [["2, 9, 16, 23", 0], ["10, 7, 4, 1", 0], ["5, 15, 45, 135", 1], ["64, 32, 16, 8", 1]], e: "Add the same, or multiply by the same?" },
      in: { q: "Share $85 in the ratio 2 : 3. How much is the larger share, in $?", a: 51, tol: 0.01, e: "One part is 17, so 3 × 17 = 51." },
      essay: { q: "AB is a diameter and C is on the circle. Give the size of angle ACB and the reason.", kw: [["90"], ["semicircle", "semi-circle", "diameter"]], mw: 6, e: "90°, because the angle in a semicircle is a right angle." } } },
    { name: "Business", who: "keynes", c: "#5b4a8f", q: {
      mc: { q: "A farmer, a flour mill and a bakery together are in which sectors?", o: ["all primary", "primary, secondary, tertiary", "all public", "all tertiary"], a: 1, e: "The chain runs farm, mill, bakery shop." },
      ms: { q: "Which are traits of a good entrepreneur?", o: ["avoids all decisions", "willing to take risks", "dislikes hard work", "creative thinking"], a: [1, 3], e: "New ideas, and the courage to try them." },
      fb: { q: "Revenue minus cost of sales is ______ profit.", a: ["gross"], e: "Take away expenses as well to reach net profit." },
      order: { q: "Order the product life cycle.", o: ["Introduction", "Growth", "Maturity", "Decline"], e: "Sales climb, level off, then fall." },
      match: { q: "Match the stakeholder to its main aim.", pairs: [["Owners", "Profit and growth"], ["Employees", "Pay and security"], ["Customers", "Value and quality"], ["Government", "Tax and jobs"]], e: "Each group wants something different." },
      classify: { q: "Fixed or variable cost?", buckets: ["Fixed", "Variable"], items: [["rent", 0], ["manager’s salary", 0], ["ingredients", 1], ["sales commission", 1]], e: "Does it change with output?" },
      in: { q: "A shop buys scarves for $8 each and sells them at $20. It sells 50. Total added value, in $?", a: 600, tol: 2, e: "($20 − $8) × 50." },
      essay: { q: "Define ‘working capital’.", kw: [["day-to-day", "short-term", "daily", "immediate"], ["money", "finance", "funds", "capital", "cash"], ["expenses", "debts", "bills", "costs", "pay"]], mk: 2, mw: 10, e: "The money available to pay the day-to-day expenses and short-term debts of a business." } } },
  ];

  // On the Arabic page trial-ar.js supplies the interface text and explanations.
  const AR = window.KAIZEN_TRIAL_AR;
  if (AR) {
    TYPES.forEach((x, i) => { x[1] = AR.types[i]; });
    SUBJECTS.forEach((x, i) => { x.name = AR.subjects[i]; TYPES.forEach(([k], j) => { x.q[k].e = AR.why[i][j]; }); });
  }
  const W = AR ? AR.text : { correct: "correct", wrong: "wrong", check: "Check", answer: "Your answer", number: "Type your answer…", word: "Type the missing word…", essay: "Write your answer in full sentences…", good: "Correct!", bad: "Not quite, and that’s fine.", next: "Continue", finish: "Finish", short: "Too short this time.", get: "Get the app", up: "up", down: "down", done: "That is every kind of question in Kaizen. The app has more than 26,000 of them." };
  const HELP = AR ? AR.help : { mc: "", ms: "Tap all correct answers, then Check.", fb: "Capital letters don’t matter.", order: "Use the arrows to arrange the steps.", match: "Tap a card on the left, then its match on the right.", classify: "Choose a group for each one.", in: "Numbers or fractions like 7/2.", essay: "" };
  const el = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; };
  const btn = (cls, text, fn) => { const b = el("button", cls, text); b.type = "button"; if (fn) b.addEventListener("click", fn); return b; };
  const mark = (ok) => { const m = el("span", "q-mark", ok ? "✓" : "✕"); m.setAttribute("aria-label", ok ? W.correct : W.wrong); return m; };
  const face = (id, w) => Object.assign(el("img"), { src: `/assets/home/fig/${id}.svg`, alt: "", width: w, height: Math.round(w * 1.27) });
  const shuffle = (n) => {
    const a = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a.every((v, i) => v === i) ? a.reverse() : a;
  };

  const num = (s) => {
    const t = String(s).trim().replace(/−/g, "-").replace(/,/g, ""), f = t.match(/^(-?\d*\.?\d+)\s*\/\s*(\d*\.?\d+)$/);
    return f ? Number(f[1]) / Number(f[2]) : t === "" ? NaN : Number(t);
  };
  const norm = (s) => " " + String(s).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + " ";
  const essay = (q, v) => {
    const text = norm(v), words = text.trim() ? text.trim().split(" ").length : 0, hits = q.kw.map((g) => g.some((k) => text.includes(norm(k))));
    const got = hits.filter(Boolean).length, need = q.mk || q.kw.length;
    return { words, hits, got, need, pass: got >= need && words >= q.mw };
  };
  const grade = {
    mc: (q, v) => v === q.a,
    ms: (q, v) => v.length === q.a.length && q.a.every((i) => v.includes(i)),
    fb: (q, v) => q.a.includes(v.trim().toLowerCase()),
    in: (q, v) => Math.abs(num(v) - q.a) <= Math.abs(q.a) * q.tol / 100 + 1e-9,
    order: (q, v) => v.every((x, i) => x === i),
    match: (q, v) => q.pairs.every((_, i) => v[i] === i),
    classify: (q, v) => q.items.every((x, i) => v[i] === x[1]),
    essay: (q, v) => essay(q, v).pass,
  };
  const ready = (t, q, v) => t === "mc" ? v !== null : t === "ms" ? v.length > 0 : t === "order" ? true : t === "match" ? Object.keys(v).length === q.pairs.length : t === "classify" ? Object.keys(v).length === q.items.length : v.trim() !== "";
  const blank = (t, q) => t === "mc" ? null : t === "ms" ? [] : t === "order" ? shuffle(q.o.length) : t === "match" || t === "classify" ? {} : "";
  const answer = (t, q) => t === "fb" ? q.a[0] : t === "in" ? q.a + (q.u ? " " + q.u : "") : "";

  const subjectsBox = root.querySelector("[data-trial-subjects]"), typesBox = root.querySelector("[data-trial-types]"), card = root.querySelector("[data-trial-card]"), xpBox = root.querySelector("[data-trial-xp]");
  const results = SUBJECTS.map(() => ({}));
  let s = 0, t = 0, xp = 0, value, right, selected, checked, body, check;

  const subjectButtons = SUBJECTS.map((x, i) => {
    const b = btn("t-subject", "", () => { s = i; t = Math.max(0, TYPES.findIndex(([k]) => !(k in results[i]))); open(); });
    b.style.setProperty("--c", x.c); b.append(face(x.who, 44), el("span", "", x.name), el("small")); subjectsBox.append(b); return b;
  });
  const typeButtons = TYPES.map(([, label], i) => { const b = btn("t-type", label, () => { t = i; open(); }); typesBox.append(b); return b; });
  const scrollTo = (box, b) => box.scrollTo({ left: b.offsetLeft - (box.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });

  function tabs() {
    subjectButtons.forEach((b, i) => { b.setAttribute("aria-pressed", i === s); b.lastChild.textContent = Object.keys(results[i]).length + "/8"; });
    typeButtons.forEach((b, i) => {
      const r = results[s][TYPES[i][0]];
      b.setAttribute("aria-pressed", i === t); b.classList.toggle("ok", r === true); b.classList.toggle("no", r === false);
      b.setAttribute("aria-label", TYPES[i][1] + (r === undefined ? "" : ": " + (r ? W.correct : W.wrong)));
    });
    root.style.setProperty("--c", SUBJECTS[s].c); xpBox.textContent = xp + " XP";
  }

  function open(focus) {
    const type = TYPES[t][0], q = SUBJECTS[s].q[type];
    value = blank(type, q); right = type === "match" ? shuffle(q.pairs.length) : null; selected = null; checked = false;
    tabs(); scrollTo(typesBox, typeButtons[t]); scrollTo(subjectsBox, subjectButtons[s]);
    const top = el("div", "q-top"), bubble = el("div", "q-bubble"), foot = el("div", "q-foot");
    const ask = el("span", "", q.q); if (AR) { ask.dir = "ltr"; ask.lang = "en"; } bubble.append(el("small", "", TYPES[t][1]), ask); bubble.tabIndex = -1; top.append(face(SUBJECTS[s].who, 88), bubble);
    body = el("div", "q-body"); if (AR) { body.dir = "ltr"; body.lang = "en"; } check = btn("q-next q-check", W.check, submit); foot.append(el("span", "", HELP[type]), check);
    card.replaceChildren(top, body, foot); draw(); if (focus) bubble.focus({ preventScroll: true });
  }

  // Rebuild the answer area; keep keyboard focus on the control that was used.
  function set(v, key) { value = v; draw(); if (key) body.querySelector(`[data-k="${key}"]`)?.focus({ preventScroll: true }); }
  function draw() {
    const type = TYPES[t][0], q = SUBJECTS[s].q[type]; body.replaceChildren(); check.disabled = !ready(type, q, value);
    const option = (cls, text, key, fn, on) => { const b = btn(cls, "", fn); b.append(el("span", "", text)); b.dataset.k = key; b.disabled = checked; if (on != null) b.setAttribute("aria-pressed", on); return b; };

    if (type === "mc" || type === "ms") {
      const box = el("div", "q-opts"), multi = type === "ms";
      q.o.forEach((text, i) => {
        const on = multi ? value.includes(i) : value === i, good = multi ? q.a.includes(i) : q.a === i;
        const b = option("q-opt" + (multi ? " multi" : ""), text, "o" + i, () => set(multi ? (on ? value.filter((x) => x !== i) : [...value, i]) : i, "o" + i), on);
        if (checked && (good || on)) { b.classList.add(good ? "ok" : "no"); b.append(mark(good)); }
        box.append(b);
      });
      body.append(box);
    } else if (type === "fb" || type === "in") {
      const row = el("div", "q-field"), input = el("input");
      input.type = "text"; input.value = value; input.disabled = checked; input.autocomplete = "off"; input.setAttribute("autocapitalize", "off"); input.setAttribute("aria-label", W.answer);
      input.inputMode = type === "in" ? "decimal" : "text"; input.placeholder = type === "in" ? W.number : W.word;
      input.addEventListener("input", () => { value = input.value; check.disabled = !ready(type, q, value); });
      input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !check.disabled) { e.preventDefault(); submit(); } });
      if (checked) input.classList.add(results[s][type] ? "ok" : "no");
      row.append(input); if (q.u) row.append(el("b", "", q.u)); body.append(row);
    } else if (type === "order") {
      const list = el("ol", "q-order");
      value.forEach((oi, k) => {
        const li = el("li"); li.append(el("b", "", k + 1), el("span", "", q.o[oi]));
        if (checked) { li.classList.add(oi === k ? "ok" : "no"); li.append(mark(oi === k)); }
        else [["▲", -1, W.up], ["▼", 1, W.down]].forEach(([icon, d, word]) => {
          const b = btn("", icon, () => { const v = [...value]; [v[k], v[k + d]] = [v[k + d], v[k]]; set(v, oi + word); if (document.activeElement === document.body) body.querySelector(`[data-k^="${oi}"]:not(:disabled)`)?.focus({ preventScroll: true }); });
          b.dataset.k = oi + word; b.disabled = k + d < 0 || k + d >= value.length; b.setAttribute("aria-label", AR ? AR.move(q.o[oi], word) : `Move “${q.o[oi]}” ${word}`); li.append(b);
        });
        list.append(li);
      });
      body.append(list);
      if (checked && !results[s][type]) body.append(solution(q.o.map((x, i) => [i + 1, x])));
    } else if (type === "match") {
      const grid = el("div", "q-match"), a = el("div"), b = el("div");
      q.pairs.forEach(([text], i) => {
        const c = option("q-card", text, "l" + i, () => { const v = { ...value }; const had = i in v; delete v[i]; selected = selected === i && !had ? null : i; set(v, "l" + i); }, selected === i);
        if (i in value) c.dataset.pair = i; if (checked) { c.classList.add(value[i] === i ? "ok" : "no"); c.append(mark(value[i] === i)); } a.append(c);
      });
      right.forEach((pi) => {
        const from = Object.keys(value).find((k) => value[k] === pi);
        const c = option("q-card", q.pairs[pi][1], "r" + pi, () => {
          if (selected === null) return; const v = { ...value }; if (from !== undefined) delete v[from]; v[selected] = pi; selected = null; set(v, "r" + pi);
        });
        if (from !== undefined) c.dataset.pair = from; if (checked) c.classList.add(Number(from) === pi ? "ok" : "no"); b.append(c);
      });
      grid.append(a, b); body.append(grid);
      if (checked && !results[s][type]) body.append(solution(q.pairs));
    } else if (type === "classify") {
      const list = el("div", "q-sort");
      q.items.forEach(([text, good], i) => {
        const row = el("div"), group = el("div"); row.append(el("b", "", text), group); group.setAttribute("role", "group"); group.setAttribute("aria-label", text);
        q.buckets.forEach((name, bi) => {
          const c = option("q-chip", name, "c" + i + bi, () => set({ ...value, [i]: bi }, "c" + i + bi), value[i] === bi);
          if (checked) { if (bi === good) c.classList.add("ok"); else if (value[i] === bi) c.classList.add("no"); } group.append(c);
        });
        if (checked) row.append(mark(value[i] === good)); list.append(row);
      });
      body.append(list);
    } else {
      const area = el("textarea"), count = el("p", "q-count"); area.rows = 5; area.value = value; area.disabled = checked; area.placeholder = W.essay; area.setAttribute("aria-label", W.answer);
      const words = () => { count.textContent = AR ? AR.words(essay(q, value).words, q.mw) : `${essay(q, value).words} words, at least ${q.mw} needed`; };
      area.addEventListener("input", () => { value = area.value; check.disabled = !ready(type, q, value); words(); });
      words(); body.append(area, count);
      if (checked) {
        const r = essay(q, value), points = el("div", "q-points"); points.append(el("b", "", AR ? AR.points(r.got, r.need) : `${r.got} of ${r.need} key points covered`));
        q.kw.forEach((g, i) => { const p = el("span", r.hits[i] ? "ok" : "", g[0]); p.prepend(mark(r.hits[i])); points.append(p); });
        if (r.words < q.mw) points.append(el("em", "", W.short)); body.append(points);
      }
    }
  }
  const solution = (pairs) => { const d = el("div", "q-solution"); pairs.forEach(([a, b]) => { const p = el("span"); p.append(el("b", "", a), ": " + b); d.append(p); }); return d; };

  function submit() {
    const type = TYPES[t][0], q = SUBJECTS[s].q[type], ok = grade[type](q, value), first = !(type in results[s]);
    checked = true; if (first && ok) xp += 20; results[s][type] = ok; draw(); tabs();
    const foot = card.querySelector(".q-foot"), msg = el("div"); foot.className = "q-foot " + (ok ? "ok" : "no"); msg.setAttribute("role", "status");
    msg.append(el("b", "", ok ? W.good + (first ? " +20" : "") : W.bad));
    const given = answer(type, q); msg.append(el("span", "", (!ok && given ? AR ? AR.given(given) : `Answer: ${given}. ` : "") + q.e));
    const nextType = TYPES.findIndex(([k]) => !(k in results[s]));
    const next = btn("q-next", nextType < 0 ? W.finish : W.next, () => { if (nextType < 0) done(); else { t = nextType; open(true); } });
    foot.replaceChildren(msg, next); next.focus({ preventScroll: true });
  }

  function done() {
    const got = Object.values(results[s]).filter(Boolean).length, nextSubject = SUBJECTS.findIndex((_, i) => Object.keys(results[i]).length < 8), box = el("div", "q-done");
    box.append(face(SUBJECTS[s].who, 130), el("h3", "", AR ? AR.score(got, SUBJECTS[s].name) : `${got} out of 8 in ${SUBJECTS[s].name}.`), el("p", "", W.done));
    if (nextSubject >= 0) box.append(btn("q-next", AR ? AR.tryNext(SUBJECTS[nextSubject].name) : "Try " + SUBJECTS[nextSubject].name, () => { s = nextSubject; t = TYPES.findIndex(([k]) => !(k in results[s])); open(true); }));
    else { const a = el("a", "q-next", W.get); a.href = "/download/"; box.append(a); }
    card.replaceChildren(box); box.querySelector(".q-next").focus({ preventScroll: true });
  }

  open();
})();
