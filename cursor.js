/* Custom cursor: a lime arrow with a "YOU ✦" name tag that trails behind it,
   like a collaborator cursor. The tag changes on things you can click or drag.
   Only on devices with a real mouse; touch screens keep their normal behaviour. */
(() => {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;

  const arrow = document.createElement("div");
  arrow.className = "cur";
  arrow.setAttribute("aria-hidden", "true");
  arrow.innerHTML = '<svg viewBox="0 0 32 34"><path d="M3 3 L28 15.5 L16.5 18.5 L11 30 Z" /></svg>';
  const tag = document.createElement("div");
  tag.className = "cur-tag";
  tag.setAttribute("aria-hidden", "true");
  tag.innerHTML = '<span class="cur-label">YOU</span><i>✦</i>';
  document.body.append(arrow, tag);
  root.classList.add("has-cursor");
  const label = tag.querySelector(".cur-label");

  const CLICK = 'a, button, [role="button"], summary, label, select, [data-cursor]';
  const DRAG = ".stk-wrap, .pass, .sticker";
  const TEXT = 'input, textarea, [contenteditable="true"]';

  let x = -100, y = -100, tx = -100, ty = -100, seen = false, raf = 0, word = "YOU";
  function setWord(w) { if (w !== word) { word = w; label.textContent = w; } }

  function tick() {
    const k = still ? 1 : 0.2;
    tx += (x - tx) * k; ty += (y - ty) * k;
    tag.style.transform = "translate3d(" + tx + "px," + ty + "px,0)";
    raf = Math.abs(x - tx) + Math.abs(y - ty) > 0.1 ? requestAnimationFrame(tick) : 0;
  }

  addEventListener("pointermove", (e) => {
    if (e.pointerType && e.pointerType !== "mouse") return;
    x = e.clientX; y = e.clientY;
    arrow.style.transform = "translate3d(" + x + "px," + y + "px,0)";
    if (!seen) { seen = true; tx = x; ty = y; root.classList.add("cur-on"); }
    if (!raf) raf = requestAnimationFrame(tick);

    const t = e.target instanceof Element ? e.target : null;
    const text = t && t.closest(TEXT);
    root.classList.toggle("cur-text", !!text);
    const custom = t && t.closest("[data-cursor]");
    const drag = t && t.closest(DRAG);
    const click = t && t.closest(CLICK);
    if (custom) setWord(custom.getAttribute("data-cursor"));
    else if (drag) setWord("DRAG");
    else if (click) setWord(click.classList.contains("cs-card") ? "READ ↗" : "CLICK");
    else setWord("YOU");
    root.classList.toggle("cur-hot", !!(custom || drag || click));
  }, { passive: true });

  addEventListener("pointerdown", () => root.classList.add("cur-down"));
  addEventListener("pointerup", () => root.classList.remove("cur-down"));
  document.addEventListener("mouseleave", () => { root.classList.remove("cur-on"); seen = false; });
  addEventListener("blur", () => { root.classList.remove("cur-on"); seen = false; });
})();
