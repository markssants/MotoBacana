"use client";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { useStoryMode } from "@/lib/device";
import { mapOpacityAt, STAGE_COUNT, stageOf, T } from "./timeline";
import { toneBg, toneText } from "./storyContent";
import { createStoryState } from "./storyState";
import { VEHICLE_STORIES, type VehicleId, type VehicleStoryConfig } from "./vehicles";
import StoryFallback from "./StoryFallback";
import TrackingMapLazy from "./TrackingMapLazy";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import { AlertIcon, CheckIcon, ChevronDown } from "@/components/ui/Icons";
import { SITE } from "@/config/site";

const VehicleScene = dynamic(() => import("./VehicleScene"), { ssr: false });

/**
 * Storytelling 3D guiado pelo scroll (600vh de rolagem) para um tipo de veículo.
 * Decide entre a versão 3D (WebGL) e a estática (sem WebGL / movimento reduzido).
 * Os textos e parâmetros de cada veículo ficam em vehicles.ts.
 */
export default function VehicleStory({ vehicle: id }: { vehicle: VehicleId }) {
  const vehicle = VEHICLE_STORIES[id];
  const { mode, lowQuality, reducedMotion } = useStoryMode();
  if (mode === "static") return <StoryFallback vehicle={vehicle} reducedMotion={reducedMotion} />;
  return <PinnedStory vehicle={vehicle} enable3D={mode === "3d"} lowQuality={lowQuality} />;
}

