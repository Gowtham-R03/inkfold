import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./WhyUs.css";

gsap.registerPlugin(ScrollTrigger);

const STATS = [
  { count: 5, label: "loads in under a second", suffix: "< 1s" },
  { count: 5, label: "handcrafted, zero templates", suffix: "100%" },
  { count: 5, label: "sites that look like everyone else's", suffix: "0" },
];

function Tally({ count }) {
  // four vertical strokes + one diagonal strike-through
  return (
    <svg className="tally" viewBox="0 0 90 60" aria-hidden="true">
      {Array.from({ length: Math.min(count, 4) }).map((_, i) => (
        <path key={i} d={`M${16 + i * 16} 10 C ${17 + i * 16} 28, ${15 + i * 16} 42, ${16 + i * 16} 50`} />
      ))}
      {count >= 5 && <path className="tally-strike" d="M6 46 C 30 36, 56 28, 78 12" />}
    </svg>
  );
}

export default function WhyUs() {
  const rootRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // parchment unroll: sheet reveals downward behind a rolling tube
      const unrollST = {
        trigger: rootRef.current,
        start: "top 98%",
        end: "top 18%",
        scrub: 0.4,
      };
      gsap.fromTo(
        ".why-sheet",
        { clipPath: "inset(0% 0% 100% 0%)", rotationX: 14, transformOrigin: "50% 0%" },
        { clipPath: "inset(0% 0% -8% 0%)", rotationX: 0, ease: "none", scrollTrigger: unrollST }
      );
      gsap.fromTo(
        ".why-roll",
        { top: "0%", scaleY: 1.5, scaleX: 1.05 },
        {
          top: "101%",
          scaleY: 0.55,
          scaleX: 1,
          ease: "none",
          scrollTrigger: { ...unrollST },
        }
      );
      gsap.to(".why-roll", {
        opacity: 0,
        duration: 0.3,
        ease: "power2.in",
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top 26%",
          end: "top 16%",
          scrub: true,
        },
      });

      // tally strokes draw in
      gsap.utils.toArray(".tally").forEach((svg) => {
        const strokes = svg.querySelectorAll("path");
        strokes.forEach((s) => {
          const len = s.getTotalLength();
          s.style.strokeDasharray = len;
          s.style.strokeDashoffset = len;
        });
        gsap.to(strokes, {
          strokeDashoffset: 0,
          duration: 0.5,
          stagger: 0.18,
          ease: "power2.out",
          scrollTrigger: { trigger: svg, start: "top 80%" },
        });
      });

      gsap.from(".why-stat-suffix", {
        scale: 0.4,
        opacity: 0,
        rotate: -8,
        duration: 0.6,
        ease: "back.out(2.5)",
        stagger: 0.2,
        scrollTrigger: { trigger: ".why-stats", start: "top 75%" },
      });

      // manifesto lines rise in
      gsap.from(".why-line", {
        y: 50,
        opacity: 0,
        stagger: 0.12,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: ".why-manifesto", start: "top 80%" },
      });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section className="why" ref={rootRef}>
      <div className="why-fold-shadow" aria-hidden="true" />
      <div className="why-unroll-zone">
        <div className="why-roll" aria-hidden="true" />
        <div className="why-sheet">
        <p className="hand accent why-kicker">why inkfold</p>
        <div className="why-manifesto">
          <h2>
            <span className="why-line">Templates are renting.</span>
            <span className="why-line">
              We build sites you <em className="accent">own</em> —
            </span>
            <span className="why-line">in look, in code, in spirit.</span>
          </h2>
        </div>

        <div className="why-stats">
          {STATS.map((s) => (
            <div className="why-stat" key={s.label}>
              <Tally count={s.count} />
              <span className="why-stat-suffix">{s.suffix}</span>
              <p>{s.label}</p>
            </div>
          ))}
          </div>
        </div>
      </div>
    </section>
  );
}
