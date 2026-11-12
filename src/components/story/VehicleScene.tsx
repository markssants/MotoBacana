"use client";
import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Grid, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import MotoModel from "./MotoModel";
import { CarModel, TruckModel, VanModel } from "./VehicleModels";
import TrackerReveal from "./TrackerReveal";
import TheftScene, { vehicleXAt, TailTrail } from "./TheftScene";
import { clamp, lerp, nightAt, range, smooth, T } from "./timeline";
import { StoryContext, useStory, useVehicle, type StoryState } from "./storyState";
import type { VehicleId, VehicleStoryConfig } from "./vehicles";

/* ---------------- Câmera: keyframes guiados pelo scroll ---------------- */
type V3 = [number, number, number];
type Key = { p: number; pos: V3; look: V3; close?: boolean };
/** Keyframes da moto (escala 1). Os outros veículos usam os mesmos, escalados. */
const CAM: Key[] = [
  { p: 0.0, pos: [3.6, 1.7, 4.4], look: [0, 0.62, 0] },
  { p: 0.17, pos: [3.6, 1.7, 4.4], look: [0, 0.62, 0] },
  { p: 0.27, pos: [0.9, 1.35, 3.0], look: [-0.2, 0.68, 0], close: true }, // close no rastreador
  { p: 0.37, pos: [1.15, 1.4, 3.1], look: [-0.2, 0.68, 0], close: true },
  { p: 0.44, pos: [0.2, 1.45, 6.2], look: [0.5, 0.7, 0] }, // plano aberto lateral (roubo)
  { p: 0.58, pos: [1.6, 1.5, 6.0], look: [2.2, 0.7, 0] },
  { p: 0.82, pos: [3.2, 1.6, 5.0], look: [0, 0.62, 0] },
  { p: 0.92, pos: [3.6, 1.7, 4.4], look: [0, 0.62, 0] },
  { p: 1.0, pos: [3.6, 1.7, 4.4], look: [0, 0.62, 0] },
];

function buildCams(v: VehicleStoryConfig): Key[] {
  const { k, lookY, tracker } = v.scene;
  return CAM.map((c) => {
    const off: V3 = [c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]];
    if (c.close) {
      const look: V3 = [tracker.pos[0], tracker.pos[1], tracker.pos[2] * 0.5];
      const m = tracker.closeK;
      return { p: c.p, look, pos: [look[0] + off[0] * m, look[1] + off[1] * m, look[2] + off[2] * m] };
    }
    const look: V3 = [c.look[0] * k, lookY + (c.look[1] - 0.62) * k, 0];
    return { p: c.p, look, pos: [look[0] + off[0] * k, look[1] + off[1] * k, look[2] + off[2] * k] };
  });
}

const tmpPos = new THREE.Vector3();
const tmpLook = new THREE.Vector3();

function sampleCam(CAM: Key[], p: number) {
  let i = 0;
  while (i < CAM.length - 2 && p > CAM[i + 1].p) i++;
  const a = CAM[i];
  const b = CAM[i + 1];
  const t = smooth(clamp((p - a.p) / (b.p - a.p)));
  tmpPos.set(lerp(a.pos[0], b.pos[0], t), lerp(a.pos[1], b.pos[1], t), lerp(a.pos[2], b.pos[2], t));
  tmpLook.set(lerp(a.look[0], b.look[0], t), lerp(a.look[1], b.look[1], t), lerp(a.look[2], b.look[2], t));
}