function PinnedStory({ vehicle, enable3D, lowQuality }: { vehicle: VehicleStoryConfig; enable3D: boolean; lowQuality: boolean }) {
  const story = useMemo(createStoryState, []);
  const isHero = vehicle.id === "moto";
  const section = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const mapLayer = useRef<HTMLDivElement>(null);
  const prevP = useRef(0);
  const stage3d = useRef<HTMLDivElement>(null);

  const [stage, setStage] = useState(0);
  const [alert, setAlert] = useState(false);
  const [mountMap, setMountMap] = useState(false);
  const [mapActive, setMapActive] = useState(false);
  const [hint, setHint] = useState(isHero);
  const [ready3D, setReady3D] = useState(false);
  const [inView, setInView] = useState(isHero);
  const [near, setNear] = useState(isHero);

  // Carrega o 3D só depois da primeira pintura (LCP = texto do hero).
  useEffect(() => {
    if (!enable3D) return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(() => setReady3D(true), { timeout: 1200 });
    else setTimeout(() => setReady3D(true), 300);
  }, [enable3D]);

  // Pausa o render quando a seção sai da tela e só mantém a cena 3D montada
  // quando a seção está perto (libera memória da GPU com 4 histórias na página).
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "100px" });
    const ioNear = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "150% 0px" });
    io.observe(el);
    ioNear.observe(el);
    return () => {
      io.disconnect();
      ioNear.disconnect();
    };
  }, []);

  // Scroll → progresso
  useEffect(() => {
    story.hotspotEls.length = vehicle.hotspots.length;
    const el = section.current;
    if (!el) return;
    const handle = (p: number) => {
      story.target = p;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      if (mapLayer.current) {
        const o = mapOpacityAt(p);
        mapLayer.current.style.opacity = String(o);
        mapLayer.current.style.visibility = o > 0.01 ? "visible" : "hidden";
      }
      setStage(stageOf(p));
      setAlert(p >= T.alertAt && p < T.alertOff);
      setHint(isHero && p < 0.015);
      if (p > 0.42) setMountMap(true);
      setMapActive(p >= T.mapActive[0] && p < T.mapActive[1]);
      if (prevP.current < T.alertAt && p >= T.alertAt && stage3d.current) {
        // reinicia a animação de "tremida" sem remontar nada
        const box = stage3d.current;
        box.classList.remove("animate-shake");
        void box.offsetWidth;
        box.classList.add("animate-shake");
      }
      prevP.current = p;
    };
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => handle(self.progress),
      onRefresh: (self) => handle(self.progress),
    });
    handle(st.progress);
    return () => st.kill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goTo = (i: number) => {
    const el = section.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.offsetTop + total * ((i + 0.55) / STAGE_COUNT), behavior: "smooth" });
  };

  return (
    <section ref={section} id={vehicle.sectionId} className="relative h-[600vh]" aria-label={`Como o rastreador protege ${vehicle.yours}`}>
      <div ref={stage3d} className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* Fundo (aparece antes do 3D carregar) */}
        <div className="absolute inset-0 bg-ink" />
        <div className="bg-grid bg-grid-fade absolute inset-0 opacity-70" />
        <div className="absolute right-[-10%] top-1/2 h-[70vmin] w-[70vmin] -translate-y-1/2 rounded-full bg-accent/10 blur-3xl md:right-[5%]" />

        {/* Cena 3D */}
        {enable3D && ready3D && near && (
          <div className="absolute inset-0 animate-[fade-in_1.2s_ease-out]">
            <VehicleScene story={story} vehicle={vehicle} stage={stage} lowQuality={lowQuality} frameloop={inView ? "always" : "never"} />
          </div>
        )}

        {/* Hotspots do rastreador (posicionados pela cena 3D) */}
        <div className="pointer-events-none absolute inset-0 z-[25]" aria-hidden>
          {vehicle.hotspots.map((hs, i) => (
            <div
              key={hs.label}
              ref={(el) => {
                story.hotspotEls[i] = el;
              }}
              className="absolute left-0 top-0"
              style={{ opacity: 0, visibility: "hidden" }}
            >
              <div
                className={`flex -translate-y-1/2 items-center gap-1.5 whitespace-nowrap md:gap-2 ${
                  hs.side === "left" ? "-translate-x-full flex-row-reverse" : ""
                }`}
              >
                <span className="relative -mx-[5px] flex h-2.5 w-2.5">
                  <span className="absolute inset-0 rounded-full bg-gps animate-pulse-ring" />
                  <span className="relative h-2.5 w-2.5 rounded-full bg-gps shadow-[0_0_10px_#3dff8f]" />
                </span>
                <span className="h-px w-3 bg-gps/70 md:w-8" />
                <span className="rounded-md border border-gps/40 bg-black/75 px-1.5 py-1 text-[9px] font-semibold uppercase tracking-wider text-gps backdrop-blur md:px-2 md:text-xs">
                  {hs.label}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Vinheta vermelha do alarme */}
        <div
          className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${alert ? "opacity-100" : "opacity-0"}`}
          style={{ boxShadow: "inset 0 0 180px 40px rgba(255,45,61,0.35)" }}
        />

        {/* Mapa (etapa 4) */}
        <div ref={mapLayer} className="absolute inset-0 z-[22]" style={{ opacity: 0, visibility: "hidden" }}>
          {mountMap && <TrackingMapLazy active={mapActive} variant="story" vehicle={vehicle.id} />}
        </div>

        {/* Degradê para leitura do texto */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[55%] bg-gradient-to-t from-ink via-ink/80 to-transparent md:inset-y-0 md:left-0 md:h-auto md:w-[55%] md:bg-gradient-to-r" />

        {/* Notificação estilo celular */}
        <div
          role="status"
          className={`absolute left-1/2 top-20 z-40 w-[min(92vw,380px)] -translate-x-1/2 transition-all duration-500 ${
            alert ? "translate-y-0 opacity-100" : "-translate-y-8 opacity-0"
          }`}
        >
          <div className="flex items-start gap-3 rounded-2xl border border-danger/30 bg-[#1a1a1d]/90 p-3 shadow-[0_20px_60px_-10px_rgba(255,45,61,0.5)] backdrop-blur-xl">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-danger text-white">
              <AlertIcon size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between text-[11px] text-white/50">
                <span className="font-semibold uppercase tracking-wide">{SITE.appName}</span>
                <span>agora</span>
              </div>
              <p className="text-sm font-semibold text-white">{vehicle.alertText}</p>
            </div>
          </div>
        </div>

        {/* Textos de cada etapa */}
        <div className="pointer-events-none absolute inset-0 z-30">
          {vehicle.stages.map((s, i) => {
            const active = stage === i;
            const Heading = i === 0 && isHero ? "h1" : "h2";
            const top = i === 3; // no celular, a etapa do mapa fica no topo
            return (
              <div
                key={s.title}
                aria-hidden={!active}
                className={`absolute inset-x-0 px-5 transition-all duration-700 ease-out md:inset-y-0 md:left-0 md:right-auto md:flex md:w-[50%] md:max-w-2xl md:flex-col md:justify-center md:px-12 lg:px-16 ${
                  top ? "top-20 md:top-0" : "bottom-24 md:bottom-0"
                } ${active ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"}`}
              >
                <div className={active ? "pointer-events-auto" : ""}>
                  {i === 4 && (
                    <span className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-gps text-black shadow-[0_0_40px_rgba(61,255,143,0.7)] md:h-16 md:w-16">
                      <CheckIcon size={32} strokeWidth={3} />
                    </span>
                  )}
                  <p className={`mb-3 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] md:text-xs ${toneText[s.tone]}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${toneBg[s.tone]} ${i === 2 ? "animate-blink" : ""}`} />
                    {s.eyebrow}
                  </p>
                  <Heading
                    className={`font-display uppercase ${
                      i === 0 ? "text-[13vw] md:text-7xl xl:text-8xl" : "text-[12vw] md:text-6xl xl:text-7xl"
                    } ${i === 0 ? "text-glow" : ""}`}
                  >
                    {s.title}
                  </Heading>
                  <p className={`mt-3 max-w-md text-[15px] leading-relaxed text-white/80 md:mt-5 md:text-lg ${top ? "hidden md:block" : ""}`}>
                    {s.text}
                  </p>
                  {top && <p className="mt-2 text-sm text-white/80 md:hidden">{s.text}</p>}
                  {i === 0 && (
                    <div className="mt-5 flex flex-wrap items-center gap-3 md:mt-8">
                      <WhatsAppButton size="lg" message={isHero ? undefined : vehicle.cta.message}>
                        {vehicle.cta.hero}
                      </WhatsAppButton>
                      <a
                        href="#planos"
                        className="inline-flex h-14 items-center rounded-xl border border-white/15 px-5 text-sm font-semibold text-white/90 backdrop-blur transition hover:border-accent hover:text-accent md:h-16 md:px-7 md:text-base"
                      >
                        Ver planos
                      </a>
                    </div>
                  )}
                  {i === 4 && (
                    <WhatsAppButton size="lg" className="mt-6 md:mt-8" message={vehicle.cta.message}>
                      {vehicle.cta.final}
                    </WhatsAppButton>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Indicador de progresso */}
        <div className="absolute inset-x-0 top-16 z-40 h-[2px] bg-white/5">
          <div ref={bar} className="h-full origin-left bg-gradient-to-r from-accent to-gps" style={{ transform: "scaleX(0)" }} />
        </div>
        <nav aria-label="Etapas" className="absolute right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-4 md:flex lg:right-8">
          {vehicle.stageLabels.map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => goTo(i)}
              className="group flex items-center justify-end gap-3"
              aria-label={`Ir para: ${label}`}
              aria-current={stage === i ? "step" : undefined}
            >
              <span className={`text-xs uppercase tracking-wider transition-opacity ${stage === i && stage !== 3 ? "text-white opacity-100" : "text-white/50 opacity-0 group-hover:opacity-100"}`}>
                {label}
              </span>
              <span
                className={`block rounded-full transition-all ${
                  stage === i ? `h-3 w-3 ${i === 2 ? "bg-danger" : i === 0 ? "bg-accent" : "bg-gps"} shadow-[0_0_12px_currentColor]` : "h-2 w-2 bg-white/30"
                }`}
              />
            </button>
          ))}
        </nav>

        {/* Dica de rolagem + pular */}
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-5 z-40 flex flex-col items-center gap-1 text-white/70 transition-opacity duration-500 ${
            hint ? "opacity-100" : "opacity-0"
          }`}
        >
          <span className="text-[11px] uppercase tracking-[0.25em]">Role para baixo</span>
          <ChevronDown className="animate-bounce-soft" />
        </div>
        <a
          href={vehicle.skipTo}
          className="absolute bottom-6 left-5 z-40 text-[11px] uppercase tracking-widest text-white/40 hover:text-white md:left-12 lg:left-16"
        >
          Pular história →
        </a>
      </div>
    </section>
  );
}
