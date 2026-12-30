(() => {
  const art = document.querySelector(".art"),
    ghost = art.querySelector(".mascot");
  const links = art.querySelectorAll(".links"),
    joint = art.querySelector(".joint"),
    hand = art.querySelector(".hand"),
    jaw = art.querySelector(".jaw");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false,
    frame,
    last = 0,
    aim = 0,
    until = 0,
    x = 310,
    y = 290,
    w = 230,
    h = 320;
  function track(e) {
    aim = Math.max(-1, Math.min(1, (2 * e.clientX) / innerWidth - 1));
    until = performance.now() + 2200;
  }
  function draw(t) {
    const dt = Math.min(50, t - last);
    last = t;
    const phase = t / 680,
      snap = Math.max(0, Math.cos(phase)) ** 24;
    const u = t < until ? aim : Math.sin(phase * 0.68);
    x += (293 + 40 * u + 22 * snap - x) * (1 - Math.exp(-dt / 110));
    y +=
      (297 - 37 * u - 32 * snap + 7 * Math.sin(phase * 2) - y) *
      (1 - Math.exp(-dt / 110));
    ghost.style.transform =
      "translate(" + (x - 62) / 1.24 + "%," + (y - 62) / 1.24 + "%)";
    w += (x - 75 - w) * (1 - Math.exp(-dt / 270));
    h += (y + 14 - h) * (1 - Math.exp(-dt / 270));
    // Keep the elbow below the portrait and inside the frame.
    const dx = w - 72,
      dy = h - 339,
      k = Math.min((379 - 339 - dy / 2) / dx, Math.sqrt(Math.max(0, 116 ** 2 / (dx * dx + dy * dy) - 0.25)));
    const a = 72 + dx / 2 - dy * k,
      b = 339 + dy / 2 + dx * k;
    for (const link of links)
      link.setAttribute("d", `M72 339L${a} ${b}L${w} ${h}`);
    joint.setAttribute("cx", a);
    joint.setAttribute("cy", b);
    hand.setAttribute(
      "transform",
      `translate(${w} ${h}) rotate(${(Math.atan2(y - h, x - w) * 180) / Math.PI})`,
    );
    const gap = 20 - 17 * snap;
    jaw.setAttribute("d", `M0 0L18 -22L38 -${gap}M0 0L18 22L38 ${gap}`);
    frame = requestAnimationFrame(draw);
  }
  function sync() {
    cancelAnimationFrame(frame);
    art.classList.toggle("chasing", !motion.matches);
    if (motion.matches) ghost.style.transform = "";
    else if (visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(art);
  motion.onchange = sync;
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("pointermove", track);
  window.addEventListener("pointerdown", track);
})();
