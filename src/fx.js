import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Magnetic pull: element drifts toward cursor inside a radius, snaps back elastic.
export function magnetize(scope = document) {
  const els = scope.querySelectorAll("[data-magnet]");
  const cleanups = [];
  els.forEach((el) => {
    const strength = parseFloat(el.dataset.magnet) || 0.35;
    const xTo = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3" });
    const move = (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.35)" });
    };
    el.addEventListener("mousemove", move);
    el.addEventListener("mouseleave", leave);
    cleanups.push(() => {
      el.removeEventListener("mousemove", move);
      el.removeEventListener("mouseleave", leave);
    });
  });
  return () => cleanups.forEach((fn) => fn());
}

// Split a headline into chars and scrub-stagger them up with a little roll.
export function charReveal(selector, scope) {
  const els = (scope || document).querySelectorAll(selector);
  els.forEach((el) => {
    if (el.dataset.split) return;
    el.dataset.split = "1";
    const split = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split("").forEach((ch) => {
            const s = document.createElement("span");
            s.className = "fx-char";
            s.textContent = ch === " " ? " " : ch;
            frag.appendChild(s);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          split(child);
        }
      });
    };
    split(el);
    gsap.from(el.querySelectorAll(".fx-char"), {
      yPercent: 110,
      rotate: () => gsap.utils.random(-14, 14),
      opacity: 0,
      stagger: 0.022,
      ease: "back.out(1.6)",
      duration: 0.7,
      scrollTrigger: { trigger: el, start: "top 85%" },
    });
  });
}

// Page-wide ink-smear on fast scroll: skew driven by lenis velocity, decays to 0.
export function velocitySmear(target, lenis) {
  let v = 0;
  let applied = 0;
  const onScroll = (e) => {
    v = gsap.utils.clamp(-60, 60, e.velocity);
  };
  lenis.on("scroll", onScroll);
  const tick = () => {
    v *= 0.9;
    const next = Math.abs(v) < 0.3 ? 0 : v * 0.04;
    // skip writes when settled — transforming a page-tall element every frame
    // forces constant re-rasterization
    if (next === applied) return;
    applied = next;
    gsap.set(target, { skewY: next });
  };
  gsap.ticker.add(tick);
  return () => {
    lenis.off("scroll", onScroll);
    gsap.ticker.remove(tick);
  };
}
