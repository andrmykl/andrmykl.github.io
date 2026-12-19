(() => {
  const canvas = document.getElementById("flow-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let cols = 0;
  let rows = 0;
  let field = new Float32Array(0);
  let pointer = { x: -9999, y: -9999, active: false };
  let rafId = null;

  // Isotropic physical length scale (CSS pixels) so vortices keep identical
  // natural proportions on phones, tablets, and ultrawide desktops.
  const SCALE = 380;

  // Marching squares lookup table: pairs of edge indices (0:top, 1:right, 2:bottom, 3:left)
  const CASES = [
    [],
    [[3, 2]],
    [[2, 1]],
    [[3, 1]],
    [[0, 1]],
    [[3, 0], [1, 2]],
    [[0, 2]],
    [[3, 0]],
    [[0, 3]],
    [[0, 2]],
    [[0, 1], [2, 3]],
    [[0, 1]],
    [[1, 3]],
    [[1, 2]],
    [[2, 3]],
    [],
  ];

  // Isotropic multi-vortex 2D Euler streamfunction psi(px, py, t)
  function evalPsi(px, py, t, pointerPx, pointerPy) {
    const v0x = -0.22 + 0.08 * Math.sin(t * 0.34);
    const v0y = -0.10 + 0.06 * Math.cos(t * 0.29);

    const v1x = 0.26 + 0.08 * Math.cos(t * 0.26 + 1.1);
    const v1y = 0.06 - 0.06 * Math.sin(t * 0.31);

    const v2x = -0.95 + 0.09 * Math.cos(t * 0.32 + 0.4);
    const v2y = -0.05 + 0.07 * Math.sin(t * 0.27);

    const v3x = 0.96 + 0.09 * Math.sin(t * 0.36 + 2.1);
    const v3y = -0.13 + 0.07 * Math.cos(t * 0.25 + 0.7);

    const v4x = -1.68 + 0.08 * Math.sin(t * 0.29 + 1.5);
    const v4y = 0.09 + 0.06 * Math.cos(t * 0.33);

    const v5x = 1.68 + 0.08 * Math.cos(t * 0.30 + 2.6);
    const v5y = 0.08 - 0.06 * Math.sin(t * 0.28);

    const g0 = 0.98 * Math.exp(-((px - v0x) ** 2 + (py - v0y) ** 2) / 0.24);
    const g1 = -1.02 * Math.exp(-((px - v1x) ** 2 + (py - v1y) ** 2) / 0.26);
    const g2 = -0.92 * Math.exp(-((px - v2x) ** 2 + (py - v2y) ** 2) / 0.30);
    const g3 = 0.92 * Math.exp(-((px - v3x) ** 2 + (py - v3y) ** 2) / 0.28);
    const g4 = 0.78 * Math.exp(-((px - v4x) ** 2 + (py - v4y) ** 2) / 0.32);
    const g5 = -0.78 * Math.exp(-((px - v5x) ** 2 + (py - v5y) ** 2) / 0.32);

    const shear = 0.22 * py + 0.085 * Math.sin(px * 2.4 + t * 0.22) * Math.cos(py * 2.2);

    let p = g0 + g1 + g2 + g3 + g4 + g5 + shear;
    if (pointer.active) {
      p += 0.35 * Math.exp(-((px - pointerPx) ** 2 + (py - pointerPy) ** 2) / 0.14);
    }
    return p;
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    width = Math.max(rect.width, 280);
    height = Math.max(rect.height, 260);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cell = width < 640 ? 10 : 14;
    cols = Math.ceil(width / cell);
    rows = Math.ceil(height / cell);
    field = new Float32Array((cols + 1) * (rows + 1));
  }

  function interp(v0, v1, level) {
    const d = v1 - v0;
    if (Math.abs(d) < 1e-6) return 0.5;
    return Math.max(0, Math.min(1, (level - v0) / d));
  }

  function edgePoint(edge, x, y, dx, dy, tl, tr, br, bl, level) {
    if (edge === 0) return [x + interp(tl, tr, level) * dx, y];
    if (edge === 1) return [x + dx, y + interp(tr, br, level) * dy];
    if (edge === 2) return [x + interp(bl, br, level) * dx, y + dy];
    return [x, y + interp(tl, bl, level) * dy];
  }

  const levels = [];
  for (let i = -8; i <= 8; i++) {
    levels.push(i * 0.115);
  }

  function render(timeMs) {
    const t = reducedMotion ? 0.6 : timeMs * 0.00055 + 0.6;
    ctx.clearRect(0, 0, width, height);

    const dx = width / cols;
    const dy = height / rows;
    const cx = width * 0.5;
    const cy = height * 0.44;
    const pointerPx = (pointer.x - cx) / SCALE;
    const pointerPy = (pointer.y - cy) / SCALE;

    for (let r = 0; r <= rows; r++) {
      const py = (r * dy - cy) / SCALE;
      const rowOffset = r * (cols + 1);
      for (let c = 0; c <= cols; c++) {
        const px = (c * dx - cx) / SCALE;
        field[rowOffset + c] = evalPsi(px, py, t, pointerPx, pointerPy);
      }
    }

    for (let li = 0; li < levels.length; li++) {
      const level = levels[li];
      const isMajor = li % 3 === 0;
      ctx.beginPath();

      for (let r = 0; r < rows; r++) {
        const y = r * dy;
        const r0 = r * (cols + 1);
        const r1 = (r + 1) * (cols + 1);
        for (let c = 0; c < cols; c++) {
          const tl = field[r0 + c];
          const tr = field[r0 + c + 1];
          const br = field[r1 + c + 1];
          const bl = field[r1 + c];

          let code = 0;
          if (tl >= level) code |= 8;
          if (tr >= level) code |= 4;
          if (br >= level) code |= 2;
          if (bl >= level) code |= 1;

          const segs = CASES[code];
          if (segs.length === 0) continue;

          const x = c * dx;
          for (let s = 0; s < segs.length; s++) {
            const pA = edgePoint(segs[s][0], x, y, dx, dy, tl, tr, br, bl, level);
            const pB = edgePoint(segs[s][1], x, y, dx, dy, tl, tr, br, bl, level);
            ctx.moveTo(pA[0], pA[1]);
            ctx.lineTo(pB[0], pB[1]);
          }
        }
      }

      ctx.strokeStyle = isMajor ? "rgba(229, 228, 223, 0.145)" : "rgba(229, 228, 223, 0.075)";
      ctx.lineWidth = isMajor ? 0.95 : 0.65;
      ctx.stroke();
    }

    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(render);
    }
  }

  window.addEventListener("resize", () => {
    resize();
    if (reducedMotion) render(0);
  });

  window.addEventListener(
    "pointermove",
    (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = pointer.y >= 0 && pointer.y <= height;
    },
    { passive: true }
  );

  window.addEventListener("pointerleave", () => {
    pointer.active = false;
  });

  resize();
  render(0);

  window.addEventListener("beforeunload", () => {
    if (rafId) window.cancelAnimationFrame(rafId);
  });
})();
