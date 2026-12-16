(() => {
  const canvas = document.getElementById("mesh-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let points = [];
  let triangles = [];
  let pointer = { x: -9999, y: -9999, active: false };
  let rafId = null;

  function seeded(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function buildMesh() {
    const rect = canvas.parentElement.getBoundingClientRect();
    width = Math.max(rect.width, 320);
    height = Math.max(rect.height, 240);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const spacing = width < 640 ? 68 : 88;
    const cols = Math.ceil(width / spacing) + 2;
    const rows = Math.ceil(height / spacing) + 2;
    points = [];
    triangles = [];

    for (let r = 0; r <= rows; r++) {
      for (let c = 0; c <= cols; c++) {
        const idx = r * (cols + 1) + c;
        const bx = (c - 0.5) * spacing + (seeded(idx * 2 + 1) - 0.5) * spacing * 0.48;
        const by = (r - 0.5) * spacing + (seeded(idx * 2 + 2) - 0.5) * spacing * 0.48;
        points.push({
          bx,
          by,
          x: bx,
          y: by,
          phase: seeded(idx * 3 + 7) * Math.PI * 2,
          speed: 0.22 + seeded(idx * 5 + 3) * 0.22,
          amp: 2.5 + seeded(idx * 7 + 11) * 3.5,
        });
      }
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i00 = r * (cols + 1) + c;
        const i10 = i00 + 1;
        const i01 = i00 + (cols + 1);
        const i11 = i01 + 1;
        if ((r + c) % 2 === 0) {
          triangles.push([i00, i10, i11], [i00, i11, i01]);
        } else {
          triangles.push([i00, i10, i01], [i10, i11, i01]);
        }
      }
    }
  }

  function render(timeMs) {
    const t = reducedMotion ? 0 : timeMs * 0.00055;
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      p.x = p.bx + Math.cos(t * p.speed + p.phase) * p.amp;
      p.y = p.by + Math.sin(t * p.speed * 0.8 + p.phase) * p.amp;
    }

    for (let i = 0; i < triangles.length; i++) {
      const [aIdx, bIdx, cIdx] = triangles[i];
      const a = points[aIdx];
      const b = points[bIdx];
      const c = points[cIdx];
      const cx = (a.x + b.x + c.x) / 3;
      const cy = (a.y + b.y + c.y) / 3;

      let proximity = 0;
      if (pointer.active) {
        const dist = Math.hypot(cx - pointer.x, cy - pointer.y);
        if (dist < 190) proximity = 1 - dist / 190;
      }

      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.lineTo(c.x, c.y);
      ctx.closePath();

      if (proximity > 0.08) {
        ctx.fillStyle = `rgba(229, 228, 223, ${(proximity * 0.035).toFixed(4)})`;
        ctx.fill();
      }

      const alpha = 0.075 + proximity * 0.14;
      ctx.strokeStyle = `rgba(229, 228, 223, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 0.75;
      ctx.stroke();
    }

    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      let glow = 0;
      if (pointer.active) {
        const d = Math.hypot(p.x - pointer.x, p.y - pointer.y);
        if (d < 170) glow = 1 - d / 170;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.2 + glow * 0.8, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(229, 228, 223, ${(0.18 + glow * 0.32).toFixed(3)})`;
      ctx.fill();
    }

    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(render);
    }
  }

  window.addEventListener("resize", () => {
    buildMesh();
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

  buildMesh();
  render(0);

  window.addEventListener("beforeunload", () => {
    if (rafId) window.cancelAnimationFrame(rafId);
  });
})();
