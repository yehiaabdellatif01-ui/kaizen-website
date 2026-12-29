(() => {
  const ar = document.documentElement.lang === "ar";
  // Sample questions: tap an option to answer. Without scripts the "Show the answer" text still works.
  document.querySelectorAll("[data-samples] > li").forEach((item) => {
    const right = Number(item.dataset.answer), options = [...item.querySelectorAll(":scope > ul > li")], details = item.querySelector("details");
    options.forEach((option, i) => {
      const button = document.createElement("button");
      button.type = "button"; button.append(...option.childNodes); option.append(button);
      button.addEventListener("click", () => {
        options.forEach((o) => { o.firstChild.disabled = true; });
        options[right].classList.add("ok");
        if (i !== right) option.classList.add("no");
        item.classList.add("is-answered"); details.open = true;
        details.querySelector("summary").textContent = i === right ? (ar ? "إجابة صحيحة!" : "Correct!") : (ar ? "إجابة غير صحيحة، لا بأس." : "Not quite, and that’s fine.");
      });
    });
  });

  const blocks = document.querySelectorAll(".subject-block, .closing-cta");
  const seen = new IntersectionObserver((list) => list.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); seen.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  blocks.forEach((b) => { b.classList.add("rises"); seen.observe(b); });
})();
