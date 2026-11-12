"use client";
import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Edges } from "@react-three/drei";
import * as THREE from "three";
import { clamp, nightAt, range, T, window4, xrayAt } from "./timeline";
import { useStory, useVehicle } from "./storyState";

const tmp = new THREE.Vector3();

const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

/** Caixinha preta do rastreador com LED, encaixe animado, ondas de sinal e hotspots. */
export default function TrackerReveal() {
  const story = useStory();
  const vehicle = useVehicle();
  const { pos, scale } = vehicle.scene.tracker;
  const group = useRef<THREE.Group>(null);
  const led = useRef<THREE.MeshStandardMaterial>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const anchors = useRef<(THREE.Object3D | null)[]>([]);
  const { camera, size } = useThree();

  useFrame(({ clock }) => {
    const p = story.p;
    const t = clock.elapsedTime;
    const drop = range(p, ...T.trackerDrop);
    const g = group.current;
    if (g) {
      g.visible = p > T.trackerDrop[0] - 0.005;
      g.position.y = pos[1] + (1 - easeOutBack(clamp(drop))) * 0.55 * scale;
      g.rotation.y = (1 - drop) * 1.4;
    }
    // LED pisca (mais rápido durante o roubo)
    const night = nightAt(p);
    const speed = night > 0.3 ? 9 : 4;
    if (led.current) led.current.emissiveIntensity = Math.sin(t * speed) > 0 ? 4 : 0.3;

    // Ondas de sinal GPS: aparecem no raio-X e durante o roubo
    const signal = Math.max(xrayAt(p) * drop, night);
    [ringA.current, ringB.current].forEach((r, i) => {
      if (!r) return;
      const k = (t * 0.7 + i * 0.5) % 1;
      r.scale.setScalar(0.1 + k * 1.6);
      (r.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.6 * signal;
      r.visible = signal > 0.01;
    });

    // Hotspots (labels DOM projetados na tela)
    const h = window4(p, ...T.hotspots);
    story.hotspotEls.forEach((el, i) => {
      const a = anchors.current[i];
      if (!el || !a) return;
      const d = clamp(h * 1.6 - i * 0.15);
      el.style.opacity = String(d);
      el.style.visibility = d > 0.01 ? "visible" : "hidden";
      if (d <= 0.01) return;
      a.getWorldPosition(tmp).project(camera);
      let x = (tmp.x * 0.5 + 0.5) * size.width;
      // mantém o label dentro da tela (celular)
      const w = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
      x = vehicle.hotspots[i].side === "left" ? Math.max(x, w + 6) : Math.min(x, size.width - w - 6);
      const y = (-tmp.y * 0.5 + 0.5) * size.height + (1 - d) * 8;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
  });

  return (
    <group position={[pos[0], 0, pos[2]]}>
      <group ref={group} visible={false}>
        <group scale={scale}>
          <group scale={1.4}>
            {/* corpo do rastreador */}
            <mesh castShadow scale={1.25}>
              <boxGeometry args={[0.15, 0.055, 0.1]} />
              <meshStandardMaterial color="#060607" roughness={0.45} metalness={0.4} />
              <Edges color="#3dff8f" threshold={15} />
            </mesh>
            <mesh position={[0, 0.029, 0]}>
              <boxGeometry args={[0.11, 0.004, 0.07]} />
              <meshStandardMaterial color="#1d1f24" roughness={0.6} />
            </mesh>
            {/* LED */}
            <mesh position={[0.05, 0.033, 0.025]}>
              <sphereGeometry args={[0.009, 12, 12]} />
              <meshStandardMaterial ref={led} color="#3dff8f" emissive="#3dff8f" emissiveIntensity={3} toneMapped={false} />
            </mesh>
            {/* fio para a bateria */}
            <mesh position={[-0.1, -0.01, 0]} rotation={[0, 0, 0.4]}>
              <cylinderGeometry args={[0.005, 0.005, 0.08, 6]} />
              <meshStandardMaterial color="#d42020" />
            </mesh>
          </group>
          {/* ondas de sinal */}
          {[ringA, ringB].map((r, i) => (
            <mesh key={i} ref={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
              <ringGeometry args={[0.18, 0.2, 48]} />
              <meshBasicMaterial color="#3dff8f" transparent opacity={0} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
            </mesh>
          ))}

          {vehicle.hotspots.map((hs, i) => (
            <object3D
              key={hs.label}
              position={hs.pos}
              ref={(o) => {
                anchors.current[i] = o;
              }}
            />
          ))}
        </group>
      </group>
    </group>
  );
}
