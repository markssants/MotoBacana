"use client";
import { Component, Suspense, useMemo, useRef, type ReactNode } from "react";
import { RoundedBox, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { MOTO_MODEL } from "@/config/site";
import { Beam, Disc, Fender, Part, Tube, useXray, type P2, type V3 } from "./parts";

/* ------------------------------------------------------------------
 * Moto procedural no estilo street 160cc (inspirada na Honda CG 160 Fan),
 * sem logotipos. Medidas aproximadas da real, em metros: entre-eixos
 * 1,31 m, rodas aro 18, banco a ~0,80 m.
 * Frente apontando para +X, rodas no chão (y = 0). Lado direito = +Z
 * (o lado do escapamento, que é o que a câmera mostra).
 * ------------------------------------------------------------------ */
const BODY = MOTO_MODEL.color; // cor da carenagem (tanque, aletas, paralama, rabeta)
const TRIM = "#1d1e22"; // plásticos pretos
const FRAME = "#121215";
const ENGINE = "#2a2b30";
const ALU = "#a7abb3"; // tampas de motor
const CHROME = "#d3d7de";
const RUBBER = "#0c0c0e";
const SEAT = "#101012";
const AMBER = "#ff9a1f";

const WHEEL_R = 0.31;
const RW: [number, number] = [-0.655, WHEEL_R];
const FW: [number, number] = [0.655, WHEEL_R];


function Wheel({ at, front }: { at: P2; front?: boolean }) {
  const spokes = useMemo(() => {
    const out: number[] = [];
    for (let i = 0; i < 5; i++) for (const o of [-0.11, 0.11]) out.push((i / 5) * Math.PI * 2 + o + 0.3);
    return out;
  }, []);
  return (
    <group position={[at[0], at[1], 0]}>
      {/* pneu */}
      <mesh castShadow userData={{ noEdges: true }}>
        <torusGeometry args={[WHEEL_R - 0.046, 0.046, 16, 64]} />
        <meshStandardMaterial color={RUBBER} roughness={0.92} />
      </mesh>
      {/* aro */}
      {[-0.026, 0.026].map((z) => (
        <mesh key={z} position={[0, 0, z]} userData={{ noEdges: true }}>
          <torusGeometry args={[0.226, 0.011, 10, 64]} />
          <meshStandardMaterial color={TRIM} metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.222, 0.222, 0.05, 48, 1, true]} />
        <meshStandardMaterial color={TRIM} metalness={0.6} roughness={0.35} side={THREE.DoubleSide} />
      </mesh>
      {/* raios */}
      {spokes.map((a, i) => (
        <mesh key={i} position={[Math.cos(a) * 0.14, Math.sin(a) * 0.14, 0]} rotation={[0, 0, a]} userData={{ noEdges: true }}>
          <boxGeometry args={[0.175, 0.02, 0.018]} />
          <meshStandardMaterial color={TRIM} metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
      {/* cubo */}
      <Disc at={[0, 0, 0]} r={front ? 0.05 : 0.085} w={front ? 0.12 : 0.13} color={ALU} metal={0.8} rough={0.3} />
      <Disc at={[0, 0, 0]} r={0.018} w={0.2} color={CHROME} metal={1} rough={0.2} />
      {front ? (
        <>
          {/* disco de freio (lado esquerdo) e pinça */}
          <Disc at={[0, 0, -0.068]} r={0.13} w={0.006} color={CHROME} metal={1} rough={0.25} />
          <mesh position={[-0.1, 0.075, -0.07]} rotation={[0, 0, 0.6]} castShadow>
            <boxGeometry args={[0.055, 0.09, 0.05]} />
            <meshStandardMaterial color={TRIM} metalness={0.5} roughness={0.4} />
          </mesh>
        </>
      ) : (
        <>
          {/* coroa (lado esquerdo) */}
          <Disc at={[0, 0, -0.078]} r={0.105} w={0.008} color={ALU} metal={0.9} rough={0.3} />
        </>
      )}
    </group>
  );
}

/** Amortecedor traseiro com mola. */
function Shock({ from, to }: { from: V3; to: V3 }) {
  const { pos, quat, len, spring } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    const len = dir.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    const pts: THREE.Vector3[] = [];
    const turns = 9;
    for (let i = 0; i <= 180; i++) {
      const t = i / 180;
      const ang = t * turns * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(ang) * 0.03, -len * 0.32 + t * len * 0.62, Math.sin(ang) * 0.03));
    }
    const spring = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 360, 0.006, 6, false);
    return { pos: a.add(b).multiplyScalar(0.5), quat: q, len, spring };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <group position={pos} quaternion={quat}>
      <mesh castShadow>
        <cylinderGeometry args={[0.017, 0.017, len, 12]} />
        <meshStandardMaterial color={CHROME} metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[0, len * 0.38, 0]}>
        <cylinderGeometry args={[0.026, 0.026, len * 0.22, 14]} />
        <meshStandardMaterial color={TRIM} metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh geometry={spring} userData={{ noEdges: true }} castShadow>
        <meshStandardMaterial color="#34353b" metalness={0.7} roughness={0.35} />
      </mesh>
    </group>
  );
}