function Rig() {
  const story = useStory();
  const vehicle = useVehicle();
  const cams = useMemo(() => buildCams(vehicle), [vehicle]);
  const k = vehicle.scene.k;
  const { camera, size } = useThree();
  const look = useRef(new THREE.Vector3(0, vehicle.scene.lookY, 0));

  // roda antes de todo mundo: suaviza o progresso do scroll
  useFrame((state, delta) => {
    const ease = 1 - Math.exp(-delta * 6);
    story.p += (story.target - story.p) * ease;
    if (Math.abs(story.target - story.p) < 0.00005) story.p = story.target;

    const p = story.p;
    sampleCam(cams, p);
    // retrato (celular): afasta a câmera para a moto caber
    const aspect = size.width / size.height;
    const portrait = clamp((1 - aspect) / 0.5);
    const zoomOut = aspect < 1 ? lerp(1.0, 1.45, portrait) : aspect < 1.3 ? 1.15 : 1;
    tmpPos.sub(tmpLook).multiplyScalar(zoomOut).add(tmpLook);

    // tremida no momento do alarme
    const shake = p > T.alertAt - 0.005 && p < T.alertAt + 0.04 ? 0.025 * k : 0;
    if (shake) {
      tmpPos.x += (Math.random() - 0.5) * shake;
      tmpPos.y += (Math.random() - 0.5) * shake;
    }
    camera.position.lerp(tmpPos, 1 - Math.exp(-delta * 8));
    look.current.lerp(tmpLook, 1 - Math.exp(-delta * 8));
    camera.lookAt(look.current);

    // desloca o enquadramento: no desktop a moto fica à direita (texto à esquerda);
    // no celular, a moto sobe (texto embaixo).
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = aspect < 1 ? lerp(35, 52, portrait) : 35;
    const desktop = aspect >= 1;
    const mapPhase = p > T.mapIn[0] && p < T.returnIn[0];
    const ox = desktop && !mapPhase ? -size.width * 0.17 : 0;
    const oy = desktop ? 0 : size.height * 0.2;
    cam.setViewOffset(size.width, size.height, ox, oy, size.width, size.height);
  }, -1);
  return null;
}

/* ---------------- Veículo + rastreador + rastro ---------------- */
const MODELS: Record<VehicleId, React.ComponentType<{ tailRef?: React.RefObject<THREE.Object3D | null> }>> = {
  moto: MotoModel,
  carro: CarModel,
  utilitario: VanModel,
  pesados: TruckModel,
};

function VehicleRig({ stage }: { stage: number }) {
  const story = useStory();
  const vehicle = useVehicle();
  const { k, launchPitch, trailWidth } = vehicle.scene;
  const Model = MODELS[vehicle.id];
  const root = useRef<THREE.Group>(null);
  const tail = useRef<THREE.Object3D>(null);
  const spin = useRef(0.6);

  useFrame((_, delta) => {
    const g = root.current;
    if (!g) return;
    const p = story.p;
    const x = vehicleXAt(p, k);
    g.position.x = x;
    g.visible = x < 13.5 * k && !(p > T.rideOff[1] && p < T.returnIn[0]);

    // giro automático só nas etapas 1 e 5
    const spinW = 1 - range(p, 0.15, 0.22) + range(p, 0.9, 0.97);
    const target = p < 0.4 ? -0.32 : 0; // ¾ no raio-X, lateral no roubo
    if (spinW >= 0.999) spin.current += delta * 0.35;
    let diff = (spin.current - target) % (Math.PI * 2);
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    const w = clamp(spinW);
    const ry = target + diff * w;
    g.rotation.y = ry;
    if (w >= 0.999) spin.current = ry; // normaliza
    // inclinação na arrancada
    const ride = range(p, T.rideOff[0], T.rideOff[0] + 0.02) * (1 - range(p, T.rideOff[1] - 0.01, T.rideOff[1]));
    g.rotation.z = ride * launchPitch;
  });

  return (
    <group ref={root}>
      <Model tailRef={tail} />
      <TrackerReveal />
      <TailTrail target={tail} active={stage === 2} width={trailWidth} />
    </group>
  );
}

/* ---------------- Iluminação: estúdio ↔ noite ---------------- */
const STUDIO_BG = new THREE.Color("#0a0a0a");
const NIGHT_BG = new THREE.Color("#04060d");
const AMB_DAY = new THREE.Color("#ffffff");
const AMB_NIGHT = new THREE.Color("#3a5cff");

