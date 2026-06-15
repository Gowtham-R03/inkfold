import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./CircleGrid.css";

gsap.registerPlugin(ScrollTrigger);

// Concentric rotating rings of craft-words. Scroll zooms the whole disc and
// dives through the center into the next section.
const RINGS = [
  {
    radius: 150,
    speed: 38,
    items: ["bold", "fluid", "tactile", "loud", "warm", "alive"],
  },
  {
    radius: 285,
    speed: -52,
    items: [
      "scroll-told stories",
      "ink & paper",
      "micro-motion",
      "3d depth",
      "hand lettering",
      "torn edges",
      "page turns",
      "easter eggs",
    ],
  },
  {
    radius: 430,
    speed: 70,
    items: [
      "e-commerce",
      "portfolio",
      "restaurant",
      "saas",
      "editorial",
      "agency",
      "event",
      "personal",
      "landing",
      "campaign",
    ],
  },
];

export default function CircleGrid() {
  const rootRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // perpetual counter-rotation per ring
      gsap.utils.toArray(".cg-ring").forEach((ring, i) => {
        gsap.to(ring, {
          rotation: RINGS[i].speed > 0 ? 360 : -360,
          duration: Math.abs(RINGS[i].speed),
          ease: "none",
          repeat: -1,
        });
        // keep words upright-ish: counter-rotate items
        gsap.to(ring.querySelectorAll(".cg-item"), {
          rotation: RINGS[i].speed > 0 ? -360 : 360,
          duration: Math.abs(RINGS[i].speed),
          ease: "none",
          repeat: -1,
        });
      });

      // disc grows in while the section scrolls into view — never a blank screen
      gsap.fromTo(
        ".cg-zoom",
        { scale: 0.55, opacity: 0.3 },
        {
          scale: 1,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: rootRef.current,
            start: "top bottom",
            end: "top top",
            scrub: 0.3,
          },
        }
      );

      // pinned stretch = camera dive through the disc center
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top top",
          end: "+=1400",
          pin: ".cg-stage",
          scrub: 0.5,
        },
      });
      tl.to(".cg-disc", { scale: 1.2, duration: 0.4, ease: "none" })
        .to(".cg-disc", {
          scale: 4.6,
          opacity: 0,
          duration: 0.6,
          ease: "power2.in",
        })
        .fromTo(
          ".cg-center",
          { scale: 0.8 },
          { scale: 1.6, duration: 0.45, ease: "power2.in" },
          "<"
        )
        .to(".cg-center", { opacity: 0, duration: 0.2 }, "-=0.2")
        // after the dive, leave a line on stage so the exit never reads blank
        .fromTo(
          ".cg-outro",
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }
        );
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section className="cg" ref={rootRef}>
      <div className="cg-stage">
        <div className="cg-zoom">
        <div className="cg-disc" aria-hidden="true">
          {RINGS.map((ring, ri) => (
            <div
              key={ri}
              className="cg-ring"
              style={{ width: ring.radius * 2, height: ring.radius * 2 }}
            >
              {ring.items.map((word, wi) => {
                const angle = (wi / ring.items.length) * 360;
                return (
                  <span
                    key={word}
                    className={`cg-item ${ri === 2 ? "cg-item-outer" : ""}`}
                    style={{
                      transform: `rotate(${angle}deg) translateY(${-ring.radius}px) rotate(${-angle}deg)`,
                    }}
                  >
                    {word}
                  </span>
                );
              })}
              <span className="cg-orbit" style={{ inset: 0 }} />
            </div>
          ))}
        </div>
        </div>
        <div className="cg-center">
          <p className="hand accent">one studio</p>
          <h2>infinite directions</h2>
        </div>
        <div className="cg-outro">
          <p className="hand accent">so how does it happen?</p>
          <h2>glad you asked ↓</h2>
        </div>
      </div>
    </section>
  );
}
