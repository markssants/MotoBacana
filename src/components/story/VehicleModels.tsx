"use client";
import { useMemo, useRef } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { VEHICLE_COLORS } from "@/config/site";
import { Beam, Disc, Fender, Part, useXray, type P2, type V3 } from "./parts";

/* ------------------------------------------------------------------
 * Carro, utilitário (furgão) e caminhão procedurais — genéricos, sem marca.
 * Mesmas convenções da moto: frente em +X, chão em y = 0, lado da câmera = +Z.
 * Medidas aproximadas em metros.
 * ------------------------------------------------------------------ */
const TRIM = "#16171a";
const ALU = "#b9bdc4";
const RUBBER = "#0c0c0e";
const GLASS = "#0a0d13";
const FRAME = "#121215";
const LIGHT = "#fff6d5";
const RED = "#ff2d3d";
const AMBER = "#ff9a1f";

type TailRef = React.RefObject<THREE.Object3D | null> | undefined;

/** Contorno do arco de roda (de trás para a frente, por cima). */
function arch(cx: number, cy: number, r: number, n = 12): P2[] {
  const out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = Math.PI - (i / n) * Math.PI;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
}

/** Pneu com perfil real (lathe) + aro de liga ou de aço. `z` define o lado (a face externa aponta para fora). */
function Wheel({ at, z, r, w, rim, style = "alloy" }: { at: P2; z: number; r: number; w: number; rim: number; style?: "alloy" | "steel" | "plain" }) {
  const side = Math.sign(z) || 1;
  const hw = w / 2;
  const tire = useMemo(() => {
    const m = rim + (r - rim) * 0.5;
    const pts: P2[] = [
      [rim, -hw * 0.9],
      [m, -hw],
      [r - 0.035, -hw * 0.97],
      [r - 0.008, -hw * 0.75],
      [r, -hw * 0.4],
      [r, hw * 0.4],
      [r - 0.008, hw * 0.75],
      [r - 0.035, hw * 0.97],
      [m, hw],
      [rim, hw * 0.9],
    ];
    return new THREE.LatheGeometry(
      pts.map(([a, b]) => new THREE.Vector2(a, b)),
      56,
    );
  }, [r, rim, hw]);
  const face = side * hw * 0.82;
  return (
    <group position={[at[0], at[1], z]}>
      <mesh geometry={tire} rotation={[Math.PI / 2, 0, 0]} castShadow userData={{ noEdges: true }}>
        <meshStandardMaterial color={RUBBER} roughness={0.92} />
      </mesh>
      {/* fundo do aro */}
      <Disc at={[0, 0, 0]} r={rim} w={w * 0.8} color={TRIM} metal={0.4} rough={0.5} />
      {style !== "plain" && (
        <>
          <mesh position={[0, 0, face]} userData={{ noEdges: true }}>
            <torusGeometry args={[rim - 0.01, 0.014, 10, 56]} />
            <meshStandardMaterial color={ALU} metalness={0.9} roughness={0.25} />
          </mesh>
          {style === "alloy" ? (
            [0, 1, 2, 3, 4].map((i) => {
              const a = (i / 5) * Math.PI * 2 + 0.4;
              return (
                <mesh key={i} position={[Math.cos(a) * rim * 0.5, Math.sin(a) * rim * 0.5, face]} rotation={[0, 0, a]} userData={{ noEdges: true }}>
                  <boxGeometry args={[rim * 0.92, rim * 0.22, 0.03]} />
                  <meshStandardMaterial color={ALU} metalness={0.9} roughness={0.25} />
                </mesh>
              );
            })
          ) : (
            <Disc at={[0, 0, face - side * 0.02]} r={rim * 0.9} w={0.02} color="#c9ccd1" metal={0.7} rough={0.35} />
          )}
          <Disc at={[0, 0, face + side * 0.01]} r={rim * 0.25} w={0.04} color={style === "steel" ? "#8d9198" : ALU} metal={0.9} rough={0.25} />
        </>
      )}
    </group>
  );
}

