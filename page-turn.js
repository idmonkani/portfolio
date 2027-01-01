/* Switching pages. On the click this notes the page's colour, the direction and how far the menu pill has to
   travel; a small script in the next page's head reads the note, and motion.css does the rest. Nothing waits. */
(() => {
  const root = document.documentElement;
  if (root.classList.contains("swap")) setTimeout(() => root.classList.remove("swap", "swap-next", "swap-prev", "swap-open", "swap-shut"), 1000);
  const TABS = ["/", "/about", "/work"];
  const tabOf = (p) => (TABS.includes(p) ? TABS.indexOf(p) : 2);       // case studies and websites live under Work
  const NAVY = "#0c0e2b";
  const solid = (el) => { for (; el; el = el.parentElement) { const c = getComputedStyle(el).backgroundColor; if (!/, 0(\.\d+)?\)|transparent/.test(c)) return c; } };
  addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || matchMedia("(prefers-reduced-motion: reduce)").matches || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === "_blank" ||
        a.origin !== location.origin || a.pathname === location.pathname || /\.\w+$/.test(a.pathname)) return;
    const from = location.pathname, to = a.pathname, i = tabOf(from), j = tabOf(to);
    const deep = (p) => !TABS.includes(p);
    const dir = deep(to) && !deep(from) ? "open" : deep(from) && to === "/work" ? "shut" : j < i ? "prev" : "next";
    const card = a.closest(".cs-card");
    const home = from === "/" && scrollY < innerHeight * 0.6;
    const probe = document.createElement("i");
    probe.style.color = (card && getComputedStyle(card).getPropertyValue("--c").trim()) || (home ? "var(--brand)" : !deep(from) && i ? NAVY : solid(document.elementFromPoint(innerWidth / 2, innerHeight * 0.6)) || "#f7f8fa");
    (card || document.body).append(probe);
    const c = getComputedStyle(probe).color, [r, g, bl] = c.match(/[\d.]+/g).map(Number);
    probe.remove();
    const links = [...document.querySelectorAll(".nav a:not(.ic)")], p = links.find((l) => l.pathname === TABS[i]), q = links.find((l) => l.pathname === TABS[j]);
    try {
      sessionStorage.setItem("ac-hop", JSON.stringify({ to, t: Date.now(), dir, v: {
        "--sw-c": c, "--sw-e": bl > 120 && bl > r * 2 && bl > g * 2 ? "var(--lime)" : "var(--brand)",
        "--sw-pill": p && q ? Math.round(p.getBoundingClientRect().left - q.getBoundingClientRect().left) + "px" : "0px",
      } }));
    } catch (_) {}
  });
})();
