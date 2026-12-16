/* Case study section index: quiet left rail, built from [data-toc] sections */
(() => {
  const secs = [...document.querySelectorAll("[data-toc]")];
  if (secs.length < 3) return;
  const nav = document.createElement("nav");
  nav.className = "toc";
  nav.setAttribute("aria-label", "On this page");
  const ol = document.createElement("ol");
  const links = secs.map((s, i) => {
    if (!s.id) s.id = "s-" + s.dataset.toc.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = "#" + s.id;
    a.innerHTML = '<i aria-hidden="true"></i><span>' + s.dataset.toc + "</span>";
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      s.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", "#" + s.id);
    });
    li.append(a); ol.append(li);
    return a;
  });
  nav.append(ol);
  document.body.append(nav);
  const end = document.querySelector("footer.contact, #contact");
  let cur = -1, ticking = false;
  const update = () => {
    ticking = false;
    const vh = innerHeight, line = vh * 0.38;
    let idx = -1;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) idx = i; });
    const started = secs[0].getBoundingClientRect().top < vh * 0.7;
    const ended = end && end.getBoundingClientRect().top < vh * 0.8;
    nav.classList.toggle("is-on", started && !ended);
    if (idx !== cur) {
      cur = idx;
      links.forEach((a, i) => {
        a.classList.toggle("is-cur", i === idx);
        a.classList.toggle("is-past", i < idx);
        if (i === idx) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
      });
    }
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  update();
})();