/** Luz (farol/lanterna/pisca) — não entra no raio-X. */
function Lamp({ at, size, color, intensity = 2.5, rot = 0, lampRef }: { at: V3; size: V3; color: string; intensity?: number; rot?: number; lampRef?: TailRef }) {
  return (
    <RoundedBox
      ref={lampRef as React.RefObject<THREE.Mesh>}
      args={size}
      radius={Math.min(...size) * 0.35}
      position={at}
      rotation={[0, rot, 0]}
      userData={{ noXray: true }}
    >
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity} />
    </RoundedBox>
  );
}

/** Painel de instrumentos + bancos + volante (aparecem pelos vidros e no raio-X). */
function Interior({ dash, depth, seatX, seatY, seatH, seatZ = 0.38, wheel, wheelTilt = 0.9 }: { dash: P2[]; depth: number; seatX: number; seatY: number; seatH: number; seatZ?: number; wheel: V3; wheelTilt?: number }) {
  return (
    <>
      <Part pts={dash} depth={depth} bevel={0.03} color={TRIM} metal={0.1} rough={0.7} />
      {[seatZ, -seatZ].map((z) => (
        <group key={z}>
          <RoundedBox args={[0.42, 0.1, 0.46]} radius={0.04} position={[seatX + 0.2, seatY, z]} castShadow>
            <meshStandardMaterial color="#1b1c20" roughness={0.9} />
          </RoundedBox>
          <RoundedBox args={[0.1, seatH, 0.46]} radius={0.04} position={[seatX - 0.02, seatY + seatH / 2, z]} rotation={[0, 0, 0.2]} castShadow>
            <meshStandardMaterial color="#1b1c20" roughness={0.9} />
          </RoundedBox>
        </group>
      ))}
      <group position={wheel} rotation={[0, 0, wheelTilt]}>
        <mesh rotation={[0, Math.PI / 2, 0]} userData={{ noEdges: true }}>
          <torusGeometry args={[0.18, 0.018, 10, 32]} />
          <meshStandardMaterial color={TRIM} />
        </mesh>
      </group>
    </>
  );
}

/* =================================================================
 * CARRO — hatch compacto (4,0 m × 1,72 m × 1,47 m, entre-eixos 2,55 m)
 * ================================================================= */
