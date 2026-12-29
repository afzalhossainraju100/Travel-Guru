import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BANGLADESH_RINGS } from "../../lib/bangladeshOutline";
import { project } from "../../lib/destinations";
import { useInView } from "../../hooks/useInView";

const SCALE = 0.66;
const DEPTH = 0.16;
const TILT = -0.72;
const MAX_YAW = 0.75;

const position = (destination) => project(destination.coords[1], destination.coords[0], SCALE);

function Land() {
  const geometry = useMemo(() => {
    const shapes = BANGLADESH_RINGS.map(
      (ring) => new THREE.Shape(ring.map(([lon, lat]) => new THREE.Vector2(...project(lon, lat, SCALE)))),
    );
    return new THREE.ExtrudeGeometry(shapes, {
      depth: DEPTH, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2,
    });
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial attach="material-0" color="#138aa6" roughness={0.75} />
      <meshStandardMaterial attach="material-1" color="#0a4252" roughness={0.9} />
    </mesh>
  );
}

function Pin({ destination, active, hovered, onSelect, onHover, onTrack }) {
  const ring = useRef(null);
  const anchor = useRef(null);
  const [x, y] = position(destination);
  const raised = active || hovered;

  // Selecting a pin can navigate away while it is hovered, so also reset the
  // cursor on unmount.
  useEffect(() => {
    if (!hovered) return undefined;
    document.body.style.cursor = "pointer";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered]);

  // Keep the HTML tooltip above the hovered pin while the map sways.
  useFrame(({ camera, size }) => {
    if (!hovered || !anchor.current) return;
    const point = anchor.current.getWorldPosition(new THREE.Vector3()).project(camera);
    onTrack(((point.x + 1) / 2) * size.width, ((1 - point.y) / 2) * size.height);
  });

  useFrame(({ clock }) => {
    if (!ring.current) return;
    const t = (clock.elapsedTime * 0.7) % 1;
    ring.current.scale.setScalar(1 + t * 2.4);
    ring.current.material.opacity = 0.7 * (1 - t);
  });

  return (
    <group ref={anchor} position={[x, y, DEPTH + 0.02]}>
      {/* Invisible, larger hit area: the visible pin is small. */}
      <mesh
        position={[0, 0, 0.12]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta < 6) onSelect(destination); // ignore the end of a drag
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(destination);
        }}
        onPointerOut={() => onHover(null)}
      >
        <sphereGeometry args={[0.12, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <group scale={raised ? 1.45 : 1}>
        <mesh position={[0, 0, 0.06]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.035, 0.12, 12]} />
          <meshStandardMaterial color="#f9a51a" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.145]}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshStandardMaterial color={raised ? "#ffffff" : "#f9a51a"} roughness={0.35} />
        </mesh>
      </group>
      {active ? (
        <mesh ref={ring}>
          <ringGeometry args={[0.07, 0.09, 32]} />
          <meshBasicMaterial color="#f9a51a" transparent opacity={0.7} depthWrite={false} />
        </mesh>
      ) : null}
    </group>
  );
}