/** Motor monocilíndrico arrefecido a ar (aletas), cilindro inclinado para a frente. */
function Engine() {
  return (
    <group>
      {/* cárter */}
      <Part
        smooth
        depth={0.26}
        bevel={0.03}
        color={ENGINE}
        metal={0.55}
        rough={0.45}
        pts={[
          [0.2, 0.44],
          [0.25, 0.32],
          [0.2, 0.21],
          [0.03, 0.17],
          [-0.12, 0.2],
          [-0.17, 0.31],
          [-0.12, 0.44],
          [0.04, 0.49],
        ]}
      />
      {/* tampa da embreagem (lado direito) e do magneto (lado esquerdo) */}
      <Disc at={[0.07, 0.33, 0.145]} r={0.105} w={0.04} color={ALU} metal={0.85} rough={0.3} />
      <Disc at={[0.07, 0.33, 0.17]} r={0.05} w={0.02} color={CHROME} metal={1} rough={0.2} />
      <Disc at={[-0.06, 0.33, -0.145]} r={0.1} w={0.04} color={ALU} metal={0.85} rough={0.3} />
      {/* pinhão */}
      <Disc at={[-0.06, 0.29, -0.175]} r={0.035} w={0.012} color={ALU} metal={0.9} rough={0.3} />
      {/* cilindro com aletas */}
      <group position={[0.17, 0.46, 0]} rotation={[0, 0, -0.28]}>
        <mesh position={[0, 0.12, 0]} castShadow>
          <boxGeometry args={[0.12, 0.24, 0.12]} />
          <meshStandardMaterial color={ENGINE} metalness={0.6} roughness={0.4} />
        </mesh>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <mesh key={i} position={[0, 0.035 + i * 0.03, 0]} castShadow userData={{ noEdges: true }}>
            <boxGeometry args={[0.2 - i * 0.004, 0.011, 0.21 - i * 0.004]} />
            <meshStandardMaterial color={i % 2 ? "#4a4c53" : "#5b5e66"} metalness={0.75} roughness={0.35} />
          </mesh>
        ))}
        {/* cabeçote */}
        <mesh position={[0, 0.27, 0]} castShadow>
          <boxGeometry args={[0.17, 0.07, 0.19]} />
          <meshStandardMaterial color={ENGINE} metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[0.0, 0.315, 0]} castShadow>
          <boxGeometry args={[0.12, 0.03, 0.14]} />
          <meshStandardMaterial color={ALU} metalness={0.85} roughness={0.3} />
        </mesh>
      </group>
      {/* corpo de borboleta / admissão */}
      <Beam from={[0.08, 0.6, 0]} to={[-0.06, 0.66, 0]} r={0.03} color={TRIM} />
    </group>
  );
}