export function CarModel({ tailRef }: { tailRef?: TailRef }) {
  const ref = useRef<THREE.Group>(null);
  useXray(ref);
  const BODY = VEHICLE_COLORS.carro;
  const PAINT = { color: BODY, metal: 0.7, rough: 0.2 };
  const R = 0.31;
  const FX = 1.28;
  const RX = -1.27;
  const body: P2[] = [
    [1.97, 0.3],
    [2.03, 0.48],
    [2.02, 0.64],
    [1.94, 0.76],
    [1.6, 0.84],
    [1.25, 0.92],
    [1.0, 0.97],
    [-0.4, 0.99],
    [-1.6, 0.99],
    [-1.92, 0.97],
    [-1.98, 0.86],
    [-2.0, 0.52],
    [-1.95, 0.32],
    [-1.68, 0.28],
    ...arch(RX, R, 0.39),
    [-0.84, 0.24],
    [0.86, 0.24],
    ...arch(FX, R, 0.39),
    [1.7, 0.29],
  ];
  return (
    <group ref={ref}>
      <Part pts={body} depth={1.7} bevel={0.08} {...PAINT} />
      {/* vidros (cabine) */}
      <Part
        pts={[
          [1.0, 0.96],
          [0.15, 1.38],
          [-1.15, 1.4],
          [-1.9, 0.98],
          [-1.9, 0.95],
          [1.0, 0.95],
        ]}
        depth={1.4}
        bevel={0.06}
        color={GLASS}
        metal={0.95}
        rough={0.04}
        opacity={0.86}
      />
      {/* teto */}
      <Part
        pts={[
          [0.18, 1.35],
          [-0.2, 1.46],
          [-1.1, 1.47],
          [-1.3, 1.35],
        ]}
        depth={1.44}
        bevel={0.06}
        {...PAINT}
      />
      {/* antena */}
      <Part
        pts={[
          [-0.9, 1.52],
          [-1.12, 1.52],
          [-0.97, 1.6],
        ]}
        depth={0.06}
        bevel={0.015}
        color={TRIM}
      />
      {/* aerofólio da tampa traseira */}
      <Part
        pts={[
          [-1.12, 1.43],
          [-1.36, 1.36],
          [-1.4, 1.39],
          [-1.15, 1.47],
        ]}
        depth={1.36}
        bevel={0.02}
        color={TRIM}
      />
      {[1, -1].map((s) => (
        <group key={s}>
          {/* colunas A, B e C */}
          <Beam from={[1.0, 0.98, s * 0.66]} to={[0.16, 1.38, s * 0.66]} r={0.045} {...PAINT} />
          <Part
            pts={[
              [-0.32, 0.98],
              [-0.21, 0.98],
              [-0.25, 1.39],
              [-0.36, 1.39],
            ]}
            depth={0.014}
            bevel={0.004}
            z={s * 0.706}
            color={TRIM}
          />
          <Part
            pts={[
              [-1.02, 0.98],
              [-1.84, 0.98],
              [-1.28, 1.38],
              [-1.02, 1.4],
            ]}
            depth={0.014}
            bevel={0.004}
            z={s * 0.706}
            {...PAINT}
          />
          {/* vincos das portas */}
          {[
            [0.98, 1.0],
            [-0.28, -0.26],
          ].map(([a, b]) => (
            <Part
              key={a}
              pts={[
                [a, 0.3],
                [a + 0.012, 0.3],
                [b + 0.012, 0.97],
                [b, 0.97],
              ]}
              depth={0.006}
              bevel={0.002}
              z={s * 0.853}
              color="#2a2c31"
            />
          ))}
          {/* friso de vinco lateral */}
          <Part
            pts={[
              [1.7, 0.8],
              [-1.9, 0.83],
              [-1.9, 0.84],
              [1.7, 0.81],
            ]}
            depth={0.006}
            bevel={0.002}
            z={s * 0.853}
            color="#8a8f97"
          />
          {/* maçanetas */}
          {[0.2, -0.75].map((x) => (
            <mesh key={x} position={[x, 0.88, s * 0.855]}>
              <boxGeometry args={[0.14, 0.028, 0.02]} />
              <meshStandardMaterial color={TRIM} />
            </mesh>
          ))}
          {/* retrovisor */}
          <RoundedBox args={[0.13, 0.1, 0.17]} radius={0.03} position={[0.88, 1.04, s * 0.93]} castShadow>
            <meshStandardMaterial color={TRIM} metalness={0.4} roughness={0.35} />
          </RoundedBox>
          {/* faróis, piscas, lanternas */}
          <Lamp at={[2.0, 0.72, s * 0.58]} size={[0.1, 0.1, 0.36]} color={LIGHT} rot={s * 0.3} />
          <Lamp at={[2.04, 0.62, s * 0.76]} size={[0.06, 0.03, 0.08]} color={AMBER} intensity={0.6} />
          <Lamp at={[-2.03, 0.86, s * 0.6]} size={[0.06, 0.12, 0.36]} color={RED} intensity={2} rot={-s * 0.25} />
          {/* rodas */}
          <Wheel at={[FX, R]} z={s * 0.74} r={R} w={0.19} rim={0.19} />
          <Wheel at={[RX, R]} z={s * 0.74} r={R} w={0.19} rim={0.19} />
        </group>
      ))}
      {/* grade, para-choques, placas */}
      <RoundedBox args={[0.05, 0.14, 0.86]} radius={0.02} position={[2.07, 0.56, 0]}>
        <meshStandardMaterial color={TRIM} metalness={0.5} roughness={0.35} />
      </RoundedBox>
      <RoundedBox args={[0.05, 0.1, 1.2]} radius={0.02} position={[2.06, 0.38, 0]}>
        <meshStandardMaterial color={TRIM} />
      </RoundedBox>
      <RoundedBox args={[0.05, 0.08, 1.5]} radius={0.02} position={[-2.04, 0.36, 0]}>
        <meshStandardMaterial color={TRIM} />
      </RoundedBox>
      <mesh position={[2.09, 0.46, 0]}>
        <boxGeometry args={[0.01, 0.13, 0.4]} />
        <meshStandardMaterial color="#e8e8e8" />
      </mesh>
      <mesh position={[-2.07, 0.62, 0]}>
        <boxGeometry args={[0.01, 0.13, 0.4]} />
        <meshStandardMaterial color="#e8e8e8" />
      </mesh>
      <object3D ref={tailRef as React.RefObject<THREE.Object3D>} position={[-2.06, 0.86, 0]} />

      <Interior
        dash={[
          [1.02, 0.95],
          [0.6, 0.99],
          [0.54, 0.72],
          [0.9, 0.64],
        ]}
        depth={1.5}
        seatX={-0.22}
        seatY={0.42}
        seatH={0.6}
        wheel={[0.5, 0.9, 0.38]}
      />
    </group>
  );
}

