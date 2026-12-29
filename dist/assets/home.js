(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const onceSeen = (els, fn, threshold = 0.2) => {
    const io = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } }), { threshold });
    els.forEach((el) => io.observe(el));
  };

  // Rise in; neighbours follow each other slightly
  $$("[data-rise]").forEach((el) => {
    const i = [...el.parentElement.children].filter((c) => c.hasAttribute("data-rise")).indexOf(el);
    el.style.setProperty("--d", (i % 3) * 90 + "ms");
  });
  onceSeen($$("[data-rise], [data-draw]"), (el) => el.classList.add("is-in"), 0.12);

  onceSeen($$("[data-count]"), (el) => {
    const end = Number(el.dataset.count), t0 = performance.now();
    if (calm) return;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / 1400), v = Math.round(end * (1 - Math.pow(1 - k, 4)));
      el.textContent = v.toLocaleString("en");
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, 0.6);

  // Hero phone follows the pointer
  const stage = $("[data-tilt]");
  if (stage && !calm && matchMedia("(hover: hover)").matches) {
    $(".h-hero").addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height;
      stage.style.setProperty("--rx", (Math.max(-1, Math.min(1, x)) * 9).toFixed(2));
      stage.style.setProperty("--ry", (Math.max(-1, Math.min(1, y)) * -6).toFixed(2));
    });
  }

  // Story: the step in the middle of the window drives the phone
  const steps = $$(".h-step"), screens = $$("[data-story-screen] img"), halo = $(".h-halo");
  const colours = ["#f0c9bd", "#c3cfe3", "#c5dccb", "#e6d9ab"];
  const coloursDark = ["#5a2519", "#22365a", "#23452f", "#4d3f12"];
  let current = 0;
  const show = (i) => {
    current = i;
    steps.forEach((s, k) => s.classList.toggle("is-on", k === i));
    screens.forEach((s, k) => s.classList.toggle("is-on", k === i));
    halo.style.setProperty("--halo", (document.documentElement.dataset.theme === "dark" ? coloursDark : colours)[i]);
  };
  show(0);
  const mid = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) show(Number(e.target.dataset.step)); }), { rootMargin: "-48% 0px -48% 0px" });
  steps.forEach((s) => mid.observe(s));
  new MutationObserver(() => show(current)).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  // 1% curve
  const curve = $("[data-curve]");
  if (curve) {
    const line = $("[data-line]", curve), area = $("[data-area]", curve), dot = $("[data-dot]", curve), range = $("[data-range]", curve);
    const grow = (d) => Math.pow(1.01, d), X = (d) => (d / 365) * 600, Y = (d) => 350 - ((grow(d)) / grow(365)) * 330;
    const draw = (days) => {
      let p = "M0 " + Y(0).toFixed(1);
      for (let d = 5; d < days; d += 5) p += "L" + X(d).toFixed(1) + " " + Y(d).toFixed(1);
      p += "L" + X(days).toFixed(1) + " " + Y(days).toFixed(1);
      line.setAttribute("d", p); area.setAttribute("d", p + "V350H0Z");
      dot.setAttribute("cx", X(days)); dot.setAttribute("cy", Y(days));
      $("[data-growth]").textContent = grow(days).toFixed(days > 100 ? 1 : 2) + "×"; $("[data-days]").textContent = Math.round(days);
      range.value = Math.round(days);
    };
    let run = 0;
    range.addEventListener("input", () => { cancelAnimationFrame(run); draw(Number(range.value)); });
    draw(calm ? 365 : 1);
    if (!calm) onceSeen([curve], () => {
      const t0 = performance.now();
      const tick = (t) => { const k = Math.max(0, Math.min(1, (t - t0) / 2400)); draw(1 + 364 * (1 - Math.pow(1 - k, 2))); if (k < 1) run = requestAnimationFrame(tick); };
      run = requestAnimationFrame(tick);
    }, 0.5);
  }

  // Tutor types, then answers
  const chat = $("[data-chat]");
  if (chat && !calm) { chat.classList.add("is-typing"); onceSeen([chat], () => setTimeout(() => chat.classList.remove("is-typing"), 1900), 0.5); }

  // Class board: answers arrive, chart, scoreboard, repeat (only while visible)
  const board = $("[data-board]");
  if (board) {
    const count = $("[data-board-count]"), time = $("[data-board-time]"); let timer = 0, t = 0;
    const paint = () => {
      const answers = Math.min(14, Math.max(0, Math.floor((t - 5) / 2)));
      count.textContent = answers + "/14 answers"; time.style.transform = `scaleX(${Math.max(0, 1 - t / 42)})`;
      board.classList.toggle("is-reveal", t >= 36 && t < 62); board.classList.toggle("is-rank", t >= 62);
    };
    if (calm) { t = 36; paint(); }
    else new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) timer = setInterval(() => { t = (t + 1) % 92; paint(); }, 130);
    }, { threshold: 0.25 }).observe(board);
  }
})();