export function LowPolyMoto({ tailRef }: { tailRef?: React.RefObject<THREE.Object3D | null> }) {
  const ref = useRef<THREE.Group>(null);
  useXray(ref);
  return (
    <group ref={ref}>
      <Wheel at={RW} />
      <Wheel at={FW} front />

      {/* ---------- suspensão dianteira ---------- */}
      {[0.078, -0.078].map((z) => (
        <group key={z}>
          {/* bengala (parte de baixo, alumínio) */}
          <Beam from={[FW[0] + 0.005, FW[1] - 0.02, z]} to={[0.565, 0.56, z]} r={0.03} color={ALU} metal={0.8} rough={0.3} />
          {/* tubo cromado */}
          <Beam from={[0.565, 0.56, z]} to={[0.41, 0.99, z]} r={0.02} color={CHROME} metal={1} rough={0.15} />
        </group>
      ))}
      {/* mesas (inferior e superior) */}
      <mesh position={[0.455, 0.86, 0]} rotation={[0, 0, -0.35]} castShadow>
        <boxGeometry args={[0.06, 0.035, 0.22]} />
        <meshStandardMaterial color={FRAME} metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0.405, 0.995, 0]} rotation={[0, 0, -0.35]} castShadow>
        <boxGeometry args={[0.07, 0.025, 0.22]} />
        <meshStandardMaterial color={ALU} metalness={0.8} roughness={0.3} />
      </mesh>
      {/* paralama dianteiro */}
      <Fender at={FW} r={WHEEL_R + 0.035} w={0.115} from={Math.PI * 0.62} to={Math.PI * 1.22} color={BODY} />

      {/* ---------- quadro (berço simples) ---------- */}
      <Beam from={[0.44, 0.8, 0]} to={[0.385, 0.95, 0]} r={0.034} color={FRAME} />
      <Tube
        r={0.021}
        color={FRAME}
        pts={[
          [0.43, 0.82, 0],
          [0.34, 0.58, 0],
          [0.3, 0.3, 0],
          [0.2, 0.15, 0],
          [0.0, 0.13, 0],
          [-0.12, 0.2, 0],
        ]}
      />
      <Tube
        r={0.024}
        color={FRAME}
        pts={[
          [0.4, 0.9, 0],
          [0.15, 0.83, 0],
          [-0.06, 0.74, 0],
          [-0.13, 0.6, 0],
          [-0.12, 0.38, 0],
          [-0.12, 0.2, 0],
        ]}
      />
      {[0.09, -0.09].map((z) => (
        <Tube
          key={z}
          r={0.014}
          color={FRAME}
          pts={[
            [-0.08, 0.74, z],
            [-0.4, 0.78, z],
            [-0.76, 0.81, z * 0.8],
          ]}
        />
      ))}

      {/* ---------- motor e escapamento ---------- */}
      <Engine />
      <Tube
        r={0.021}
        color="#3a3b40"
        metal={0.8}
        rough={0.3}
        pts={[
          [0.3, 0.68, 0.03],
          [0.37, 0.56, 0.07],
          [0.34, 0.3, 0.11],
          [0.22, 0.16, 0.14],
          [0.0, 0.15, 0.16],
          [-0.2, 0.24, 0.17],
        ]}
      />
      {/* silencioso com protetor de calor */}
      <group position={[-0.45, 0.335, 0.185]} rotation={[0, 0, 0.36]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.055, 0.065, 0.5, 24]} />
          <meshStandardMaterial color="#17171a" metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} position={[0.02, 0, 0.004]}>
          <cylinderGeometry args={[0.07, 0.074, 0.3, 24, 1, true, Math.PI * 0.05, Math.PI * 0.9]} />
          <meshStandardMaterial color={CHROME} metalness={1} roughness={0.15} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} position={[-0.27, 0, 0]}>
          <cylinderGeometry args={[0.03, 0.045, 0.05, 20]} />
          <meshStandardMaterial color={ALU} metalness={0.9} roughness={0.25} />
        </mesh>
      </group>

      {/* ---------- suspensão traseira ---------- */}
      {[0.1, -0.1].map((z) => (
        <Beam key={z} from={[-0.11, 0.38, z]} to={[RW[0], RW[1], z]} r={0.022} color={FRAME} seg={8} />
      ))}
      <Shock from={[-0.57, 0.35, 0.125]} to={[-0.5, 0.79, 0.115]} />
      <Shock from={[-0.57, 0.35, -0.125]} to={[-0.5, 0.79, -0.115]} />
      {/* protetor de corrente (lado esquerdo) */}
      <Part
        depth={0.014}
        bevel={0.004}
        z={-0.135}
        color={TRIM}
        pts={[
          [-0.06, 0.4],
          [-0.6, 0.355],
          [-0.62, 0.325],
          [-0.06, 0.36],
        ]}
      />
      {/* paralama traseiro interno */}
      <Fender at={RW} r={WHEEL_R + 0.03} w={0.12} from={Math.PI * 0.95} to={Math.PI * 1.32} color={TRIM} />

      {/* ---------- tanque com aletas ---------- */}
      <Part
        smooth
        depth={0.3}
        bevel={0.05}
        color={BODY}
        metal={0.35}
        rough={0.22}
        pts={[
          [0.37, 0.91],
          [0.29, 0.975],
          [0.12, 0.985],
          [-0.02, 0.93],
          [-0.05, 0.84],
          [0.06, 0.8],
          [0.3, 0.81],
        ]}
      />
      {/* tampa do tanque */}
      <mesh position={[0.17, 1.015, 0]} castShadow>
        <cylinderGeometry args={[0.042, 0.045, 0.02, 24]} />
        <meshStandardMaterial color={ALU} metalness={0.9} roughness={0.25} />
      </mesh>
      {[1, -1].map((side) => (
        <group key={side}>
          {/* aleta lateral do tanque */}
          <Part
            depth={0.03}
            bevel={0.01}
            z={side * 0.185}
            color={BODY}
            metal={0.35}
            rough={0.22}
            pts={[
              [0.4, 0.94],
              [0.3, 0.965],
              [0.14, 0.9],
              [0.1, 0.77],
              [0.2, 0.68],
              [0.38, 0.78],
            ]}
          />
          {/* grafismo */}
          <Part
            depth={0.006}
            bevel={0.002}
            z={side * 0.204}
            color="#e9e9ec"
            metal={0.2}
            rough={0.35}
            pts={[
              [0.36, 0.905],
              [0.16, 0.85],
              [0.15, 0.825],
              [0.34, 0.875],
            ]}
          />
          <Part
            depth={0.006}
            bevel={0.002}
            z={side * 0.204}
            color={TRIM}
            pts={[
              [0.34, 0.83],
              [0.18, 0.79],
              [0.2, 0.72],
              [0.35, 0.79],
            ]}
          />
          {/* tampa lateral (embaixo do banco — onde o rastreador fica) */}
          <Part
            depth={0.02}
            bevel={0.008}
            z={side * 0.128}
            color={TRIM}
            pts={[
              [-0.06, 0.79],
              [-0.4, 0.8],
              [-0.38, 0.68],
              [-0.22, 0.6],
              [-0.08, 0.63],
            ]}
          />
          {/* pedaleiras (piloto e garupa) */}
          <Beam from={[-0.04, 0.3, side * 0.15]} to={[-0.04, 0.3, side * 0.27]} r={0.016} color={RUBBER} />
          <Beam from={[-0.38, 0.42, side * 0.14]} to={[-0.38, 0.42, side * 0.24]} r={0.013} color={RUBBER} />
        </group>
      ))}
      {/* corpo central embaixo do banco */}
      <Part
        depth={0.24}
        bevel={0.02}
        color={TRIM}
        pts={[
          [-0.06, 0.79],
          [-0.4, 0.8],
          [-0.38, 0.69],
          [-0.22, 0.62],
          [-0.08, 0.65],
        ]}
      />
      {/* pedal de freio (direito) e câmbio (esquerdo) */}
      <Beam from={[-0.02, 0.3, 0.2]} to={[0.16, 0.26, 0.2]} r={0.01} color={ALU} metal={0.8} />
      <Beam from={[-0.02, 0.36, -0.2]} to={[0.14, 0.31, -0.2]} r={0.01} color={ALU} metal={0.8} />

      {/* ---------- banco, rabeta, bagageiro ---------- */}
      <Part
        depth={0.27}
        bevel={0.035}
        color={SEAT}
        metal={0}
        rough={0.88}
        pts={[
          [0.0, 0.84],
          [-0.09, 0.875],
          [-0.42, 0.87],
          [-0.66, 0.885],
          [-0.7, 0.85],
          [-0.64, 0.81],
          [-0.08, 0.795],
        ]}
      />
      <Part
        depth={0.22}
        bevel={0.02}
        color={BODY}
        metal={0.35}
        rough={0.22}
        pts={[
          [-0.38, 0.81],
          [-0.82, 0.845],
          [-0.86, 0.815],
          [-0.8, 0.75],
          [-0.4, 0.69],
        ]}
      />
      {/* lanterna */}
      <RoundedBox
        ref={tailRef as React.RefObject<THREE.Mesh>}
        args={[0.04, 0.05, 0.15]}
        radius={0.012}
        position={[-0.865, 0.805, 0]}
        userData={{ noXray: true }}
      >
        <meshStandardMaterial color="#ff2d3d" emissive="#ff2d3d" emissiveIntensity={3} />
      </RoundedBox>
      {/* bagageiro / alça do garupa */}
      <Tube
        r={0.012}
        color={FRAME}
        metal={0.5}
        pts={[
          [-0.4, 0.9, 0.125],
          [-0.62, 0.925, 0.125],
          [-0.8, 0.93, 0.1],
          [-0.83, 0.93, 0],
          [-0.8, 0.93, -0.1],
          [-0.62, 0.925, -0.125],
          [-0.4, 0.9, -0.125],
        ]}
      />
      {[-0.6, -0.68, -0.76].map((x) => (
        <Beam key={x} from={[x, 0.93, -0.11]} to={[x, 0.93, 0.11]} r={0.008} color={FRAME} seg={8} />
      ))}
      {[0.125, -0.125].map((z) => (
        <Beam key={z} from={[-0.4, 0.9, z]} to={[-0.42, 0.8, z * 0.8]} r={0.01} color={FRAME} seg={8} />
      ))}
      {/* suporte da placa + placa + piscas traseiros */}
      <Part
        depth={0.12}
        bevel={0.006}
        color={TRIM}
        pts={[
          [-0.78, 0.76],
          [-0.83, 0.76],
          [-0.94, 0.57],
          [-0.9, 0.555],
        ]}
      />
      <mesh position={[-0.935, 0.5, 0]} rotation={[0, 0, -0.2]}>
        <boxGeometry args={[0.008, 0.11, 0.18]} />
        <meshStandardMaterial color="#e8e8e8" roughness={0.6} />
      </mesh>
      {[0.13, -0.13].map((z) => (
        <group key={z}>
          <Beam from={[-0.84, 0.69, z * 0.4]} to={[-0.86, 0.69, z]} r={0.008} color={TRIM} seg={8} />
          <mesh position={[-0.875, 0.69, z]} userData={{ noXray: true }}>
            <boxGeometry args={[0.05, 0.028, 0.03]} />
            <meshStandardMaterial color={AMBER} emissive={AMBER} emissiveIntensity={0.6} />
          </mesh>
        </group>
      ))}

      {/* ---------- farol, painel, guidão ---------- */}
      {/* carenagem do farol */}
      <Part
        depth={0.2}
        bevel={0.025}
        color={TRIM}
        metal={0.2}
        rough={0.4}
        pts={[
          [0.46, 0.8],
          [0.555, 0.82],
          [0.575, 0.95],
          [0.53, 1.0],
          [0.45, 1.0],
          [0.42, 0.87],
        ]}
      />
      {/* lente do farol */}
      <RoundedBox args={[0.03, 0.11, 0.15]} radius={0.012} position={[0.585, 0.88, 0]} rotation={[0, 0, 0.12]} userData={{ noXray: true }}>
        <meshStandardMaterial color="#ffffff" emissive="#fff6d5" emissiveIntensity={2.5} />
      </RoundedBox>
      {/* piscas dianteiros */}
      {[0.14, -0.14].map((z) => (
        <group key={z}>
          <Beam from={[0.5, 0.88, z * 0.6]} to={[0.52, 0.88, z]} r={0.008} color={TRIM} seg={8} />
          <mesh position={[0.535, 0.88, z]} userData={{ noXray: true }}>
            <boxGeometry args={[0.05, 0.028, 0.03]} />
            <meshStandardMaterial color={AMBER} emissive={AMBER} emissiveIntensity={0.6} />
          </mesh>
        </group>
      ))}
      {/* painel digital */}
      <RoundedBox args={[0.06, 0.07, 0.17]} radius={0.015} position={[0.44, 1.04, 0]} rotation={[0, 0, -0.75]}>
        <meshStandardMaterial color={TRIM} metalness={0.3} roughness={0.4} />
      </RoundedBox>
      {/* guidão */}
      <Tube
        r={0.012}
        color="#2a2b30"
        metal={0.7}
        rough={0.3}
        pts={[
          [0.31, 1.08, -0.36],
          [0.36, 1.065, -0.2],
          [0.395, 1.035, 0],
          [0.36, 1.065, 0.2],
          [0.31, 1.08, 0.36],
        ]}
      />
      {[1, -1].map((side) => (
        <group key={side}>
          {/* manopla */}
          <Beam from={[0.325, 1.075, side * 0.29]} to={[0.305, 1.08, side * 0.42]} r={0.02} color={RUBBER} rough={0.9} />
          {/* punho de comando */}
          <mesh position={[0.33, 1.075, side * 0.26]} castShadow>
            <boxGeometry args={[0.06, 0.05, 0.045]} />
            <meshStandardMaterial color={TRIM} />
          </mesh>
          {/* manete */}
          <Beam from={[0.35, 1.07, side * 0.25]} to={[0.37, 1.06, side * 0.42]} r={0.007} color={ALU} metal={0.8} seg={8} />
          {/* retrovisor */}
          <Beam from={[0.34, 1.09, side * 0.22]} to={[0.31, 1.2, side * 0.27]} r={0.007} color={TRIM} metal={0.6} seg={8} />
          <mesh position={[0.305, 1.225, side * 0.3]} rotation={[0, 0, Math.PI / 2]} scale={[0.7, 1, 1]} castShadow>
            <cylinderGeometry args={[0.055, 0.055, 0.018, 24]} />
            <meshStandardMaterial color={TRIM} metalness={0.3} roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------
 * Modelo .glb (opcional) — normalizado automaticamente.
 * ------------------------------------------------------------------ */
function GlbMoto() {
  const { scene } = useGLTF(MOTO_MODEL.url);
  const ref = useRef<THREE.Group>(null);
  const model = useMemo(() => {
    const s = scene.clone(true);
    s.rotation.set(...MOTO_MODEL.rotation);
    s.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(s);
    const size = box.getSize(new THREE.Vector3());
    const scale = MOTO_MODEL.targetLength / Math.max(size.x, size.z);
    s.scale.multiplyScalar(scale);
    s.updateMatrixWorld(true);
    const b2 = new THREE.Box3().setFromObject(s);
    const c = b2.getCenter(new THREE.Vector3());
    s.position.x -= c.x;
    s.position.z -= c.z;
    s.position.y -= b2.min.y;
    s.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.castShadow = true;
    });
    return s;
  }, [scene]);
  useXray(ref, [model]);
  return (
    <group ref={ref}>
      <primitive object={model} />
    </group>
  );
}

class ModelBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** Usa /public/models/moto.glb se MOTO_MODEL.useGlb = true (se falhar ao carregar, volta para a moto procedural). */
export default function MotoModel({ tailRef }: { tailRef?: React.RefObject<THREE.Object3D | null> }) {
  const fallback = <LowPolyMoto tailRef={tailRef} />;
  if (!MOTO_MODEL.useGlb) return fallback;
  return (
    <ModelBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <GlbMoto />
        {/* ponto de referência da lanterna para o rastro de luz */}
        <object3D ref={tailRef as React.RefObject<THREE.Object3D>} position={[-MOTO_MODEL.targetLength / 2, 0.9, 0]} />
      </Suspense>
    </ModelBoundary>
  );
}
