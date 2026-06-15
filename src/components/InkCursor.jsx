import { useEffect, useRef } from "react";

// One-organism ink cursor: head droplet + trail drawn on the same canvas,
// same frame. Trail thickness follows speed (fast = thin streak, slow = pool).
// Hover = splatter ring. Click = ink burst + fading stain.
export default function InkCursor() {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const INK = "26, 23, 20";
    const PAPER = "245, 240, 230";
    const ACCENT = "200, 80, 30";

    let mouse = { x: -100, y: -100 };
    let head = { x: -100, y: -100 };
    let speed = 0;
    let trail = [];
    let splats = []; // click bursts
    let stains = []; // lingering marks
    let ringT = 0; // hover splatter ring 0..1
    let hovering = false;
    let onDark = false;
    let raf;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const onMove = (e) => {
      mouse = { x: e.clientX, y: e.clientY };
      const t = e.target;
      hovering = !!(t.closest && t.closest("a, button, [data-cursor]"));
      onDark = !!(t.closest && t.closest(".torn-body, .contact, .dark"));
    };
    window.addEventListener("mousemove", onMove);

    const onDown = (e) => {
      const n = 10 + Math.floor(Math.random() * 6);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = 2 + Math.random() * 5;
        splats.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 1.5,
          r: 1.5 + Math.random() * 3.5,
          life: 1,
        });
      }
      stains.push({
        x: e.clientX,
        y: e.clientY,
        r: 7 + Math.random() * 9,
        life: 1,
        squish: 0.6 + Math.random() * 0.8,
        rot: Math.random() * Math.PI,
      });
    };
    window.addEventListener("mousedown", onDown);

    const tick = () => {
      const W = window.innerWidth;
      const H = window.innerHeight;
      ctx.clearRect(0, 0, W, H);

      // head chases mouse — trail is laid by the head itself, so they never separate
      const dx = mouse.x - head.x;
      const dy = mouse.y - head.y;
      head.x += dx * 0.35;
      head.y += dy * 0.35;
      const inst = Math.hypot(dx, dy);
      speed += (inst - speed) * 0.2;

      trail.push({ x: head.x, y: head.y, sp: speed, life: 1 });
      if (trail.length > 90) trail.shift();

      const col = onDark ? PAPER : INK;

      // trail — wet ink ribbon, width inverse to speed
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let i = 1; i < trail.length; i++) {
        const p0 = trail[i - 1];
        const p1 = trail[i];
        const w = Math.max(0.6, 7 - p1.sp * 0.18) * p1.life;
        ctx.strokeStyle = `rgba(${col}, ${0.55 * p1.life})`;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      trail.forEach((p) => (p.life -= 0.018));
      trail = trail.filter((p) => p.life > 0);

      // head — droplet that pools bigger when slow
      const headR = Math.max(3.2, 7.5 - speed * 0.12);
      ctx.fillStyle = `rgba(${col}, 0.95)`;
      ctx.beginPath();
      ctx.ellipse(head.x, head.y, headR, headR * 1.15, Math.atan2(dy, dx) + Math.PI / 2, 0, Math.PI * 2);
      ctx.fill();
      // droplet tail tip
      ctx.beginPath();
      ctx.ellipse(
        head.x - dx * 0.12,
        head.y - dy * 0.12,
        headR * 0.4,
        headR * 0.4,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // hover splatter ring — droplets orbit out from the head
      ringT += ((hovering ? 1 : 0) - ringT) * 0.12;
      if (ringT > 0.02) {
        const drops = 7;
        for (let i = 0; i < drops; i++) {
          const a = (i / drops) * Math.PI * 2 + ringT * 1.2;
          const dist = 16 + ringT * 14 + Math.sin(Date.now() * 0.004 + i) * 3;
          const r = (1.6 + (i % 3)) * ringT;
          ctx.fillStyle = `rgba(${ACCENT}, ${0.85 * ringT})`;
          ctx.beginPath();
          ctx.arc(head.x + Math.cos(a) * dist, head.y + Math.sin(a) * dist, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // click splats
      splats.forEach((s) => {
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.25;
        s.vx *= 0.96;
        s.life -= 0.03;
        ctx.fillStyle = `rgba(${col}, ${Math.max(s.life, 0) * 0.8})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2);
        ctx.fill();
      });
      splats = splats.filter((s) => s.life > 0);

      // stains — soak in then fade
      stains.forEach((st) => {
        st.life -= 0.008;
        const grow = 1 + (1 - st.life) * 0.5;
        ctx.save();
        ctx.translate(st.x, st.y);
        ctx.rotate(st.rot);
        ctx.scale(1, st.squish);
        ctx.fillStyle = `rgba(${col}, ${Math.max(st.life, 0) * 0.25})`;
        ctx.beginPath();
        ctx.arc(0, 0, st.r * grow, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      stains = stains.filter((s) => s.life > 0);

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 9500,
      }}
    />
  );
}
