"use client";
import { useEffect, useRef, useState } from "react";
import MotoSvg from "./MotoSvg";
import TrackingMapLazy from "./TrackingMapLazy";
import { toneText } from "./storyContent";
import type { VehicleId, VehicleStoryConfig } from "./vehicles";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import { AlertIcon, CarIcon, CheckIcon, TruckIcon, VanIcon } from "@/components/ui/Icons";

type Frame = "studio" | "xray" | "theft" | "recovered";
const ICONS: Record<Exclude<VehicleId, "moto">, typeof CarIcon> = { carro: CarIcon, utilitario: VanIcon, pesados: TruckIcon };

/** Ilustração estática de carro/utilitário/caminhão (a moto tem a sua própria, MotoSvg). */
function VehicleIllustration({ id, mode }: { id: Exclude<VehicleId, "moto">; mode: Frame }) {
  const Icon = ICONS[id];
  const color = mode === "xray" || mode === "recovered" ? "text-gps" : mode === "theft" ? "text-danger" : "text-accent";
  const glow = mode === "theft" ? "bg-danger/20" : mode === "studio" ? "bg-accent/15" : "bg-gps/15";
  return (
    <div className="relative grid aspect-[5/3] place-items-center overflow-hidden rounded-3xl border border-white/10 bg-graphite">
      <div className={`absolute inset-[15%] rounded-full blur-3xl ${glow}`} />
      <Icon size={220} strokeWidth={mode === "xray" ? 0.8 : 1.2} className={`relative ${color} ${mode === "theft" ? "translate-x-6 skew-x-[-6deg]" : ""}`} />
      {mode === "xray" && (
        <span className="absolute left-1/2 top-[52%] h-5 w-10 -translate-x-1/2 rounded border-2 border-gps bg-black shadow-[0_0_20px_#3dff8f]" />
      )}
      {mode === "recovered" && (
        <span className="absolute right-6 top-6 grid h-12 w-12 place-items-center rounded-full bg-gps text-black">
          <CheckIcon size={26} strokeWidth={3} />
        </span>
      )}
    </div>
  );
}

/**
 * Versão estática do storytelling: sem WebGL ou com prefers-reduced-motion.
 * Mesma narrativa, uma imagem por etapa, sem seção "pinned".
 */
export default function StoryFallback({ vehicle, reducedMotion }: { vehicle: VehicleStoryConfig; reducedMotion: boolean }) {
  const isHero = vehicle.id === "moto";
  const mapBox = useRef<HTMLDivElement>(null);
  const [mapVisible, setMapVisible] = useState(false);
  useEffect(() => {
    const el = mapBox.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setMapVisible(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const frames = ["studio", "xray", "theft", "map", "recovered"] as const;

  return (
    <section id={vehicle.sectionId} className="relative bg-grid">
      {vehicle.stages.map((s, i) => {
        const frame = frames[i];
        const Heading = i === 0 && isHero ? "h1" : "h2";
        return (
          <div key={s.title} className="mx-auto grid min-h-[90svh] max-w-7xl items-center gap-8 px-4 py-24 md:grid-cols-2 md:px-8">
            <div className={i % 2 ? "md:order-2" : ""}>
              <p className={`mb-3 text-xs font-semibold uppercase tracking-[0.2em] ${toneText[s.tone]}`}>{s.eyebrow}</p>
              <Heading className="font-display text-6xl uppercase md:text-8xl">{s.title}</Heading>
              <p className="mt-5 max-w-lg text-lg text-white/75">{s.text}</p>
              {i === 1 && (
                <ul className="mt-6 grid grid-cols-2 gap-2">
                  {vehicle.hotspots.map(({ label: h }) => (
                    <li key={h} className="rounded-lg border border-gps/30 bg-gps/5 px-3 py-2 text-xs font-semibold text-gps">
                      {h}
                    </li>
                  ))}
                </ul>
              )}
              {i === 0 && (
                <div className="mt-8 flex flex-wrap gap-3">
                  <WhatsAppButton size="lg" message={isHero ? undefined : vehicle.cta.message}>
                    {vehicle.cta.hero}
                  </WhatsAppButton>
                  <a href="#planos" className="inline-flex h-14 items-center rounded-xl border border-white/15 px-6 font-semibold hover:border-accent hover:text-accent">
                    Ver planos
                  </a>
                </div>
              )}
              {i === 4 && (
                <WhatsAppButton size="lg" className="mt-8" message={vehicle.cta.message}>
                  {vehicle.cta.final}
                </WhatsAppButton>
              )}
            </div>
            <div className="relative">
              {frame === "map" ? (
                <div ref={mapBox} className="relative h-[520px] overflow-hidden rounded-3xl border border-white/10">
                  <TrackingMapLazy active={mapVisible} instant={reducedMotion} variant="phone" vehicle={vehicle.id} />
                </div>
              ) : (
                <>
                  {vehicle.id === "moto" ? <MotoSvg mode={frame} /> : <VehicleIllustration id={vehicle.id} mode={frame} />}
                  {frame === "theft" && (
                    <div className="absolute left-1/2 top-0 flex w-[min(92%,360px)] -translate-x-1/2 items-start gap-3 rounded-2xl border border-danger/40 bg-[#1a0b0d]/90 p-3 backdrop-blur">
                      <span className="text-danger"><AlertIcon /></span>
                      <p className="text-sm">{vehicle.alertText}</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}
