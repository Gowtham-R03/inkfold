import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./Sketchbook.css";

gsap.registerPlugin(ScrollTrigger);

const SPREADS = [
  {
    step: "01",
    title: "Sketch",
    body: "We start on paper. Moodboards, scribbles, weird ideas. The good ones survive.",
    art: (
      <>
        <rect x="14" y="12" width="132" height="96" rx="3" />
        <path d="M26 34 H 96 M26 48 H 120 M26 62 H 84" />
        <circle cx="118" cy="80" r="16" />
        <path d="M30 86 C 44 70, 58 96, 72 80" />
      </>
    ),
  },
  {
    step: "02",
    title: "Ink",
    body: "Sketches become real design — type, color, motion choreography, all custom.",
    art: (
      <>
        <rect x="14" y="12" width="132" height="96" rx="3" />
        <rect x="26" y="24" width="60" height="34" rx="2" />
        <path d="M96 30 H 134 M96 42 H 126 M96 54 H 134" />
        <rect x="26" y="70" width="108" height="12" rx="6" />
        <path d="M26 94 H 80" />
      </>
    ),
  },
  {
    step: "03",
    title: "Fold",
    body: "Design folds into code. React, GSAP, smooth scroll — every pixel honest to the design.",
    art: (
      <>
        <rect x="14" y="20" width="132" height="84" rx="6" />
        <circle cx="28" cy="32" r="3" />
        <circle cx="40" cy="32" r="3" />
        <circle cx="52" cy="32" r="3" />
        <path d="M14 44 H 146" />
        <path d="M52 72 L 38 84 L 52 96 M 108 72 L 122 84 L 108 96 M 90 66 L 72 102" />
      </>
    ),
  },
  {
    step: "04",
    title: "Ship",
    body: "Launch day. Fast, found by Google, and ready for the spotlight on your socials.",
    art: (
      <>
        <path d="M20 78 L 130 34 L 92 110 L 72 80 Z" />
        <path d="M130 34 L 72 80" />
        <path d="M30 30 C 40 22, 52 26, 56 36 M22 50 C 30 44, 40 46, 44 54" />
      </>
    ),
  },
];

export default function Sketchbook() {
  const rootRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const track = trackRef.current;
      const getDistance = () => track.scrollWidth - window.innerWidth;

      const tween = gsap.to(track, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top top",
          end: () => "+=" + getDistance(),
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      // each doodle draws itself as it scrolls into view (horizontally)
      gsap.utils.toArray(".spread-art").forEach((svg) => {
        const shapes = svg.querySelectorAll("path, rect, circle");
        shapes.forEach((sh) => {
          const len = sh.getTotalLength ? sh.getTotalLength() : 400;
          sh.style.strokeDasharray = len;
          sh.style.strokeDashoffset = len;
        });
        gsap.to(shapes, {
          strokeDashoffset: 0,
          duration: 1.6,
          stagger: 0.18,
          ease: "power2.inOut",
          scrollTrigger: {
            trigger: svg,
            containerAnimation: tween,
            start: "left 75%",
          },
        });
      });

      gsap.utils.toArray(".spread-text").forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 30,
          duration: 0.7,
          scrollTrigger: {
            trigger: el,
            containerAnimation: tween,
            start: "left 70%",
          },
        });
      });

      // titles write themselves in ink — stroke draw, then fill soaks in
      gsap.utils.toArray(".spread-title-text").forEach((t) => {
        const len = (t.getComputedTextLength?.() || 240) * 2.6;
        gsap.set(t, { strokeDasharray: len, strokeDashoffset: len });
        const tl2 = gsap.timeline({
          scrollTrigger: {
            trigger: t,
            containerAnimation: tween,
            start: "left 72%",
          },
        });
        tl2
          .to(t, { strokeDashoffset: 0, duration: 1.5, ease: "power2.inOut" })
          .to(t, { fill: "rgba(26,23,20,1)", duration: 0.6 }, "-=0.5");
      });

      // pages curl as they cross the viewport center
      gsap.utils.toArray(".spread-page").forEach((page) => {
        gsap.fromTo(
          page,
          { rotationY: 16, z: -40 },
          {
            rotationY: -16,
            z: 0,
            ease: "none",
            scrollTrigger: {
              trigger: page,
              containerAnimation: tween,
              start: "left right",
              end: "right left",
              scrub: true,
            },
          }
        );
      });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section className="sketchbook" ref={rootRef}>
      <div className="sketchbook-frame">
        <p className="sketchbook-kicker hand accent">how it's made</p>
        <div className="sketchbook-track" ref={trackRef}>
          {SPREADS.map((s) => (
            <div className="spread" key={s.step}>
              <div className="spread-page">
                <svg className="spread-art" viewBox="0 0 160 120" aria-hidden="true">
                  {s.art}
                </svg>
              </div>
              <div className="spread-text">
                <span className="spread-step hand">{s.step}</span>
                <h3 className="spread-title">
                  <svg viewBox="0 0 300 90" aria-hidden="true">
                    <text className="spread-title-text" x="4" y="64">
                      {s.title}
                    </text>
                  </svg>
                  <span className="sr-only">{s.title}</span>
                </h3>
                <p>{s.body}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="sketchbook-spine" aria-hidden="true">
          {Array.from({ length: 24 }).map((_, i) => (
            <span key={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
