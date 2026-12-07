/* Curtain loader: counts up while the page loads, then the curtains part and the hero plays in. */
(function () {
  var root = document.documentElement;
  var curtain = document.querySelector("[data-curtain]");
  if (!curtain) { root.classList.remove("is-loading"); return; }
  var count = curtain.querySelector("[data-curtain-count]");
  var bar = curtain.querySelector("[data-curtain-bar]");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  var MIN = reduce ? 300 : 1800;          // always show the curtain at least this long (ms)
  var start = performance.now();
  var loaded = document.readyState === "complete";
  var p = 0, opened = false;

  addEventListener("load", function () { loaded = true; });
  setTimeout(function () { loaded = true; }, 6000);   // slow network: don't wait forever
  curtain.addEventListener("click", function () { loaded = true; MIN = 0; }); // click to skip

  function tick(now) {
    var t = now - start;
    var target = loaded && t >= MIN ? 100 : Math.min(92, (t / MIN) * 92);
    p += (target - p) * 0.14;
    if (target === 100 && p > 99.5) p = 100;
    count.textContent = String(Math.floor(p)).padStart(2, "0");
    bar.style.transform = "scaleX(" + (p / 100).toFixed(3) + ")";
    if (p < 100) requestAnimationFrame(tick);
    else setTimeout(open, 250);
  }

  function open() {
    if (opened) return;
    opened = true;
    curtain.classList.add("is-open");
    // let the hero start playing in just as the curtains part
    setTimeout(function () { root.classList.remove("is-loading"); }, reduce ? 0 : 550);
    setTimeout(function () { curtain.remove(); }, reduce ? 400 : 2600);
  }

  requestAnimationFrame(tick);
})();
