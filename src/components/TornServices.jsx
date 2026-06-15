import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { charReveal } from "../fx.js";
import "./TornServices.css";

gsap.registerPlugin(ScrollTrigger);

const SERVICES = [
  {
    title: "Design",
    body: "Art direction, layouts and motion language sketched from scratch — never from a template marketplace.",
    icon: (
      // pencil
      <path d="M14 50 L40 24 L48 32 L22 58 L12 60 Z M40 24 L46 18 L54 26 L48 32" />
    ),
  },
  {
    title: "Build",
    body: "Hand-coded React front-ends with GSAP motion and buttery scroll. Fast, accessible, pixel-honest.",
    icon: (
      // code brackets
      <path d="M24 20 L10 36 L24 52 M44 20 L58 36 L44 52 M38 16 L30 56" />
    ),
  },
  {
    title: "Launch",
    body: "Deploys, analytics, SEO foundations and a site you can actually update. Then we make it famous.",
    icon: (
      // paper plane
      <path d="M8 34 L60 12 L42 60 L32 42 Z M60 12 L32 42" />
    ),
  },
];

export default function TornServices() {
  const rootRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // tear opens as you scroll into the section
      gsap.fromTo(
        ".torn-wrap",
        { clipPath: "inset(0 0 100% 0)" },
        {
          clipPath: "inset(0 0 0% 0)",
          ease: "none",
          scrollTrigger: {
            trigger: rootRef.current,
            start: "top 80%",
            end: "top 15%",
            scrub: 0.6,
          },
        }
      );

      gsap.from(".service-card", {
        y: 90,
        rotate: (i) => [-7, 4, -3][i % 3],
        opacity: 0,
        stagger: 0.15,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".services-row",
          start: "top 78%",
        },
      });

      // self-drawing icons
      gsap.utils.toArray(".service-icon path").forEach((p) => {
        const len = p.getTotalLength();
        gsap.fromTo(
          p,
          { strokeDasharray: len, strokeDashoffset: len },
          {
            strokeDashoffset: 0,
            duration: 1.4,
            ease: "power2.inOut",
            scrollTrigger: { trigger: p, start: "top 80%" },
          }
        );
      });

      charReveal(".torn-title", rootRef.current);

      // marquee strips scroll opposite directions, speed tied to scroll
      gsap.to(".marquee-inner-a", {
        xPercent: -50,
        ease: "none",
        scrollTrigger: {
          trigger: ".torn-marquee",
          start: "top bottom",
          end: "bottom top",
          scrub: 0.4,
        },
      });
      gsap.fromTo(
        ".marquee-inner-b",
        { xPercent: -50 },
        {
          xPercent: 0,
          ease: "none",
          scrollTrigger: {
            trigger: ".torn-marquee",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.4,
          },
        }
      );

      // heavy 3D hover: card leaps at the camera, glare sweeps, tape peels,
      // siblings lean away. Events live on a stable slot wrapper (which never
      // transforms) so the tilting card can't slide out from under the cursor
      // and retrigger enter/leave.
      // every rotation goes through each card's own quickTo controllers —
      // a normal tween on rotationX/Y would overwrite-kill the quickTo tween
      // and permanently deaden the cursor tilt on that card
      const slots = gsap.utils.toArray(".service-slot");
      const ctls = slots.map((slot) => {
        const card = slot.querySelector(".service-card");
        return {
          card,
          rotY: gsap.quickTo(card, "rotationY", { duration: 0.35, ease: "power3" }),
          rotX: gsap.quickTo(card, "rotationX", { duration: 0.35, ease: "power3" }),
        };
      });

      slots.forEach((slot, idx) => {
        const { card, rotY, rotX } = ctls[idx];
        const glare = card.querySelector(".service-glare");
        const tape = card.querySelector(".service-tape");

        slot.addEventListener("mousemove", (e) => {
          const r = slot.getBoundingClientRect();
          const px = gsap.utils.clamp(0, 1, (e.clientX - r.left) / r.width);
          const py = gsap.utils.clamp(0, 1, (e.clientY - r.top) / r.height);
          rotY((px - 0.5) * 30);
          rotX((py - 0.5) * -30);
          gsap.to(glare, {
            opacity: 0.55,
            x: (px - 0.5) * 260,
            y: (py - 0.5) * 190,
            duration: 0.3,
            overwrite: "auto",
          });
        });

        slot.addEventListener("mouseenter", () => {
          gsap.to(card, {
            z: 100,
            scale: 1.07,
            duration: 0.5,
            ease: "power3.out",
            overwrite: "auto",
          });
          gsap.to(tape, {
            rotation: -26,
            yPercent: -55,
            transformOrigin: "0% 100%",
            duration: 0.4,
            ease: "back.out(2)",
            overwrite: "auto",
          });
          ctls.forEach((c, i) => {
            if (i === idx) return;
            c.rotY(i < idx ? -12 : 12);
            gsap.to(c.card, {
              z: -50,
              scale: 0.96,
              opacity: 0.75,
              duration: 0.5,
              ease: "power3.out",
              overwrite: "auto",
            });
          });
        });

        slot.addEventListener("mouseleave", () => {
          gsap.to(glare, { opacity: 0, duration: 0.4, overwrite: "auto" });
          gsap.to(tape, {
            rotation: -4,
            yPercent: 0,
            duration: 0.5,
            ease: "power2.out",
            overwrite: "auto",
          });
          ctls.forEach((c) => {
            c.rotY(0);
            c.rotX(0);
            gsap.to(c.card, {
              z: 0,
              scale: 1,
              opacity: 1,
              duration: 0.55,
              ease: "power3.out",
              overwrite: "auto",
            });
          });
        });
      });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section className="torn" ref={rootRef}>
      <div className="torn-wrap">
        <svg
          className="torn-edge torn-edge-top"
          viewBox="0 0 1440 70"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0,70 L0,32 L48,38 L92,18 L150,40 L210,18 L260,44 L330,18 L390,38 L450,14 L520,42 L580,20 L650,40 L720,16 L790,42 L850,22 L920,44 L990,16 L1050,38 L1120,18 L1190,42 L1250,20 L1320,40 L1380,22 L1440,36 L1440,70 Z" />
        </svg>

        <div className="torn-body">
          <p className="torn-kicker hand">what we do</p>
          <h2 className="torn-title">
            Three crafts.
            <br />
            One pair of hands.
          </h2>

          <div className="services-row">
            {SERVICES.map((s, i) => (
              <div className="service-slot" key={s.title} data-cursor>
                <article className="service-card">
                  {/* clip lives on the bg layer, not the card — clip-path on the
                      card itself would force transform-style:flat and kill the
                      3D parallax of the content above it */}
                  <span className="service-bg" aria-hidden="true">
                    <span className="service-glare" />
                  </span>
                  <span className="service-num hand">0{i + 1}</span>
                  <svg className="service-icon" viewBox="0 0 68 68" aria-hidden="true">
                    {s.icon}
                  </svg>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                  <span className="service-tape" aria-hidden="true" />
                </article>
              </div>
            ))}
          </div>

          <div className="torn-marquee" aria-hidden="true">
            <div className="marquee-row">
              <div className="marquee-inner marquee-inner-a">
                {Array.from({ length: 2 }).map((_, i) => (
                  <span key={i}>
                    handcrafted • no templates • ink &amp; code • drawn by hand •
                    handcrafted • no templates • ink &amp; code • drawn by hand •&nbsp;
                  </span>
                ))}
              </div>
            </div>
            <div className="marquee-row marquee-row-b">
              <div className="marquee-inner marquee-inner-b">
                {Array.from({ length: 2 }).map((_, i) => (
                  <span key={i}>
                    award-show energy • pixel honest • motion first • zero boring •
                    award-show energy • pixel honest • motion first • zero boring •&nbsp;
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <svg
          className="torn-edge torn-edge-bottom"
          viewBox="0 0 1440 70"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0,0 L0,38 L52,30 L98,52 L155,28 L215,50 L268,26 L335,52 L395,30 L455,54 L525,28 L585,48 L655,28 L725,52 L795,26 L855,46 L925,24 L995,52 L1055,30 L1125,50 L1195,26 L1255,48 L1325,28 L1385,46 L1440,32 L1440,0 Z" />
        </svg>
      </div>
    </section>
  );
}
