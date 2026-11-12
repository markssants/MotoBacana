"use client";
import { useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { Outlines, Trail } from "@react-three/drei";
import * as THREE from "three";
import { clamp, lerp, nightAt, range, smooth, T } from "./timeline";
import { useStory, useVehicle } from "./storyState";

/** Posição X do veículo ao longo da história (sai da tela no roubo, volta na recuperação). `k` = escala do veículo. */
export function vehicleXAt(p: number, k = 1): number {
  if (p < T.rideOff[0]) return 0;
  if (p < T.rideOff[1]) {
    const t = clamp((p - T.rideOff[0]) / (T.rideOff[1] - T.rideOff[0]));
    return Math.pow(t, 2.2) * 14 * k;
  }
  if (p < T.returnIn[0]) return 14 * k;
  if (p < T.returnIn[1]) {
    const t = clamp((p - T.returnIn[0]) / (T.returnIn[1] - T.returnIn[0]));
    return lerp(-9 * k, 0, 1 - Math.pow(1 - t, 3));
  }
  return 0;
}

const RIM = "#4f6dff";
const SHADOW = new THREE.MeshStandardMaterial({ color: "#020203", roughness: 1, metalness: 0, emissive: "#05070c" });

function Limb({ len, r, ...props }: { len: number; r: number } & ThreeElements["group"]) {
  return (
    <group {...props}>
      <mesh position={[0, -len / 2, 0]} material={SHADOW}>
        <capsuleGeometry args={[r, len, 4, 10]} />
        <Outlines thickness={0.012} color={RIM} />
      </mesh>
    </group>
  );
}

/**
 * Silhueta estilizada (sem rosto, apenas sombra) que se aproxima e leva o veículo.
 * Moto: sobe e sai pilotando. Carro/utilitário/caminhão: entra pela porta e senta ao volante.
 */
function Silhouette() {
  const story = useStory();
  const { scene } = useVehicle();
  const root = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const p = story.p;
    const g = root.current;
    if (!g) return;
    const walk = clamp((p - T.thiefWalk[0]) / (T.thiefWalk[1] - T.thiefWalk[0]));
    const mount = range(p, T.thiefWalk[1], T.rideOff[0]);
    const riding = p >= T.rideOff[0];
    g.visible = p > T.thiefWalk[0] && p < T.rideOff[1] + 0.01 && nightAt(p) > 0.2;
    if (!g.visible) return;
    const theft = scene.theft;
    const stepping = walk > 0 && walk < 1 && mount === 0;
    const swing = stepping ? Math.sin(walk * 28) * 0.5 : 0;
    const bob = stepping ? Math.abs(Math.sin(walk * 28)) * 0.03 : 0;

    if (theft.mode === "ride") {
      let x = lerp(-3.4, -1.05, smooth(walk));
      let y = 0;
      if (mount > 0) {
        x = lerp(-1.05, -0.3, mount);
        y = lerp(0, 0.27, mount);
      }
      if (riding) {
        x = vehicleXAt(p) - 0.3;
        y = 0.27;
      }
      g.position.set(x, y + bob, 0.02);
      g.rotation.z = riding || mount > 0.5 ? -0.25 : 0;
      if (legL.current) legL.current.rotation.z = mount > 0.5 ? 0.9 : swing;
      if (legR.current) legR.current.rotation.z = mount > 0.5 ? 0.7 : -swing;
      if (armL.current) armL.current.rotation.z = mount > 0.5 ? 1.2 : -swing * 0.8;
      if (armR.current) armR.current.rotation.z = mount > 0.5 ? 1.1 : swing * 0.8 + Math.sin(clock.elapsedTime) * 0.02;
      return;
    }

    // entra pela porta: anda até a porta, "entra" (move para dentro e senta)
    const [sx, sy, sz] = theft.seat;
    let x = lerp(theft.walkFrom, theft.doorX, smooth(walk));
    let y = 0;
    let z = theft.outZ;
    if (mount > 0) {
      const into = smooth(clamp(mount * 1.4));
      x = lerp(theft.doorX, sx, into);
      y = lerp(0, sy, smooth(clamp(mount * 1.2)));
      z = lerp(theft.outZ, sz, into);
    }
    if (riding) {
      x = vehicleXAt(p, scene.k) + sx;
      y = sy;
      z = sz;
    }
    const seated = mount > 0.5 || riding;
    g.position.set(x, y + bob, z);
    g.rotation.z = seated ? 0.12 : 0;
    if (legL.current) legL.current.rotation.z = seated ? 1.45 : swing;
    if (legR.current) legR.current.rotation.z = seated ? 1.4 : -swing;
    if (armL.current) armL.current.rotation.z = seated ? 1.1 : -swing * 0.8;
    if (armR.current) armR.current.rotation.z = seated ? 1.05 : swing * 0.8 + Math.sin(clock.elapsedTime) * 0.02;
  });

  return (
    <group ref={root} visible={false}>
      <Limb ref={legL} len={0.66} r={0.07} position={[0, 0.82, 0.07]} />
      <Limb ref={legR} len={0.66} r={0.07} position={[0, 0.82, -0.07]} />
      {/* tronco (moletom) */}
      <mesh position={[0, 1.15, 0]} material={SHADOW} scale={[1, 1, 1.25]}>
        <capsuleGeometry args={[0.17, 0.36, 4, 12]} />
        <Outlines thickness={0.012} color={RIM} />
      </mesh>
      <Limb ref={armL} len={0.52} r={0.055} position={[0, 1.4, 0.2]} />
      <Limb ref={armR} len={0.52} r={0.055} position={[0, 1.4, -0.2]} />
      {/* cabeça com capuz */}
      <mesh position={[0.02, 1.62, 0]} material={SHADOW}>
        <sphereGeometry args={[0.13, 16, 16]} />
        <Outlines thickness={0.012} color={RIM} />
      </mesh>
    </group>
  );
}

