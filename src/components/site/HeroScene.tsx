import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, MeshDistortMaterial, Sparkles } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Group, Mesh } from "three";

// Scene colours mirror the gold and deep-green tokens in src/styles.css.
const GOLD = "#dcb96e";
const PALE_GOLD = "#f3e3bd";
const TEAL = "#5fb3a6";

const BUBBLE_COUNT = 16;
const RISE_SPEED = 0.22;
const TOP = 5;
const BOTTOM = -5;

type Bubble = { x: number; y: number; z: number; size: number; speed: number; phase: number };

// Seeded so the layout is the same on every visit.
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function makeBubbles(): Bubble[] {
  const rand = seeded(7);
  return Array.from({ length: BUBBLE_COUNT }, () => ({
    x: (rand() - 0.5) * 13,
    y: BOTTOM + rand() * (TOP - BOTTOM),
    z: -3 + rand() * 4.5,
    size: 0.14 + rand() * 0.5,
    speed: 0.6 + rand() * 0.9,
    phase: rand() * Math.PI * 2,
  }));
}

function Scene({ still }: { still: boolean }) {
  const rig = useRef<Group>(null);
  const orb = useRef<Group>(null);
  const ringA = useRef<Mesh>(null);
  const ringB = useRef<Mesh>(null);
  const bubbleRefs = useRef<(Mesh | null)[]>([]);
  const pointer = useRef({ x: 0, y: 0 });
  const bubbles = useMemo(makeBubbles, []);
  const state = useRef(bubbles.map((b) => b.y));
  const narrow = useThree((s) => s.size.width < 768);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((frame, delta) => {
    const dt = still ? 0 : Math.min(delta, 0.05);
    const t = frame.clock.elapsedTime;
    const scroll = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.5);
    const ease = 1 - Math.exp(-3 * Math.min(delta, 0.05));

    if (rig.current) {
      rig.current.rotation.y += (pointer.current.x * 0.22 - rig.current.rotation.y) * ease;
      rig.current.rotation.x += (pointer.current.y * 0.14 - rig.current.rotation.x) * ease;
      rig.current.position.y += (scroll * 2.2 - rig.current.position.y) * ease;
    }
    if (orb.current) {
      orb.current.rotation.y += dt * 0.25;
      if (!still) orb.current.position.y = Math.sin(t * 0.7) * 0.16;
      const s = 1 - Math.min(scroll, 1) * 0.25;
      orb.current.scale.setScalar(s);
    }
    if (ringA.current) ringA.current.rotation.z += dt * 0.3;
    if (ringB.current) ringB.current.rotation.z -= dt * 0.2;

    bubbles.forEach((b, i) => {
      const mesh = bubbleRefs.current[i];
      if (!mesh) return;
      let y = (state.current[i] ?? b.y) + dt * RISE_SPEED * b.speed;
      if (y > TOP) y = BOTTOM;
      state.current[i] = y;
      mesh.position.set(b.x + Math.sin(t * 0.5 * b.speed + b.phase) * 0.35, y, b.z);
    });
  });

  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} color={PALE_GOLD} />
      <pointLight position={[-6, -2, 2]} intensity={30} color={TEAL} />

      <group ref={rig}>
        <group position={narrow ? [0, -1.9, 0] : [2.7, 0.1, 0]} scale={narrow ? 0.72 : 1}>
          <group ref={orb}>
            <mesh>
              <sphereGeometry args={[1.45, 96, 96]} />
              <MeshDistortMaterial
                color={GOLD}
                metalness={1}
                roughness={0.14}
                distort={0.36}
                speed={still ? 0 : 1.5}
                envMapIntensity={1.6}
              />
            </mesh>
          </group>
          <mesh ref={ringA} rotation={[1.25, 0.3, 0]}>
            <torusGeometry args={[2.25, 0.012, 16, 220]} />
            <meshStandardMaterial color={PALE_GOLD} metalness={1} roughness={0.2} />
          </mesh>
          <mesh ref={ringB} rotation={[1.7, -0.5, 0.4]}>
            <torusGeometry args={[2.7, 0.008, 16, 220]} />
            <meshStandardMaterial color={GOLD} metalness={1} roughness={0.25} />
          </mesh>
        </group>

        {bubbles.map((b, i) => (
          <mesh
            key={i}
            ref={(m) => {
              bubbleRefs.current[i] = m;
            }}
            position={[b.x, b.y, b.z]}
            scale={b.size}
          >
            <sphereGeometry args={[1, 40, 40]} />
            <meshPhysicalMaterial
              color="#ffffff"
              transparent
              opacity={0.2}
              roughness={0}
              metalness={0.1}
              clearcoat={1}
              iridescence={1}
              iridescenceIOR={1.35}
              iridescenceThicknessMinimum={120}
              iridescenceThicknessMaximum={760}
              envMapIntensity={3}
              depthWrite={false}
            />
          </mesh>
        ))}

        <Sparkles
          count={70}
          scale={[14, 8, 6]}
          size={2.2}
          speed={still ? 0 : 0.35}
          color={PALE_GOLD}
          opacity={0.7}
        />
      </group>

      <Environment resolution={256}>
        <Lightformer
          intensity={3}
          position={[0, 5, -2]}
          scale={[12, 6, 1]}
          rotation-x={Math.PI / 2}
        />
        <Lightformer
          intensity={2.2}
          color={PALE_GOLD}
          position={[5, 1, 3]}
          rotation-y={-Math.PI / 2}
          scale={[8, 3, 1]}
        />
        <Lightformer
          intensity={1.4}
          color={TEAL}
          position={[-6, 0, 2]}
          rotation-y={Math.PI / 2}
          scale={[8, 2, 1]}
        />
        <Lightformer
          intensity={1}
          color="#1c3d37"
          position={[0, -5, 0]}
          rotation-x={-Math.PI / 2}
          scale={[12, 12, 1]}
        />
        <Lightformer intensity={2.5} position={[0, 1, 7]} scale={[3, 5, 1]} />
      </Environment>
    </>
  );
}

export default function HeroScene() {
  const [ready, setReady] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <div
      aria-hidden="true"
      data-scene-ready={ready ? "" : undefined}
      className="absolute inset-0 transition-opacity duration-1000"
      style={{ opacity: ready ? 1 : 0 }}
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 8.5], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={() => setReady(true)}
        style={{ pointerEvents: "none" }}
      >
        <Scene still={still} />
      </Canvas>
    </div>
  );
}
