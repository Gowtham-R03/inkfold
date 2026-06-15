import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import "./Hero.css";

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

// hand-lettered single-stroke paths per letter, in pen order —
// drawn as real strokes so the dash reveal reads as handwriting,
// not as a font outline being traced
const LETTERS = [
  // I
  {
    x: 80,
    paths: [
      "M58 47 C 72 43, 90 45, 103 48",
      "M80 46 C 78 86, 83 130, 80 168",
      "M58 167 C 72 170, 90 168, 103 165",
    ],
  },
  // N
  {
    x: 210,
    paths: [
      "M168 168 C 166 128, 170 84, 168 46",
      "M168 46 C 196 88, 224 128, 252 168",
      "M252 168 C 254 128, 250 86, 252 46",
    ],
  },
  // K
  {
    x: 341,
    paths: [
      "M303 45 C 301 88, 305 130, 303 168",
      "M376 48 C 350 80, 327 98, 305 110",
      "M322 100 C 340 122, 360 146, 380 168",
    ],
  },
  // F
  {
    x: 473,
    paths: [
      "M438 46 C 436 88, 440 130, 438 168",
      "M436 47 C 460 43, 486 45, 510 48",
      "M438 104 C 456 101, 476 102, 494 104",
    ],
  },
  // O
  {
    x: 602,
    paths: [
      "M601 44 C 560 47, 551 99, 559 133 C 567 164, 596 172, 615 166 C 645 157, 653 111, 645 79 C 637 53, 621 42, 601 44",
    ],
  },
  // L
  {
    x: 733,
    paths: [
      "M698 46 C 696 88, 700 130, 698 168",
      "M698 166 C 722 170, 746 167, 770 165",
    ],
  },
  // D
  {
    x: 865,
    paths: [
      "M828 46 C 826 88, 830 130, 828 168",
      "M828 47 C 868 42, 904 64, 902 106 C 900 148, 866 172, 828 167",
    ],
  },
];

const FLOURISH = "M130 198 C 350 188, 650 206, 872 192";

// floating torn-paper scraps: [top%, left%, w, h, color, depth, rotate]
const SCRAPS = [
  ["12%", "7%", 150, 110, "var(--kraft)", 0.06, -8],
  ["68%", "12%", 110, 90, "var(--accent)", 0.1, 12],
  ["18%", "78%", 130, 100, "var(--accent)", 0.08, -14],
  ["70%", "82%", 160, 120, "var(--kraft)", 0.05, 7],
  ["42%", "90%", 80, 70, "var(--ink)", 0.12, -4],
  ["48%", "3%", 90, 75, "var(--ink)", 0.11, 16],
];

const SVG_NS = "http://www.w3.org/2000/svg";