/* =================================================================
 * UTILITÁRIO — furgão compacto (4,4 m × 1,64 m × 1,9 m)
 * ================================================================= */
export function VanModel({ tailRef }: { tailRef?: TailRef }) {
  const ref = useRef<THREE.Group>(null);
  useXray(ref);
  const BODY = VEHICLE_COLORS.utilitario;
  const R = 0.3;
  const FX = 1.4;
  const RX = -1.32;
  const body: P2[] = [
    [2.15, 0.3],
    [2.2, 0.5],
    [2.19, 0.66],
    [2.1, 0.78],
    [1.8, 0.88],
    [1.42, 0.97],
    [0.52, 0.99],
    [0.52, 1.53],
    [0.36, 1.86],
    [-2.12, 1.87],
    [-2.2, 1.78],
    [-2.22, 0.4],
    [-2.15, 0.3],
    [-1.72, 0.28],
    ...arch(RX, R, 0.38),
    [-0.9, 0.25],
    [1.0, 0.25],
    ...arch(FX, R, 0.38),
    [1.82, 0.29],
  ];
  return (
    <group ref={ref}>
      <Part pts={body} depth={1.62} bevel={0.06} color={BODY} metal={0.35} rough={0.3} />
      <Part
        pts={[
          [1.42, 0.96],
          [0.98, 1.46],
          [0.52, 1.5],
          [0.52, 0.96],
        ]}
        depth={1.52}
        bevel={0.05}
        color={GLASS}
        metal={0.9}
        rough={0.06}
        opacity={0.55}
      />
      <Part
        pts={[
          [1.0, 1.45],
          [0.52, 1.5],
          [0.52, 1.57],
          [0.97, 1.52],
        ]}
        depth={1.48}
        bevel={0.04}
        color={BODY}
        metal={0.35}
        rough={0.3}
      />
      {[1, -1].map((s) => (
        <group key={s}>
          <Beam from={[1.42, 0.98, s * 0.72]} to={[0.98, 1.47, s * 0.71]} r={0.04} color={BODY} metal={0.35} rough={0.3} />
          {/* friso lateral e vincos */}
          <Part
            pts={[
              [1.95, 0.74],
              [-2.18, 0.74],
              [-2.18, 0.81],
              [1.95, 0.81],
            ]}
            depth={0.02}
            bevel={0.006}
            z={s * 0.812}
            color={TRIM}
          />
          {[0.5, -0.92].map((x) => (
            <Part
              key={x}
              pts={[
                [x, 0.3],
                [x + 0.012, 0.3],
                [x + 0.012, x > 0 ? 0.98 : 1.84],
                [x, x > 0 ? 0.98 : 1.84],
              ]}
              depth={0.006}
              bevel={0.002}
              z={s * 0.813}
              color="#9a9ea6"
            />
          ))}
          <mesh position={[0.72, 0.86, s * 0.815]}>
            <boxGeometry args={[0.14, 0.028, 0.02]} />
            <meshStandardMaterial color={TRIM} />
          </mesh>
          <RoundedBox args={[0.13, 0.16, 0.18]} radius={0.03} position={[1.32, 1.06, s * 0.9]} castShadow>
            <meshStandardMaterial color={TRIM} metalness={0.4} roughness={0.35} />
          </RoundedBox>
          <Lamp at={[2.12, 0.76, s * 0.55]} size={[0.12, 0.12, 0.34]} color={LIGHT} rot={s * 0.25} />
          <Lamp at={[-2.21, 1.25, s * 0.72]} size={[0.06, 0.42, 0.12]} color={RED} intensity={2} />
          <Wheel at={[FX, R]} z={s * 0.69} r={R} w={0.18} rim={0.18} style="steel" />
          <Wheel at={[RX, R]} z={s * 0.69} r={R} w={0.18} rim={0.18} style="steel" />
        </group>
      ))}
      <RoundedBox args={[0.05, 0.16, 0.9]} radius={0.02} position={[2.21, 0.58, 0]}>
        <meshStandardMaterial color={TRIM} metalness={0.5} roughness={0.35} />
      </RoundedBox>
      <RoundedBox args={[0.06, 0.14, 1.55]} radius={0.03} position={[2.19, 0.36, 0]}>
        <meshStandardMaterial color={TRIM} />
      </RoundedBox>
      <RoundedBox args={[0.06, 0.14, 1.55]} radius={0.03} position={[-2.22, 0.36, 0]}>
        <meshStandardMaterial color={TRIM} />
      </RoundedBox>
      {/* portas traseiras */}
      <mesh position={[-2.23, 1.1, 0]}>
        <boxGeometry args={[0.01, 1.4, 0.012]} />
        <meshStandardMaterial color="#9a9ea6" />
      </mesh>
      <mesh position={[-2.24, 0.62, 0.35]}>
        <boxGeometry args={[0.01, 0.12, 0.4]} />
        <meshStandardMaterial color="#e8e8e8" />
      </mesh>
      <object3D ref={tailRef as React.RefObject<THREE.Object3D>} position={[-2.26, 1.2, 0]} />

      <Interior
        dash={[
          [1.45, 0.95],
          [0.98, 0.99],
          [0.94, 0.74],
          [1.3, 0.66],
        ]}
        depth={1.42}
        seatX={0.5}
        seatY={0.62}
        seatH={0.62}
        wheel={[0.92, 1.05, 0.38]}
      />
      {/* divisória da cabine */}
      <mesh position={[0.4, 1.2, 0]}>
        <boxGeometry args={[0.03, 1.3, 1.5]} />
        <meshStandardMaterial color={TRIM} roughness={0.8} />
      </mesh>
    </group>
  );
}