/** The bus from the logo. Drives to whichever destination is selected. */
function Bus({ target }) {
  const bus = useRef(null);
  const [goalX, goalY] = position(target);
  const [start] = useState(() => project(90.38, 23.78, SCALE)); // sets off from Dhaka

  useFrame((_, delta) => {
    const node = bus.current;
    if (!node) return;
    const dx = goalX - 0.24 - node.position.x;
    const dy = goalY - 0.04 - node.position.y; // park just beside the pin
    const distance = Math.hypot(dx, dy);
    if (distance < 0.004) return;
    const dt = Math.min(delta, 0.05); // a paused tab must not teleport it
    const step = Math.min(distance, Math.max(0.12, distance * 2) * dt);
    node.position.x += (dx / distance) * step;
    node.position.y += (dy / distance) * step;
    const heading = Math.atan2(dy, dx);
    const turn = Math.atan2(Math.sin(heading - node.rotation.z), Math.cos(heading - node.rotation.z));
    node.rotation.z += turn * Math.min(1, dt * 7);
  });

  return (
    <group ref={bus} position={[start[0], start[1], DEPTH + 0.05]} scale={1.15}>
      <mesh position={[0, 0, 0.045]}>
        <boxGeometry args={[0.27, 0.11, 0.05]} />
        <meshStandardMaterial color="#ffffff" roughness={0.35} />
      </mesh>
      {/* window band, inset under the roof */}
      <mesh position={[0, 0, 0.09]}>
        <boxGeometry args={[0.262, 0.102, 0.045]} />
        <meshStandardMaterial color="#10191d" roughness={0.2} />
      </mesh>
      <mesh position={[0, 0, 0.12]}>
        <boxGeometry args={[0.27, 0.11, 0.016]} />
        <meshStandardMaterial color="#ffffff" roughness={0.35} />
      </mesh>
      <mesh position={[-0.02, 0, 0.134]}>
        <boxGeometry args={[0.12, 0.06, 0.014]} />
        <meshStandardMaterial color="#f9a51a" />
      </mesh>
      {[-0.08, 0.08].map((x) => (
        <mesh key={x} position={[x, 0, 0.014]}>
          <cylinderGeometry args={[0.028, 0.028, 0.118, 16]} />
          <meshStandardMaterial color="#10191d" />
        </mesh>
      ))}
    </group>
  );
}

function Scene({ destinations, selected, hovered, onSelect, onHover, onTrack, drag }) {
  const group = useRef(null);
  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    const sway = drag.current.active ? 0 : Math.sin(clock.elapsedTime * 0.35) * 0.1;
    group.current.rotation.z = THREE.MathUtils.damp(group.current.rotation.z, drag.current.yaw + sway, 5, delta);
  });

  return (
    <group position={[0, 0.3, 0]} rotation={[TILT, 0, 0]}>
      <group ref={group}>
        <Land />
        {destinations.map((d) => (
          <Pin
            key={d.key}
            destination={d}
            active={d.key === selected?.key}
            hovered={d.key === hovered?.key}
            onSelect={onSelect}
            onHover={onHover}
            onTrack={onTrack}
          />
        ))}
        {selected?.coords ? <Bus target={selected} /> : null}
      </group>
    </group>
  );
}

export default function HeroMap({ destinations, selected, onSelect }) {
  const wrapper = useRef(null);
  const tooltip = useRef(null);
  const [hovered, setHovered] = useState(null);
  const drag = useRef({ active: false, x: 0, yaw: 0 });
  const inView = useInView(wrapper);
  const pinned = useMemo(() => destinations.filter((d) => d.coords), [destinations]);

  // Runs every frame while a pin is hovered, so it skips React state.
  const trackTooltip = (left, top) => {
    if (tooltip.current) tooltip.current.style.transform = `translate(${left}px, ${top}px) translate(-50%, -170%)`;
  };

  const endDrag = () => {
    drag.current.active = false;
  };

  return (
    <div
      ref={wrapper}
      className="relative h-full w-full cursor-grab touch-pan-y active:cursor-grabbing"
      onPointerDown={(e) => {
        drag.current.active = true;
        drag.current.x = e.clientX;
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d.active) return;
        d.yaw = THREE.MathUtils.clamp(d.yaw + (e.clientX - d.x) * 0.006, -MAX_YAW, MAX_YAW);
        d.x = e.clientX;
      }}
      onPointerUp={endDrag}
      onPointerLeave={endDrag}
      onPointerCancel={endDrag}
    >
      <Canvas
        frameloop={inView ? "always" : "never"}
        camera={{ position: [0, 0, 4.7], fov: 42 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        style={{ touchAction: "pan-y" }}
        aria-hidden="true"
      >
        <ambientLight intensity={1.1} />
        <directionalLight position={[2, 3, 5]} intensity={2.2} />
        <Scene
          destinations={pinned}
          selected={selected}
          hovered={hovered}
          onSelect={onSelect}
          onHover={setHovered}
          onTrack={trackTooltip}
          drag={drag}
        />
      </Canvas>
      <div
        ref={tooltip}
        data-map-tooltip
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded-full bg-white px-3 py-1 text-xs font-bold text-brand-900 shadow-lg transition-opacity ${hovered ? "opacity-100" : "opacity-0"}`}
      >
        {hovered?.name}
      </div>
    </div>
  );
}