/** Luz de alarme vermelha piscando. */
function AlarmLight() {
  const story = useStory();
  const { k } = useVehicle().scene;
  const a = useRef<THREE.PointLight>(null);
  const b = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => {
    const p = story.p;
    const n = nightAt(p);
    const alarm = p > T.alertAt - 0.02 ? 1 : 0.25;
    const on = Math.sin(clock.elapsedTime * (alarm > 0.5 ? 14 : 5)) > 0 ? 1 : 0.1;
    const x = vehicleXAt(p, k);
    if (a.current) {
      a.current.intensity = n * on * 18 * alarm * k;
      a.current.distance = 8 * k;
      a.current.position.set(x - 0.9 * k, 1.4 * k, 1.2 * k);
    }
    if (b.current) {
      b.current.intensity = n * (1 - on) * 10 * alarm * k;
      b.current.distance = 8 * k;
      b.current.position.set(x + 1.6 * k, 2.2 * k, -1.5 * k);
    }
  });
  return (
    <>
      <pointLight ref={a} color="#ff2d3d" distance={8} decay={1.6} intensity={0} />
      <pointLight ref={b} color="#ff2d3d" distance={8} decay={1.6} intensity={0} />
    </>
  );
}

/** Rastro de luz da lanterna enquanto a moto foge. */
export function TailTrail({ target, active, width = 1.6 }: { target: React.RefObject<THREE.Object3D | null>; active: boolean; width?: number }) {
  if (!active) return null;
  return (
    <Trail
      target={target as React.RefObject<THREE.Object3D>}
      width={width}
      length={7}
      color={new THREE.Color("#ff2d3d")}
      attenuation={(t) => t * t}
      decay={1.5}
    />
  );
}

export default function TheftScene() {
  return (
    <>
      <Silhouette />
      <AlarmLight />
    </>
  );
}