/* =================================================================
 * PESADOS — caminhão toco com baú, cabine avançada
 * (7,6 m × 2,45 m × 3,4 m, rodas aro 22,5)
 * ================================================================= */
export function TruckModel({ tailRef }: { tailRef?: TailRef }) {
  const ref = useRef<THREE.Group>(null);
  useXray(ref);
  const CAB = VEHICLE_COLORS.pesadosCabine;
  const BOX = VEHICLE_COLORS.pesadosBau;
  const R = 0.5;
  const FX = 2.55;
  const RX = -1.65;
  const ribs = useMemo(() => {
    const out: number[] = [];
    for (let x = -3.55; x <= 1.8; x += 0.45) out.push(x);
    return out;
  }, []);
  return (
    <group ref={ref}>
      {/* cabine */}
      <Part
        pts={[
          [3.7, 1.15],
          [3.72, 1.8],
          [3.62, 2.72],
          [3.46, 2.92],
          [2.18, 2.96],
          [2.05, 2.85],
          [2.05, 1.15],
        ]}
        depth={2.3}
        bevel={0.1}
        color={CAB}
        metal={0.35}
        rough={0.3}
      />
      {/* defletor de ar */}
      <Part
        pts={[
          [3.35, 2.96],
          [2.2, 2.98],
          [2.2, 3.36],
          [2.65, 3.36],
        ]}
        depth={2.2}
        bevel={0.06}
        color={CAB}
        metal={0.35}
        rough={0.3}
      />
      {/* para-brisa */}
      <mesh position={[3.755, 2.25, 0]} rotation={[0, 0, 0.112]}>
        <boxGeometry args={[0.04, 0.74, 2.02]} />
        <meshStandardMaterial color={GLASS} metalness={0.9} roughness={0.06} transparent opacity={0.6} />
      </mesh>
      {/* grade, para-choque */}
      <RoundedBox args={[0.05, 0.55, 1.5]} radius={0.02} position={[3.8, 1.45, 0]}>
        <meshStandardMaterial color={TRIM} metalness={0.5} roughness={0.35} />
      </RoundedBox>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[3.83, 1.27 + i * 0.12, 0]} userData={{ noEdges: true }}>
          <boxGeometry args={[0.02, 0.03, 1.4]} />
          <meshStandardMaterial color="#3a3c42" metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
      <RoundedBox args={[0.25, 0.42, 2.4]} radius={0.05} position={[3.75, 0.9, 0]} castShadow>
        <meshStandardMaterial color={TRIM} metalness={0.3} roughness={0.5} />
      </RoundedBox>
      <mesh position={[3.88, 0.78, 0]}>
        <boxGeometry args={[0.01, 0.13, 0.4]} />
        <meshStandardMaterial color="#e8e8e8" />
      </mesh>
      {[1, -1].map((s) => (
        <group key={s}>
          <Lamp at={[3.86, 0.98, s * 0.85]} size={[0.06, 0.16, 0.42]} color={LIGHT} />
          <Lamp at={[3.86, 0.98, s * 1.12]} size={[0.06, 0.12, 0.08]} color={AMBER} intensity={0.6} />
          {/* janela lateral */}
          <mesh position={[3.0, 2.28, s * 1.158]}>
            <boxGeometry args={[0.95, 0.62, 0.02]} />
            <meshStandardMaterial color={GLASS} metalness={0.9} roughness={0.06} transparent opacity={0.55} />
          </mesh>
          {/* vinco da porta */}
          <mesh position={[2.42, 1.75, s * 1.155]}>
            <boxGeometry args={[0.012, 1.2, 0.02]} />
            <meshStandardMaterial color="#9a9ea6" />
          </mesh>
          <mesh position={[2.55, 1.85, s * 1.16]}>
            <boxGeometry args={[0.16, 0.035, 0.03]} />
            <meshStandardMaterial color={TRIM} />
          </mesh>
          {/* degraus */}
          {[0.5, 0.82].map((y) => (
            <mesh key={y} position={[3.0, y, s * 1.08]} castShadow>
              <boxGeometry args={[0.55, 0.05, 0.25]} />
              <meshStandardMaterial color={TRIM} metalness={0.5} roughness={0.4} />
            </mesh>
          ))}
          {/* retrovisores */}
          <Beam from={[3.55, 2.5, s * 1.15]} to={[3.88, 2.55, s * 1.38]} r={0.02} color={TRIM} seg={8} />
          <RoundedBox args={[0.06, 0.45, 0.17]} radius={0.02} position={[3.9, 2.32, s * 1.4]} castShadow>
            <meshStandardMaterial color={TRIM} metalness={0.4} roughness={0.35} />
          </RoundedBox>
          {/* para-lamas */}
          <Fender at={[FX, R]} r={R + 0.08} w={0.36} z={s * 1.0} from={Math.PI * 0.5} to={Math.PI * 1.15} color={TRIM} />
          <Fender at={[RX, R]} r={R + 0.08} w={0.62} z={s * 0.87} from={Math.PI * 0.72} to={Math.PI * 1.28} color={TRIM} />
          {/* lameiro */}
          <mesh position={[RX - 0.75, 0.55, s * 0.87]}>
            <boxGeometry args={[0.02, 0.55, 0.6]} />
            <meshStandardMaterial color={RUBBER} roughness={0.9} />
          </mesh>
          {/* lanternas traseiras */}
          <Lamp at={[-3.72, 0.85, s * 0.95]} size={[0.08, 0.14, 0.34]} color={RED} intensity={2} />
          {/* rodas: dianteira simples, traseira dupla */}
          <Wheel at={[FX, R]} z={s * 1.0} r={R} w={0.28} rim={0.29} style="steel" />
          <Wheel at={[RX, R]} z={s * 0.72} r={R} w={0.28} rim={0.29} style="plain" />
          <Wheel at={[RX, R]} z={s * 1.02} r={R} w={0.28} rim={0.29} style="steel" />
          {/* longarinas */}
          <mesh position={[-0.05, 0.88, s * 0.45]} castShadow>
            <boxGeometry args={[7.3, 0.24, 0.1]} />
            <meshStandardMaterial color={FRAME} metalness={0.5} roughness={0.5} />
          </mesh>
        </group>
      ))}
      {/* tanque de combustível e caixa de bateria */}
      <mesh position={[1.15, 0.72, 0.85]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.28, 0.28, 1.1, 28]} />
        <meshStandardMaterial color={ALU} metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh position={[1.15, 0.75, -0.85]} castShadow>
        <boxGeometry args={[0.8, 0.42, 0.4]} />
        <meshStandardMaterial color={TRIM} />
      </mesh>
      {/* baú */}
      <mesh position={[-0.9, 1.06, 0]}>
        <boxGeometry args={[5.65, 0.12, 2.3]} />
        <meshStandardMaterial color={TRIM} />
      </mesh>
      <RoundedBox args={[5.65, 2.3, 2.45]} radius={0.05} position={[-0.9, 2.27, 0]} castShadow>
        <meshStandardMaterial color={BOX} metalness={0.45} roughness={0.35} />
      </RoundedBox>
      {ribs.map((x) => (
        <mesh key={x} position={[x, 2.27, 0]} userData={{ noEdges: true }}>
          <boxGeometry args={[0.035, 2.24, 2.47]} />
          <meshStandardMaterial color="#b5bac1" metalness={0.5} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[-3.735, 2.27, 0]}>
        <boxGeometry args={[0.01, 2.2, 0.015]} />
        <meshStandardMaterial color="#8d9198" />
      </mesh>
      {/* para-choque traseiro */}
      <mesh position={[-3.6, 0.55, 0]}>
        <boxGeometry args={[0.1, 0.12, 2.2]} />
        <meshStandardMaterial color={TRIM} />
      </mesh>
      <mesh position={[-3.74, 0.85, 0]}>
        <boxGeometry args={[0.01, 0.13, 0.4]} />
        <meshStandardMaterial color="#e8e8e8" />
      </mesh>
      <object3D ref={tailRef as React.RefObject<THREE.Object3D>} position={[-3.78, 0.9, 0]} />

      <Interior
        dash={[
          [3.66, 1.88],
          [3.2, 1.92],
          [3.15, 1.52],
          [3.6, 1.45],
        ]}
        depth={2.1}
        seatX={2.62}
        seatY={1.62}
        seatH={0.7}
        seatZ={0.55}
        wheel={[3.2, 2.05, 0.55]}
        wheelTilt={0.5}
      />
    </group>
  );
}