function Lights({ shadows }: { shadows: boolean }) {
  const story = useStory();
  const { k } = useVehicle().scene;
  const amb = useRef<THREE.AmbientLight>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const rim = useRef<THREE.SpotLight>(null);
  const moon = useRef<THREE.DirectionalLight>(null);
  const success = useRef<THREE.PointLight>(null);
  const { scene } = useThree();

  useFrame(() => {
    const p = story.p;
    const n = nightAt(p);
    if (!(scene.background instanceof THREE.Color)) scene.background = new THREE.Color();
    (scene.background as THREE.Color).copy(STUDIO_BG).lerp(NIGHT_BG, n);
    if (scene.fog) (scene.fog as THREE.Fog).color.copy(scene.background as THREE.Color);
    scene.environmentIntensity = lerp(1, 0.12, n);
    if (amb.current) {
      amb.current.intensity = lerp(0.35, 0.18, n);
      amb.current.color.copy(AMB_DAY).lerp(AMB_NIGHT, n);
    }
    if (key.current) key.current.intensity = lerp(2.4, 0.15, n);
    if (rim.current) rim.current.intensity = lerp(40, 0, n);
    if (moon.current) moon.current.intensity = n * 2.2;
    if (success.current) success.current.intensity = range(p, 0.86, 0.92) * 6 * k;
  });

  return (
    <>
      <ambientLight ref={amb} intensity={0.35} />
      <directionalLight
        ref={key}
        position={[4 * k, 6 * k, 4 * k]}
        intensity={2.4}
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-5 * k}
        shadow-camera-right={5 * k}
        shadow-camera-top={5 * k}
        shadow-camera-bottom={-5 * k}
        shadow-camera-far={30 * k}
      />
      <spotLight ref={rim} position={[-4 * k, 3 * k, -3 * k]} angle={0.6} penumbra={0.8} color="#ffb800" intensity={40} />
      <directionalLight ref={moon} position={[-3, 5, 2]} color="#6f8cff" intensity={0} />
      <pointLight ref={success} position={[0, 2.2 * k, 1.5 * k]} color="#3dff8f" intensity={0} distance={6 * k} />
    </>
  );
}

/* ---------------- Chão com grid de radar ---------------- */
function Floor({ quality }: { quality: "high" | "low" }) {
  const { k, height } = useVehicle().scene;
  return (
    <>
      <Grid
        position={[0, 0.001, 0]}
        args={[40, 40]}
        cellSize={0.5}
        cellThickness={0.6}
        cellColor="#26262c"
        sectionSize={2.5}
        sectionThickness={1}
        sectionColor="#3a3a20"
        fadeDistance={18 * k}
        fadeStrength={1.5}
        infiniteGrid
      />
      {quality === "high" && (
        <ContactShadows position={[0, 0.002, 0]} opacity={0.65} scale={10 * k} blur={2.4} far={height * 1.5} resolution={512} />
      )}
    </>
  );
}

export default function VehicleScene({
  story,
  vehicle,
  stage,
  lowQuality,
  frameloop = "always",
}: {
  story: StoryState;
  vehicle: VehicleStoryConfig;
  stage: number;
  lowQuality: boolean;
  frameloop?: "always" | "never";
}) {
  const quality = lowQuality ? "low" : "high";
  const k = vehicle.scene.k;
  const ctx = useMemo(() => ({ story, vehicle }), [story, vehicle]);
  return (
    <Canvas
      frameloop={frameloop}
      className="!absolute inset-0"
      dpr={lowQuality ? [1, 1.5] : [1, 2]}
      shadows={!lowQuality}
      gl={{ antialias: !lowQuality, powerPreference: "high-performance", alpha: false }}
      camera={{ fov: 35, near: 0.1, far: 80 * k, position: [3.6 * k, 1.7 * k, 4.4 * k] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.outputColorSpace = THREE.SRGBColorSpace;
      }}
    >
      <StoryContext.Provider value={ctx}>
      <fog attach="fog" args={["#0a0a0a", 9 * k, 26 * k]} />
      <Rig />
      <Lights shadows={!lowQuality} />
      {/* Ambiente procedural (sem download de HDR) para reflexos no metal */}
      <Environment resolution={lowQuality ? 64 : 256} frames={1}>
        <Lightformer intensity={2} position={[0, 4, 2]} scale={[8, 2, 1]} />
        <Lightformer intensity={1.2} color="#ffb800" position={[-5, 1, -2]} scale={[2, 4, 1]} />
        <Lightformer intensity={0.8} color="#3dff8f" position={[5, 1, 2]} scale={[2, 4, 1]} />
      </Environment>
      <VehicleRig stage={stage} />
      <TheftScene />
      <Floor quality={quality} />
      </StoryContext.Provider>
    </Canvas>
  );
}
