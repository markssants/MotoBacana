"use client";
import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { xrayAt } from "./timeline";
import { useStory } from "./storyState";

/** Peças 3D compartilhadas pelos veículos procedurais (moto, carro, utilitário, caminhão). */
export type V3 = [number, number, number];
export type P2 = [number, number];
const TRIM = "#1d1e22";

/* ------------------------------------------------------------------
 * Efeito raio-X: deixa a carenagem translúcida e desenha arestas
 * em verde "GPS" conforme o progresso do scroll. Funciona com a moto
 * procedural e com qualquer .glb.
 * userData.noXray  → a peça não muda (farol, lanterna)
 * userData.noEdges → fica translúcida, mas sem arestas (molas etc.)
 * ------------------------------------------------------------------ */
export function useXray(root: React.RefObject<THREE.Group | null>, deps: unknown[] = []) {
  const mats = useRef<{ m: THREE.Material & { opacity: number }; base: number }[]>([]);
  const edges = useRef<THREE.LineBasicMaterial | null>(null);

  useLayoutEffect(() => {
    const g = root.current;
    if (!g) return;
    const edgeMat = new THREE.LineBasicMaterial({ color: "#3dff8f", transparent: true, opacity: 0, depthWrite: false });
    edges.current = edgeMat;
    const created: THREE.Object3D[] = [];
    const list: typeof mats.current = [];
    const meshes: THREE.Mesh[] = [];
    g.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && !o.userData.noXray) meshes.push(o as THREE.Mesh);
    });
    for (const mesh of meshes) {
      const src = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const cloned = src.map((m) => {
        const c = m.clone() as THREE.Material & { opacity: number };
        c.transparent = true;
        list.push({ m: c, base: c.opacity ?? 1 });
        return c;
      });
      mesh.material = Array.isArray(mesh.material) ? cloned : cloned[0];
      // Arestas só em geometrias leves, para não pesar em modelos .glb grandes.
      const count = mesh.geometry.attributes.position?.count ?? 0;
      if (count < 6000 && !mesh.userData.noEdges) {
        const line = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 28), edgeMat);
        line.raycast = () => null;
        mesh.add(line);
        created.push(line);
      }
    }
    mats.current = list;
    return () => {
      created.forEach((l) => {
        l.removeFromParent();
        (l as THREE.LineSegments).geometry.dispose();
      });
      edgeMat.dispose();
      list.forEach(({ m }) => m.dispose());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  const story = useStory();
  useFrame(() => {
    const x = xrayAt(story.p);
    for (const { m, base } of mats.current) {
      m.opacity = base * (1 - 0.86 * x);
      m.depthWrite = x < 0.05;
    }
    if (edges.current) edges.current.opacity = x * 0.5;
  });
}


export interface MatProps {
  color?: string;
  metal?: number;
  rough?: number;
  /** < 1 deixa a peça translúcida (vidros) */
  opacity?: number;
}
export function Mat({ color = TRIM, metal = 0.3, rough = 0.45, opacity = 1 }: MatProps) {
  return <meshStandardMaterial color={color} metalness={metal} roughness={rough} transparent={opacity < 1} opacity={opacity} />;
}

/** Peça desenhada pelo perfil lateral (plano XY) e extrudada na largura (Z), com bordas arredondadas. */
export function Part({
  pts,
  depth,
  bevel = 0.02,
  smooth = false,
  z = 0,
  ...mat
}: { pts: P2[]; depth: number; bevel?: number; smooth?: boolean; z?: number } & MatProps) {
  const geo = useMemo(() => {
    const v = pts.map(([x, y]) => new THREE.Vector2(x, y));
    const s = new THREE.Shape();
    s.moveTo(v[0].x, v[0].y);
    if (smooth) s.splineThru([...v.slice(1), v[0]]);
    else {
      v.slice(1).forEach((q) => s.lineTo(q.x, q.y));
      s.closePath();
    }
    const core = Math.max(0.002, depth - bevel * 2);
    let g: THREE.BufferGeometry = new THREE.ExtrudeGeometry(s, {
      depth: core,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel * 0.7,
      bevelSegments: 4,
      curveSegments: 24,
    });
    g.translate(0, 0, -core / 2);
    g.deleteAttribute("normal");
    g.deleteAttribute("uv");
    g = mergeVertices(g, 1e-4);
    g.computeVertexNormals();
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <mesh geometry={geo} position={[0, 0, z]} castShadow>
      <Mat {...mat} />
    </mesh>
  );
}

/** Tubo que passa por vários pontos (quadro, escape, guidão, bagageiro). */
export function Tube({ pts, r, closed = false, ...mat }: { pts: V3[]; r: number; closed?: boolean } & MatProps) {
  const geo = useMemo(
    () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed, "catmullrom", 0.3), 64, r, 16, closed),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  return (
    <mesh geometry={geo} castShadow>
      <Mat {...mat} />
    </mesh>
  );
}

/** Cilindro reto de A até B (raio opcionalmente diferente em cada ponta). */
export function Beam({ from, to, r = 0.02, r2, seg = 16, ...mat }: { from: V3; to: V3; r?: number; r2?: number; seg?: number } & MatProps) {
  const { pos, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return { pos: a.add(b).multiplyScalar(0.5), quat: q, len: dir.length() };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <mesh position={pos} quaternion={quat} castShadow>
      <cylinderGeometry args={[r2 ?? r, r, len, seg]} />
      <Mat {...mat} />
    </mesh>
  );
}

/** Disco/cilindro com eixo em Z (cubos, tampas, discos de freio). */
export function Disc({ at, r, w, ...mat }: { at: V3; r: number; w: number } & MatProps) {
  return (
    <mesh position={at} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[r, r, w, 32]} />
      <Mat {...mat} />
    </mesh>
  );
}

/** Paralama: faixa curva em volta da roda. θ: π = topo, π/2 = frente, 3π/2 = trás. */
export function Fender({ at, r, w, from, to, color, z = 0 }: { at: P2; r: number; w: number; from: number; to: number; color: string; z?: number }) {
  return (
    <mesh position={[at[0], at[1], z]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[r, r, w, 40, 1, true, from, to - from]} />
      <meshStandardMaterial color={color} metalness={0.25} roughness={0.3} side={THREE.DoubleSide} />
    </mesh>
  );
}
