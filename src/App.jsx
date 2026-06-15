import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import InkCursor from "./components/InkCursor.jsx";
import Hero from "./components/Hero.jsx";
import TornServices from "./components/TornServices.jsx";
import CraftRing from "./components/CraftRing.jsx";
import Sketchbook from "./components/Sketchbook.jsx";
import WhyUs from "./components/WhyUs.jsx";
import CircleGrid from "./components/CircleGrid.jsx";
import Contact from "./components/Contact.jsx";
import { magnetize } from "./fx.js";
import "./App.css";

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const pageRef = useRef(null);
  const mainRef = useRef(null);

  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;

    const unmagnet = magnetize(document);

    return () => {
      unmagnet();
      gsap.ticker.remove(raf);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);

  return (
    <div ref={pageRef} className="page">
      <header className="topbar">
        <a href="#top" className="topbar-logo hand">
          Inkfold<span className="accent">.</span>
        </a>
        <a href="#contact" className="topbar-cta" data-magnet="0.3">
          Start a project
          <svg viewBox="0 0 120 8" className="cta-underline" aria-hidden="true">
            <path d="M2 5 C 30 2, 60 7, 118 4" />
          </svg>
        </a>
      </header>

      <main ref={mainRef}>
        <Hero />
        <TornServices />
        <CraftRing />
        <CircleGrid />
        <Sketchbook />
        <WhyUs />
        <Contact />
      </main>

      <div className="grain" aria-hidden="true" />
      <InkCursor />
    </div>
  );
}
