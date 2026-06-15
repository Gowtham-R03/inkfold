import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { charReveal } from "../fx.js";
import "./Contact.css";

gsap.registerPlugin(ScrollTrigger);

export default function Contact() {
  const rootRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // title written in by an invisible pen — char by char with pen wobble
      charReveal(".contact-title", rootRef.current);

      // ink pours down from the seam as the section arrives
      gsap.utils.toArray(".drip").forEach((d, i) => {
        gsap.fromTo(
          d,
          { scaleY: 0.1 },
          {
            scaleY: 1,
            transformOrigin: "50% 0%",
            duration: 0.9,
            delay: i * 0.06,
            ease: "power2.out",
            scrollTrigger: { trigger: rootRef.current, start: "top 95%" },
          }
        );
      });

      // signature draws itself (text stroke + flourish underline)
      gsap.utils.toArray(".signature-path").forEach((el) => {
        const len = el.getTotalLength
          ? el.getTotalLength()
          : el.getComputedTextLength
            ? el.getComputedTextLength() * 3
            : 900;
        gsap.fromTo(
          el,
          { strokeDasharray: len, strokeDashoffset: len },
          {
            strokeDashoffset: 0,
            duration: 2.2,
            ease: "power2.inOut",
            scrollTrigger: { trigger: ".contact-signature", start: "top 85%" },
          }
        );
      });

      gsap.from(".contact-links a", {
        y: 24,
        opacity: 0,
        stagger: 0.1,
        duration: 0.6,
        scrollTrigger: { trigger: ".contact-links", start: "top 88%" },
      });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  // stamp lifts, tilts, slams down — ink ring spreads + droplets fly
  const stamp = (e) => {
    const btn = e.currentTarget;
    const ring = btn.querySelector(".stamp-ring");
    gsap
      .timeline()
      .to(btn, { y: -16, rotate: -7, scale: 1.08, duration: 0.18, ease: "power2.out" })
      .to(btn, { y: 0, rotate: -1.5, scale: 0.92, duration: 0.12, ease: "power3.in" })
      .to(btn, { scale: 1, duration: 0.4, ease: "elastic.out(1.2, 0.4)" })
      .fromTo(
        ring,
        { scale: 0.6, opacity: 0.8 },
        { scale: 1.9, opacity: 0, duration: 0.6, ease: "power2.out" },
        0.3
      );
    // droplets
    for (let i = 0; i < 8; i++) {
      const d = document.createElement("span");
      d.className = "stamp-drop";
      btn.appendChild(d);
      const a = Math.random() * Math.PI * 2;
      gsap.fromTo(
        d,
        { x: 0, y: 0, opacity: 1, scale: 0.6 + Math.random() },
        {
          x: Math.cos(a) * (40 + Math.random() * 50),
          y: Math.sin(a) * (26 + Math.random() * 36),
          opacity: 0,
          duration: 0.55 + Math.random() * 0.3,
          delay: 0.3,
          ease: "power2.out",
          onComplete: () => d.remove(),
        }
      );
    }
  };

  // crumple easter egg: wrinkle flash, then page scrunches and resets to top
  const crumple = () => {
    const page = document.querySelector(".page");
    const wrinkle = document.querySelector(".wrinkle-flash");
    const tl = gsap.timeline({
      onComplete: () => {
        window.__lenis?.scrollTo(0, { immediate: true });
        gsap.set(page, { clearProps: "all" });
        gsap.from(page, { opacity: 0, scale: 1.04, duration: 0.6, ease: "power2.out" });
      },
    });
    tl.fromTo(
      wrinkle,
      { opacity: 0 },
      { opacity: 0.7, duration: 0.18, ease: "power1.in" }
    )
      .to(page, { skewX: 3, scaleX: 0.97, duration: 0.1 }, "<")
      .to(page, { skewX: -4, scaleX: 0.94, duration: 0.1 })
      .to(wrinkle, { opacity: 0, duration: 0.3 }, "+=0.05");
    tl.to(page, {
      scale: 0.6,
      rotate: 6,
      borderRadius: "50%",
      filter: "blur(2px)",
      duration: 0.55,
      ease: "power3.in",
    }).to(page, { opacity: 0, duration: 0.15 });
  };

  return (
    <section id="contact" className="contact" ref={rootRef}>
      <svg
        className="contact-drips"
        viewBox="0 0 1440 110"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <rect x="0" y="0" width="1440" height="110" className="drip-band" />
        <rect x="0" y="0" width="1440" height="12" className="drip" />
        {[60, 180, 290, 430, 540, 660, 790, 900, 1020, 1150, 1260, 1380].map(
          (x, i) => (
            <path
              key={x}
              className="drip"
              d={`M${x - 17} 6 C ${x - 17} ${46 + (i % 4) * 20}, ${x + 17} ${46 + (i % 4) * 20}, ${x + 17} 6 Z`}
            />
          )
        )}
      </svg>
      <div className="wrinkle-flash" aria-hidden="true" />
      <p className="hand accent contact-kicker">one last page</p>
      <h2 className="contact-title">
        <span>Your site.</span> <span className="contact-title-next">Next page.</span>
      </h2>

      <p className="contact-sub">
        Tell us the story. We'll draw the website. Reply within 24 hours,
        sketches within a week.
      </p>

      <a
        className="stamp-btn"
        href="mailto:hello@inkfold.studio"
        onMouseEnter={stamp}
        data-cursor
        data-magnet="0.25"
      >
        <span>Start your project</span>
        <span className="stamp-ring" aria-hidden="true" />
      </a>

      <div className="contact-links">
        <a href="https://wa.me/0000000000" data-cursor data-magnet="0.4">WhatsApp</a>
        <a href="https://instagram.com" data-cursor data-magnet="0.4">Instagram</a>
        <a href="mailto:hello@inkfold.studio" data-cursor data-magnet="0.4">hello@inkfold.studio</a>
      </div>

      <svg className="contact-signature" viewBox="0 0 420 120" aria-hidden="true">
        <text className="signature-path" x="210" y="72" textAnchor="middle">
          Inkfold
        </text>
        <path
          className="signature-path signature-flourish"
          d="M70 96 C 150 108, 280 108, 352 92"
        />
      </svg>

      <button className="crumple-btn hand" onClick={crumple} data-cursor data-magnet="0.35">
        crumple this page ↺
      </button>

      <footer className="contact-footer">
        <span>© 2026 Inkfold Studio</span>
        <span className="hand">made with ink & code</span>
      </footer>
    </section>
  );
}
