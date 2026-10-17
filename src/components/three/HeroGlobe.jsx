import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, Stars } from "@react-three/drei";
import * as THREE from "three";

const RADIUS = 1.6;

const DESTINATIONS = [
  { name: "Cox's Bazar", search: "cox", lat: 21.43, lon: 92.0 },
  { name: "Sajek", search: "sajek", lat: 23.38, lon: 92.29 },
  { name: "Sundarbans", search: "sundarban", lat: 21.95, lon: 89.18 },
  { name: "Sreemangal", search: "sreemangal", lat: 24.31, lon: 91.73 },
  { name: "Bandarban", search: "bandarban", lat: 22.19, lon: 92.22 },
  { name: "Kuakata", search: "kuakata", lat: 21.82, lon: 90.12 },
];

function latLonToVector(lat, lon, radius) {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

// Evenly spread dots over a sphere (Fibonacci lattice) for a "data globe" look.
function useGlobeDots(count = 1600) {
  return useMemo(() => {
    const positions = new Float32Array(count * 3);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i += 1) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = golden * i;
      positions.set([Math.cos(theta) * r * RADIUS, y * RADIUS, Math.sin(theta) * r * RADIUS], i * 3);
    }
    return positions;
  }, [count]);
}

function Marker({ destination, onSelect }) {
  const [hovered, setHovered] = useState(false);
  const position = useMemo(
    () => latLonToVector(destination.lat, destination.lon, RADIUS * 1.01),
    [destination],
  );
  const ring = useRef();

  useFrame(({ clock }) => {
    if (!ring.current) return;
    const s = 1 + ((clock.elapsedTime * 0.8 + destination.lat) % 1) * 2.5;
    ring.current.scale.setScalar(s);
    ring.current.material.opacity = Math.max(0, 0.7 - (s - 1) / 3.5);
  });

  return (
    <group position={position}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect(destination);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "";
        }}
      >
        <sphereGeometry args={[hovered ? 0.045 : 0.032, 16, 16]} />
        <meshBasicMaterial color="#f9a51a" />
      </mesh>
      <mesh ref={ring}>
        <sphereGeometry args={[0.032, 16, 16]} />
        <meshBasicMaterial color="#f9a51a" transparent opacity={0.5} />
      </mesh>
      {hovered ? (
        <Html distanceFactor={6} center style={{ pointerEvents: "none" }}>
          <div className="-translate-y-6 whitespace-nowrap rounded-full bg-white px-3 py-1 text-xs font-bold text-brand-900 shadow-lg">
            {destination.name} →
          </div>
        </Html>
      ) : null}
    </group>
  );
}

function Globe({ onSelect }) {
  const group = useRef();
  const dots = useGlobeDots();

  // Face Bangladesh toward the camera, then sway gently around it.
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.rotation.y = Math.PI + Math.sin(clock.elapsedTime * 0.15) * 0.45;
    group.current.rotation.x = 0.42;
  });

  return (
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[RADIUS * 0.985, 48, 48]} />
        <meshStandardMaterial color="#0b5266" roughness={0.8} metalness={0.1} />
      </mesh>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dots, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#7fd3e6" size={0.018} sizeAttenuation transparent opacity={0.75} />
      </points>
      <mesh scale={1.08}>
        <sphereGeometry args={[RADIUS, 48, 48]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.07} side={THREE.BackSide} />
      </mesh>
      {DESTINATIONS.map((d) => (
        <Marker key={d.name} destination={d} onSelect={onSelect} />
      ))}
    </group>
  );
}

/** Stops the render loop while the globe is scrolled out of view. */
function useInView(ref) {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    if (!ref.current || !window.IntersectionObserver) return undefined;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return inView;
}

export default function HeroGlobe({ onSelect }) {
  const wrapper = useRef(null);
  const inView = useInView(wrapper);

  return (
    <div ref={wrapper} className="h-full w-full">
      <Canvas
        frameloop={inView ? "always" : "never"}
        camera={{ position: [0, 0, 4.4], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        aria-label="Interactive globe showing Travel Guru destinations in Bangladesh"
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 2, 4]} intensity={1.4} />
        <Stars radius={60} depth={30} count={800} factor={3} fade speed={0.6} />
        <Globe onSelect={onSelect} />
      </Canvas>
    </div>
  );
}
