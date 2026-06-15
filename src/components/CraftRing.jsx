import { useEffect, useRef, useState, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { charReveal } from "../fx.js";
import "./CraftRing.css";

gsap.registerPlugin(ScrollTrigger);

const STYLES = [
  { label: "E-commerce", note: "stores that sell while you sleep" },
  { label: "Portfolio", note: "your work, framed like a gallery" },
  { label: "Restaurant", note: "menus people can almost taste" },
  { label: "SaaS", note: "products explained beautifully" },
  { label: "Editorial", note: "stories worth scrolling" },
  { label: "Agency", note: "teams with a point of view" },
  { label: "Event", note: "hype before the doors open" },
  { label: "Personal", note: "you, but online and unforgettable" },
];

const RADIUS = 4.1;
const PAPER = "#efe7d6";
const INK = "#1a1714";
const ACCENT = "#c8501e";

function Card({ index, total, active, hovered, dimmed, introRef, onHover }) {
  const outer = useRef();
  const inner = useRef();
  const mats = useRef([]);

  const angle = (index / total) * Math.PI * 2;
  const ringPos = useMemo(
    () => new THREE.Vector3(Math.sin(angle) * RADIUS, 0, Math.cos(angle) * RADIUS),
    [angle]
  );
  // scattered start: random position far out + random spin
  const scatter = useMemo(
    () =>
      new THREE.Vector3(
        (Math.random() - 0.5) * 22,
        (Math.random() - 0.5) * 14,
        -8 - Math.random() * 10
      ),
    []
  );
  const scatterRot = useMemo(
    () => (Math.random() - 0.5) * Math.PI * 2,
    []
  );

  useFrame(() => {
    if (!outer.current || !inner.current) return;
    const intro = THREE.MathUtils.clamp(introRef.current, 0, 1);
    const e = 1 - Math.pow(1 - intro, 3); // ease-out cubic
    outer.current.position.lerpVectors(scatter, ringPos, e);
    outer.current.rotation.y = angle + scatterRot * (1 - e);
    outer.current.rotation.z = (1 - e) * scatterRot * 0.5;

    // hover leap + active grow + dim shrink
    const sTarget = hovered ? 1.3 : active ? 1.12 : dimmed ? 0.92 : 1;
    const zTarget = hovered ? 1.0 : 0;
    inner.current.scale.x += (sTarget - inner.current.scale.x) * 0.12;
    inner.current.scale.y = inner.current.scale.x;
    inner.current.scale.z = inner.current.scale.x;
    inner.current.position.z += (zTarget - inner.current.position.z) * 0.12;
    inner.current.rotation.x += ((hovered ? -0.06 : 0) - inner.current.rotation.x) * 0.12;

    const oTarget = dimmed ? 0.3 : 1;
    mats.current.forEach((m) => {
      if (!m) return;
      m.opacity += (oTarget * (m.userData.base ?? 1) - m.opacity) * 0.12;
    });
  });

  // ref callbacks re-run on every render — rebuild the list each time
  mats.current = [];
  const reg = (base) => (m) => {
    if (m) {
      m.userData.base = base;
      mats.current.push(m);
    }
  };

  return (
    <group ref={outer}>
      <group
        ref={inner}
        onPointerOver={(ev) => {
          ev.stopPropagation();
          onHover(index);
        }}
        onPointerOut={() => onHover(-1)}
      >
        {/* ink shadow card behind */}
        <mesh position={[0.06, -0.08, -0.02]}>
          <planeGeometry args={[1.9, 2.5]} />
          <meshBasicMaterial ref={reg(0.35)} color={INK} transparent opacity={0.35} />
        </mesh>
        {/* paper card */}
        <mesh>
          <planeGeometry args={[1.9, 2.5]} />
          <meshBasicMaterial ref={reg(1)} color={PAPER} transparent />
        </mesh>
        {/* accent header bar */}
        <mesh position={[0, 0.95, 0.01]}>
          <planeGeometry args={[1.7, 0.18]} />
          <meshBasicMaterial
            ref={reg(1)}
            color={active || hovered ? ACCENT : INK}
            transparent
          />
        </mesh>
        {[0.55, 0.32, 0.09].map((y, i) => (
          <mesh key={i} position={[-0.15 + i * 0.08, y, 0.01]}>
            <planeGeometry args={[1.3 - i * 0.3, 0.07]} />
            <meshBasicMaterial ref={reg(0.25)} color={INK} transparent opacity={0.25} />
          </mesh>
        ))}
        <mesh position={[0, -0.45, 0.01]}>
          <planeGeometry args={[1.7, 0.85]} />
          <meshBasicMaterial
            ref={reg(0.9)}
            color={ACCENT}
            transparent
            opacity={active ? 0.9 : 0.35}
          />
        </mesh>
        <Text
          position={[0, -1.05, 0.02]}
          fontSize={0.17}
          color={INK}
          anchorX="center"
          anchorY="middle"
          material-side={THREE.FrontSide}
          material-transparent
        >
          {STYLES[index].label}
        </Text>
        {/* card back */}
        <mesh rotation={[0, Math.PI, 0]} position={[0, 0, -0.001]}>
          <planeGeometry args={[1.9, 2.5]} />
          <meshBasicMaterial ref={reg(1)} color="#ddd2bc" transparent />
        </mesh>
      </group>
    </group>
  );
}

// pulls the camera back on narrow viewports until the whole ring fits
function ResponsiveCamera() {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / size.height;
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    // ring half-width incl. card edge + breathing room
    const need = RADIUS + 0.95 + 0.55;
    camera.position.z = Math.max(11.4, need / (Math.tan(halfFov) * aspect));
    camera.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

// drifting paper-dust motes around the ring
function Dust() {
  const ref = useRef();
  const { positions, speeds } = useMemo(() => {
    const n = 160;
    const positions = new Float32Array(n * 3);
    const speeds = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 12;
      speeds[i] = 0.002 + Math.random() * 0.005;
    }
    return { positions, speeds };
  }, []);

  useFrame(() => {
    const arr = ref.current.geometry.attributes.position.array;
    for (let i = 0; i < speeds.length; i++) {
      arr[i * 3 + 1] += speeds[i];
      arr[i * 3] += Math.sin(Date.now() * 0.0004 + i) * 0.0015;
      if (arr[i * 3 + 1] > 4.5) arr[i * 3 + 1] = -4.5;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial color={INK} size={0.035} transparent opacity={0.35} sizeAttenuation />
    </points>
  );
}

function Ring({ progressRef, introRef, dragRef, tiltRef, onFrontChange }) {
  const ring = useRef();
  const frontIndex = useRef(-1);
  const [hoverIdx, setHoverIdx] = useState(-1);

  useFrame(() => {
    if (!ring.current) return;
    dragRef.current.offset += dragRef.current.velocity;
    dragRef.current.velocity *= 0.92;
    const rot = progressRef.current * Math.PI * 3 + dragRef.current.offset;
    ring.current.rotation.y += (-rot - ring.current.rotation.y) * 0.1;

    // whole carousel leans toward the cursor
    ring.current.rotation.x +=
      (0.08 + tiltRef.current.y * 0.16 - ring.current.rotation.x) * 0.06;
    ring.current.rotation.z +=
      (-0.04 - tiltRef.current.x * 0.1 - ring.current.rotation.z) * 0.06;

    const per = (Math.PI * 2) / STYLES.length;
    const idx =
      ((Math.round(-ring.current.rotation.y / per) % STYLES.length) +
        STYLES.length) %
      STYLES.length;
    if (idx !== frontIndex.current) {
      frontIndex.current = idx;
      onFrontChange(idx);
    }
  });

  return (
    <group ref={ring} position={[0, 0.35, 0]}>
      {STYLES.map((s, i) => (
        <FrontAwareCard
          key={s.label}
          index={i}
          total={STYLES.length}
          ringRef={ring}
          hoverIdx={hoverIdx}
          setHoverIdx={setHoverIdx}
          introRef={introRef}
        />
      ))}
      <Dust />
    </group>
  );
}

function FrontAwareCard({ index, total, ringRef, hoverIdx, setHoverIdx, introRef }) {
  const [active, setActive] = useState(false);
  useFrame(() => {
    if (!ringRef.current) return;
    const per = (Math.PI * 2) / total;
    const idx =
      ((Math.round(-ringRef.current.rotation.y / per) % total) + total) % total;
    const isActive = idx === index;
    setActive((prev) => (prev === isActive ? prev : isActive));
  });
  return (
    <Card
      index={index}
      total={total}
      active={active}
      hovered={hoverIdx === index}
      dimmed={hoverIdx !== -1 && hoverIdx !== index}
      introRef={introRef}
      onHover={setHoverIdx}
    />
  );
}

export default function CraftRing() {
  const rootRef = useRef(null);
  const progressRef = useRef(0);
  const introRef = useRef(0);
  const tiltRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef({ offset: 0, velocity: 0, dragging: false, lastX: 0 });
  const [front, setFront] = useState(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: rootRef.current,
        start: "top top",
        end: "+=2600",
        pin: ".ring-stage",
        scrub: true,
        onUpdate: (self) => {
          progressRef.current = self.progress;
        },
      });

      // cards assemble while the section scrolls INTO view, done by pin start
      ScrollTrigger.create({
        trigger: rootRef.current,
        start: "top bottom",
        end: "top top",
        scrub: 0.3,
        onUpdate: (self) => {
          introRef.current = self.progress;
        },
      });

      gsap.from(".ring-heading", {
        opacity: 0,
        y: 40,
        duration: 0.8,
        scrollTrigger: { trigger: rootRef.current, start: "top 70%" },
      });

      charReveal(".ring-heading h2", rootRef.current);
    }, rootRef);
    return () => ctx.revert();
  }, []);

  const onPointerDown = (e) => {
    dragRef.current.dragging = true;
    dragRef.current.lastX = e.clientX;
  };
  const onPointerMove = (e) => {
    tiltRef.current = {
      x: e.clientX / window.innerWidth - 0.5,
      y: e.clientY / window.innerHeight - 0.5,
    };
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.lastX;
    dragRef.current.lastX = e.clientX;
    dragRef.current.velocity = dx * 0.0035;
  };
  const endDrag = () => (dragRef.current.dragging = false);

  return (
    <section className="ring-section" ref={rootRef}>
      <div
        className="ring-stage"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        data-cursor
      >
        <div className="ring-heading">
          <p className="hand accent ring-kicker">what we craft</p>
          <h2>Every kind of site. One standard: unforgettable.</h2>
        </div>

        <Canvas
          className="ring-canvas"
          camera={{ position: [0, 0.5, 11.4], fov: 38 }}
          dpr={[1, 1.8]}
          gl={{ antialias: true, alpha: true }}
        >
          <ResponsiveCamera />
          <Ring
            progressRef={progressRef}
            introRef={introRef}
            dragRef={dragRef}
            tiltRef={tiltRef}
            onFrontChange={setFront}
          />
        </Canvas>

        <div className="ring-caption" key={front}>
          <span className="ring-caption-label">{STYLES[front].label}</span>
          <span className="ring-caption-note hand">{STYLES[front].note}</span>
        </div>
        <p className="ring-hint hand">scroll or drag to spin</p>
      </div>
    </section>
  );
}
