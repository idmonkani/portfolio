/* Case study images: tap to open the large version, drag to look around. The large file loads only when opened. */
(() => {
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".sc-zoom");
    if (!btn) return;
    const smalls = btn.querySelectorAll("img"), box = document.createElement("dialog"), pan = document.createElement("div"), x = document.createElement("button");
    box.className = "zoom"; box.setAttribute("aria-label", smalls[0].alt);
    pan.className = "zoom-pan";
    const tall = smalls[0].getAttribute("height") > smalls[0].getAttribute("width") * 1.3;
    btn.dataset.full.split(" ").forEach((src, i) => {
      const img = new Image(), w = +smalls[i].getAttribute("width"), h = +smalls[i].getAttribute("height");
      img.alt = smalls[i].alt; img.width = w; img.height = h; img.src = src;
      if (tall) img.className = "tall";   // phone screens fit the window, wide ones pan
      pan.append(img);
    });
    x.type = "button"; x.className = "zoom-x"; x.setAttribute("aria-label", "Close");
    x.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    box.append(x, pan); document.body.append(box);
    x.addEventListener("click", () => box.close());
    pan.addEventListener("click", (ev) => { if (ev.target === pan) box.close(); });
    box.addEventListener("close", () => { box.remove(); btn.focus({ preventScroll: true }); });
    box.showModal();
  });
})();
