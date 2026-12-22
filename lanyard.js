/* Hanging ID card: swings when the cursor brushes past, stretches when pulled, flips on tap. */
(function () {
  var wrap = document.querySelector("[data-lanyard]");
  if (!wrap) return;
  var rig = wrap.querySelector("[data-rig]");
  var badge = wrap.querySelector("[data-pass]");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  var th = reduce ? 0 : 0.12, w = 0;        // swing angle (rad) and angular speed
  var len = 0, lv = 0;      // extra strap length (px): start at rest
  var dragging = false, moved = 0, grab = null, lastTh = 0, lastT = 0;
  var flipped = false, last = performance.now(), frame = 0, visible = true;
  function wake() {
    if (reduce || !visible || document.hidden || frame) return;
    last = performance.now(); frame = requestAnimationFrame(step);
  }

  function anchor() {
    var r = wrap.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top };
  }

  function render() {
    rig.style.transform = "rotate(" + th.toFixed(4) + "rad)";
    rig.style.setProperty("--stretch", len.toFixed(1) + "px");
  }

  function step(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    var dt = Math.min(0.033, (now - last) / 1000); last = now;
    if (!dragging) {
      w += (-38 * th - 2.6 * w) * dt;       // pendulum with damping
      th += w * dt;
      lv += (-170 * len - 11 * lv) * dt;    // strap springs back to rest length
      len += lv * dt;
    }
    if (!dragging && Math.abs(th) < .002 && Math.abs(w) < .008 && Math.abs(len) < .25 && Math.abs(lv) < .5) {
      th = w = len = lv = 0; render(); return;
    }
    render();
    frame = requestAnimationFrame(step);
  }

  /* brushing past nudges it */
  var px = null, py = null;
  addEventListener("pointermove", function (e) {
    if (reduce || !visible || dragging || e.pointerType === "touch") return;
    var r = badge.getBoundingClientRect(), pad = 40;
    var near = e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad && e.clientY < r.bottom + pad;
    if (near && px !== null) { w += Math.max(-1.2, Math.min(1.2, (e.clientX - px) * 0.018)); wake(); }
    // tilt toward the cursor while hovering
    if (near) {
      var nx = (e.clientX - (r.left + r.width / 2)) / r.width, ny = (e.clientY - (r.top + r.height / 2)) / r.height;
      badge.style.setProperty("--ry", (nx * 22).toFixed(1) + "deg");
      badge.style.setProperty("--rx", (-ny * 14).toFixed(1) + "deg");
    } else {
      badge.style.setProperty("--ry", "0deg");
      badge.style.setProperty("--rx", "0deg");
    }
    px = e.clientX; py = e.clientY;
  }, { passive: true });

  /* pull it */
  badge.addEventListener("pointerdown", function (e) {
    if (e.target.closest("a")) return;      // links on the back stay clickable
    dragging = true; moved = 0; wake();
    var a = anchor();
    grab = { d: Math.hypot(e.clientX - a.x, e.clientY - a.y) - len, x: e.clientX, y: e.clientY };
    lastTh = th; lastT = performance.now();
    badge.setPointerCapture(e.pointerId);
    badge.classList.add("is-grabbed");
  });
  badge.addEventListener("pointermove", function (e) {
    if (!dragging) return;
    var a = anchor();
    var dx = e.clientX - a.x, dy = Math.max(20, e.clientY - a.y);
    moved = Math.max(moved, Math.hypot(e.clientX - grab.x, e.clientY - grab.y));
    th = Math.max(-1.1, Math.min(1.1, Math.atan2(-dx, dy)));
    len = Math.max(-60, Math.min(220, Math.hypot(dx, dy) - grab.d));
    var now = performance.now(), dt = Math.max(0.001, (now - lastT) / 1000);
    w = (th - lastTh) / dt; lastTh = th; lastT = now;
    lv = 0;
    if (reduce) render(); else wake();
  });
  function release(e) {
    if (!dragging) return;
    dragging = false;
    badge.classList.remove("is-grabbed");
    w = Math.max(-8, Math.min(8, w));
    if (moved < 6) flip();
    if (reduce) { th = w = len = lv = 0; render(); } else wake();
  }
  badge.addEventListener("pointerup", release);
  badge.addEventListener("pointercancel", release);

  function flip() {
    flipped = !flipped;
    badge.classList.toggle("is-flipped", flipped);
    w += flipped ? 1.4 : -1.4; wake();
  }
  badge.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); }
  });

  render();
  if (!reduce && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; if (visible) wake(); }, { rootMargin: "100px" }).observe(wrap);
  }
  document.addEventListener("visibilitychange", wake);
  wake();
})();