// canvas burst of paper shreds + dust when the page rips
function spawnBurst(canvas) {
  const ctx2 = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = canvas.offsetWidth * dpr;
  canvas.height = canvas.offsetHeight * dpr;
  ctx2.scale(dpr, dpr);
  const W = canvas.offsetWidth;
  const H = canvas.offsetHeight;

  const colors = ["#efe7d6", "#d8c9a8", "#fffaf0", "#b9a98e", "#4a3c2e"];
  const parts = [];
  for (let i = 0; i < 150; i++) {
    const big = Math.random() < 0.45;
    parts.push({
      x: W * 0.5 + (Math.random() - 0.5) * 26,
      y: H * (0.04 + Math.random() * 0.92),
      vx: (Math.random() - 0.5) * 560,
      vy: -60 - Math.random() * 320,
      w: big ? 8 + Math.random() * 18 : 2 + Math.random() * 4,
      h: big ? 5 + Math.random() * 11 : 2 + Math.random() * 3,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 14,
      color: colors[(Math.random() * colors.length) | 0],
      life: 0,
      ttl: 1.1 + Math.random() * 1.0,
    });
  }

  let last = performance.now();
  let raf;
  const step = (now) => {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    ctx2.clearRect(0, 0, W, H);
    let alive = false;
    for (const p of parts) {
      p.life += dt;
      if (p.life > p.ttl) continue;
      alive = true;
      p.vy += 980 * dt;
      p.vx *= 1 - 1.4 * dt;
      p.vy *= 1 - 0.35 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      const a = Math.min(1, 4 * (1 - p.life / p.ttl));
      ctx2.save();
      ctx2.translate(p.x, p.y);
      ctx2.rotate(p.rot);
      ctx2.globalAlpha = a;
      ctx2.fillStyle = p.color;
      ctx2.shadowColor = "rgba(26,23,20,0.3)";
      ctx2.shadowBlur = 2;
      ctx2.shadowOffsetY = 2;
      ctx2.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx2.restore();
    }
    if (alive) raf = requestAnimationFrame(step);
    else ctx2.clearRect(0, 0, W, H);
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}

export default function Hero() {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const dynamicEls = [];
    let stopBurst = null;

    const ctx = gsap.context(() => {
      const svgEl = rootRef.current.querySelector(".hero-wordmark");
      const nib = svgEl.querySelector(".hero-nib");

      const tl = gsap.timeline();

      // ---- the page tears itself open ----
      // tension: the sheet strains, light leaks through the seam
      tl.to(".tear-half", {
        x: "+=2.5",
        rotation: 0.25,
        duration: 0.05,
        yoyo: true,
        repeat: 7,
        delay: 0.45,
        ease: "none",
      })
        .to(".tear-glow", { opacity: 0.65, duration: 0.4 }, "<")
        .to(".tear-seam-label", { opacity: 0, scale: 1.06, duration: 0.25 }, "-=0.15")
        .addLabel("tear")
        // light flashes through the widening crack
        .to(".tear-glow", { opacity: 1, scaleX: 6, duration: 0.16, ease: "power2.in" }, "tear-=0.05")
        .to(".tear-glow", { opacity: 0, scaleX: 16, duration: 0.55, ease: "power2.out" }, "tear+=0.11")
        // paper shreds + dust explode from the seam
        .call(() => {
          if (canvasRef.current) stopBurst = spawnBurst(canvasRef.current);
        }, null, "tear")
        // the whole page kicks from the snap
        .fromTo(
          ".hero-inner",
          { x: 0, y: 0 },
          { x: "+=7", y: "-=4", duration: 0.045, repeat: 5, yoyo: true, ease: "none", clearProps: "x,y" },
          "tear"
        )
        // curl shading deepens as the halves lift and bend
        .to(".tear-shade", { opacity: 1, duration: 0.7 }, "tear")
        .to(
          ".tear-half-left",
          {
            xPercent: -128,
            yPercent: 5,
            rotation: -12,
            rotationY: -58,
            transformOrigin: "0% 60%",
            duration: 1.2,
            ease: "power4.inOut",
          },
          "tear"
        )
        .to(
          ".tear-half-right",
          {
            xPercent: 128,
            yPercent: 7,
            rotation: 13,
            rotationY: 58,
            transformOrigin: "100% 60%",
            duration: 1.2,
            ease: "power4.inOut",
            delay: 0.06,
          },
          "tear"
        )
        .to(
          ".tear-half",
          {
            filter:
              "drop-shadow(0 0 2px rgba(245,240,230,0.95)) drop-shadow(0 40px 44px rgba(26,23,20,0.5))",
            duration: 0.5,
          },
          "tear"
        )
        .set(".tear-half", { display: "none" })
        // keep the overlay alive until the shreds settle
        .set(".hero-tear-overlay", { display: "none" }, "tear+=2.4");

      // ---- content reveals while the tear opens ----
      tl.fromTo(
        ".hero-wash",
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 2, ease: "power2.out" },
        "tear+=0.2"
      ).fromTo(
        ".hero-strip",
        { scaleX: 0.85, opacity: 0, rotate: -4 },
        { scaleX: 1, opacity: 1, rotate: -1.4, duration: 0.7, ease: "back.out(1.4)" },
        "tear+=0.3"
      );

      // ---- INKFOLD writes itself, stroke by stroke ----
      const writeTl = gsap.timeline();
      writeTl.set(nib, { opacity: 1 }, 0);
      let t = 0;

      gsap.utils.toArray(".hero-letter-g").forEach((g) => {
        const paths = Array.from(g.querySelectorAll("path"));
        paths.forEach((p) => {
          const len = p.getTotalLength();
          gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
          const dur = gsap.utils.clamp(0.16, 0.5, len / 480);

          writeTl.to(p, { strokeDashoffset: 0, duration: dur, ease: "power1.inOut" }, t);
          // the nib rides the stroke as it draws
          writeTl.to(
            nib,
            {
              motionPath: { path: p, align: p, alignOrigin: [0.5, 0.5] },
              duration: dur,
              ease: "power1.inOut",
            },
            t
          );

          // ink pools slightly where the stroke ends
          const end = p.getPointAtLength(len);
          const pool = document.createElementNS(SVG_NS, "circle");
          pool.setAttribute("cx", end.x);
          pool.setAttribute("cy", end.y);
          pool.setAttribute("r", 5 + Math.random() * 3);
          pool.setAttribute("class", "hero-pool");
          svgEl.appendChild(pool);
          dynamicEls.push(pool);
          writeTl.fromTo(
            pool,
            { scale: 0, opacity: 0, transformOrigin: "50% 50%" },
            { scale: 1, opacity: 0.45, duration: 0.3 },
            t + dur - 0.05
          );

          t += dur - 0.04;
        });

        // micro splatter as the letter lands
        const cx = Number(g.dataset.x);
        writeTl.call(
          () => {
            for (let s = 0; s < 5; s++) {
              const dot = document.createElementNS(SVG_NS, "circle");
              dot.setAttribute("cx", cx + (Math.random() - 0.5) * 150);
              dot.setAttribute("cy", 55 + Math.random() * 125);
              dot.setAttribute("r", 1.5 + Math.random() * 2.5);
              dot.setAttribute("class", "hero-splat");
              svgEl.appendChild(dot);
              dynamicEls.push(dot);
              gsap.fromTo(
                dot,
                { scale: 0, opacity: 0, transformOrigin: "50% 50%" },
                { scale: 1, opacity: 0.5, duration: 0.25, ease: "back.out(3)" }
              );
            }
          },
          null,
          t
        );
        t += 0.08;
      });

      // accent flourish underlines the word, nib lifts off
      const flourish = svgEl.querySelector(".hero-flourish-path");
      const flen = flourish.getTotalLength();
      gsap.set(flourish, { strokeDasharray: flen, strokeDashoffset: flen });
      writeTl.to(flourish, { strokeDashoffset: 0, duration: 0.5, ease: "power2.out" }, t);
      writeTl.to(
        nib,
        {
          motionPath: { path: flourish, align: flourish, alignOrigin: [0.5, 0.5] },
          duration: 0.5,
          ease: "power2.out",
        },
        t
      );
      writeTl.to(nib, { opacity: 0, scale: 0, duration: 0.25 }, t + 0.5);

      tl.add(writeTl, "tear+=0.5").addLabel("written");

      // ink-bleed wobble once the word lands, settling to a faint waver
      tl.fromTo(
        "#hero-bleed feDisplacementMap",
        { attr: { scale: 0 } },
        { attr: { scale: 18 }, duration: 0.4, ease: "power2.in", yoyo: true, repeat: 1 },
        "written-=0.45"
      ).set("#hero-bleed feDisplacementMap", { attr: { scale: 3 } });

      // supporting content after the word is written
      tl.fromTo(
        ".hero-scrap",
        { scale: 0, rotate: () => gsap.utils.random(-60, 60) },
        {
          scale: 1,
          rotate: (i) => SCRAPS[i][6],
          duration: 0.8,
          ease: "back.out(2)",
          stagger: 0.07,
        },
        "tear+=0.6"
      )
        .from(
          ".hero-tagline span",
          { opacity: 0, y: 14, filter: "blur(6px)", duration: 0.6, stagger: 0.1 },
          "written-=0.15"
        )
        .from(".hero-sub", { opacity: 0, y: 10, duration: 0.5 }, "-=0.3")
        .from(".hero-scrollhint", { opacity: 0, duration: 0.5 }, "-=0.2");

      // doodles draw themselves after the wordmark lands
      gsap.utils.toArray(".hero-doodle path").forEach((p, i) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(
          p,
          { strokeDashoffset: 0, duration: 0.5, ease: "power2.out" },
          `written+=${0.1 + i * 0.18}`
        );
      });

      // exit: smear upward like wet ink
      gsap.to(".hero-inner", {
        yPercent: -42,
        skewY: -7,
        scaleY: 1.25,
        opacity: 0,
        filter: "blur(7px)",
        transformOrigin: "50% 100%",
        ease: "power1.in",
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top top",
          end: "bottom 35%",
          scrub: 0.4,
        },
      });
      gsap.to(".hero-wash", {
        yPercent: -60,
        scaleY: 1.6,
        opacity: 0,
        ease: "power1.in",
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top top",
          end: "bottom 40%",
          scrub: 0.4,
        },
      });

      // cursor parallax: inner block + scraps at independent depths
      const onMove = (e) => {
        const dx = e.clientX / window.innerWidth - 0.5;
        const dy = e.clientY / window.innerHeight - 0.5;
        gsap.to(".hero-inner", {
          x: dx * -18,
          y: dy * -12,
          rotate: dx * -0.6,
          duration: 1.2,
          ease: "power3.out",
        });
        gsap.to(".hero-blot", { x: dx * 30, y: dy * 24, duration: 1.6, ease: "power3.out" });
        gsap.utils.toArray(".hero-scrap").forEach((s, i) => {
          const d = SCRAPS[i][5] * 700;
          gsap.to(s, { x: dx * -d, y: dy * -d * 0.7, duration: 1.4, ease: "power3.out" });
        });
      };
      window.addEventListener("mousemove", onMove);
      return () => window.removeEventListener("mousemove", onMove);
    }, rootRef);

    return () => {
      ctx.revert();
      if (stopBurst) stopBurst();
      dynamicEls.forEach((el) => el.remove());
    };
  }, []);

  return (
    <section id="top" className="hero" ref={rootRef}>
      <div className="hero-blot hero-blot-a" aria-hidden="true" />
      <div className="hero-blot hero-blot-b" aria-hidden="true" />
      <div className="hero-wash" aria-hidden="true" />

      {SCRAPS.map(([top, left, w, h, color, , rot], i) => (
        <span
          key={i}
          className="hero-scrap"
          aria-hidden="true"
          style={{
            top,
            left,
            width: w,
            height: h,
            background: color,
            rotate: `${rot}deg`,
          }}
        />
      ))}

      <svg width="0" height="0" aria-hidden="true">
        <filter id="hero-bleed">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="0" />
        </filter>
      </svg>

      <div className="hero-inner">
        <div className="hero-strip" aria-hidden="true" />

        <svg
          className="hero-doodle hero-doodle-star"
          viewBox="0 0 60 60"
          aria-hidden="true"
        >
          <path d="M30 6 L30 54 M8 30 L52 30 M14 14 L46 46 M46 14 L14 46" />
        </svg>
        <svg
          className="hero-doodle hero-doodle-loop"
          viewBox="0 0 90 60"
          aria-hidden="true"
        >
          <path d="M8 46 C 20 10, 46 8, 50 28 C 53 44, 30 50, 28 36 C 26 24, 56 18, 82 30" />
        </svg>

        <svg
          className="hero-wordmark"
          viewBox="0 0 1000 230"
          role="img"
          aria-label="Inkfold"
          style={{ filter: "url(#hero-bleed)" }}
        >
          {LETTERS.map((L, i) => (
            <g key={i} className="hero-letter-g" data-x={L.x}>
              {L.paths.map((d, j) => (
                <path key={j} className="hero-stroke" d={d} />
              ))}
            </g>
          ))}
          <path className="hero-flourish-path" d={FLOURISH} />
          <circle className="hero-nib" r="7" />
        </svg>

        <p className="hero-tagline">
          <span>Websites,</span>{" "}
          <span className="hand accent">drawn by hand.</span>{" "}
          <span>Built to perform.</span>
        </p>
        <p className="hero-sub">
          A one-person studio crafting unforgettable websites for brands that
          refuse to look like templates.
        </p>
      </div>

      <div className="hero-scrollhint" aria-hidden="true">
        <span className="hand">scroll</span>
        <svg viewBox="0 0 40 70">
          <path
            className="hero-arrow-path"
            d="M20 6 C 14 22, 26 34, 20 50 M12 44 L20 56 L28 44"
          />
        </svg>
      </div>

      {/* opening tear: two textured kraft halves rip apart to reveal the page */}
      <div className="hero-tear-overlay" aria-hidden="true">
        <div className="tear-half tear-half-left">
          <div className="tear-texture" />
          <div className="tear-fiber tear-fiber-left" />
          <div className="tear-shade tear-shade-left" />
        </div>
        <div className="tear-half tear-half-right">
          <div className="tear-texture" />
          <div className="tear-fiber tear-fiber-right" />
          <div className="tear-shade tear-shade-right" />
        </div>
        <div className="tear-glow" />
        <p className="tear-seam-label hand">Inkfold.</p>
        <canvas className="tear-canvas" ref={canvasRef} />
      </div>
    </section>
  );
}
