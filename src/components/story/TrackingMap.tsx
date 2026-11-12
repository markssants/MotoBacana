"use client";
import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import { DEMO_ROUTE } from "@/data/route";
import { MAP_CONFIG, SITE } from "@/config/site";
import { CheckIcon, LockIcon, ShareIcon, AlertIcon } from "@/components/ui/Icons";
import { VEHICLE_STORIES, type VehicleId } from "./vehicles";

export type TrackStatus = "idle" | "moving" | "stopped" | "locking" | "locked";

export interface TrackingMapProps {
  /** Quando true, a animação da rota começa. Quando volta a false, reinicia. */
  active: boolean;
  /** "story" = tela cheia na etapa 4. "phone" = dentro do mockup de celular. */
  variant?: "story" | "phone";
  /** Pula a animação e mostra o estado final (prefers-reduced-motion). */
  instant?: boolean;
  /** Repete a simulação (mockup do app). */
  loop?: boolean;
  /** Duração da rota em ms. */
  duration?: number;
  /** Tipo de veículo (ícone no mapa e textos do painel). */
  vehicle?: VehicleId;
}

/* ---------- utilidades de rota ---------- */
function useRouteMetrics() {
  return useMemo(() => {
    const pts = DEMO_ROUTE.map(([a, b]) => L.latLng(a, b));
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i - 1].distanceTo(pts[i]));
    return { pts, cum, total: cum[cum.length - 1] };
  }, []);
}

function pointAt(pts: L.LatLng[], cum: number[], d: number): { idx: number; ll: L.LatLng } {
  let i = 1;
  while (i < cum.length - 1 && cum[i] < d) i++;
  const seg = cum[i] - cum[i - 1] || 1;
  const t = Math.min(1, Math.max(0, (d - cum[i - 1]) / seg));
  const a = pts[i - 1];
  const b = pts[i];
  return { idx: i, ll: L.latLng(a.lat + (b.lat - a.lat) * t, a.lng + (b.lng - a.lng) * t) };
}

const svg = (inner: string) =>
  `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
const PIN_SVG: Record<VehicleId, string> = {
  moto: svg('<circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5 9 10h5l2 3.5M14 10l-1.5-3H10M16 13.5l2.5 3M15 6.5h3l1.5 3"/>'),
  carro: svg('<path d="M3 16v-3.5L5 7.5A2 2 0 0 1 6.9 6h10.2A2 2 0 0 1 19 7.5l2 5V16a1 1 0 0 1-1 1h-1M5 17H4a1 1 0 0 1-1-1M3.5 12.5h17"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>'),
  utilitario: svg('<path d="M2 16V7a1 1 0 0 1 1-1h11l4 4h2.5a1.5 1.5 0 0 1 1.5 1.5V16a1 1 0 0 1-1 1h-1M5 17H3a1 1 0 0 1-1-1M14 6v4h4M9 17h6"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>'),
  pesados: svg('<path d="M1.5 5h12v11h-12zM13.5 9h4l3.5 3.5V16h-7.5"/><circle cx="5.5" cy="17.5" r="2"/><circle cx="17.5" cy="17.5" r="2"/>'),
};

/* ---------- camada animada (imperativa, sem re-render a cada frame) ---------- */
function RouteAnimator({
  active,
  instant,
  loop,
  duration,
  variant,
  onStatus,
  onTick,
  lockSignal,
  vehicle,
}: {
  vehicle: VehicleId;
  active: boolean;
  instant: boolean;
  loop: boolean;
  duration: number;
  variant: "story" | "phone";
  onStatus: (s: TrackStatus) => void;
  onTick: (speed: number) => void;
  lockSignal: number;
}) {
  const map = useMap();
  const { pts, cum, total } = useRouteMetrics();
  const layers = useRef<{ line: L.Polyline; glow: L.Polyline; marker: L.Marker } | null>(null);
  const statusRef = useRef<TrackStatus>("idle");
  const setStatus = (s: TrackStatus) => {
    statusRef.current = s;
    onStatus(s);
    const el = layers.current?.marker.getElement();
    el?.querySelector(".moto-pin")?.classList.toggle("is-locked", s === "locked");
  };

  // Enquadramento
  useEffect(() => {
    const fit = () => {
      const s = map.getSize();
      const bounds = L.latLngBounds(pts);
      if (variant === "story") {
        const desktop = s.x >= 900;
        map.fitBounds(bounds, desktop
          ? { paddingTopLeft: [s.x * 0.4, 110], paddingBottomRight: [400, 90], animate: false }
          : { paddingTopLeft: [40, 230], paddingBottomRight: [40, 300], animate: false });
      } else {
        map.fitBounds(bounds, { paddingTopLeft: [30, 70], paddingBottomRight: [30, 190], animate: false });
      }
    };
    fit();
    map.on("resize", fit);
    return () => {
      map.off("resize", fit);
    };
  }, [map, pts, variant]);

  // Camadas
  useEffect(() => {
    const glow = L.polyline([], { color: "#3dff8f", weight: 12, opacity: 0.18, lineCap: "round" }).addTo(map);
    const line = L.polyline([], { color: "#3dff8f", weight: 4, opacity: 1, lineCap: "round", lineJoin: "round" }).addTo(map);
    L.marker(pts[0], {
      icon: L.divIcon({ className: "", html: '<div class="home-pin"></div>', iconSize: [14, 14], iconAnchor: [7, 7] }),
      interactive: false,
    }).addTo(map);
    const marker = L.marker(pts[0], {
      icon: L.divIcon({
        className: "",
        html: `<div class="moto-pin"><span class="moto-pin__ring"></span><span class="moto-pin__core">${PIN_SVG[vehicle]}</span></div>`,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      }),
      interactive: false,
      zIndexOffset: 1000,
    }).addTo(map);
    layers.current = { line, glow, marker };
    return () => {
      map.eachLayer((l) => {
        if (!(l instanceof L.TileLayer)) map.removeLayer(l);
      });
      layers.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, pts]);

  // Animação
  useEffect(() => {
    const ly = layers.current;
    if (!ly) return;
    const timers: number[] = [];
    let raf = 0;

    const draw = (d: number) => {
      const { idx, ll } = pointAt(pts, cum, d);
      const path = pts.slice(0, idx).concat(ll);
      ly.line.setLatLngs(path);
      ly.glow.setLatLngs(path);
      ly.marker.setLatLng(ll);
    };

    const finish = () => {
      draw(total);
      onTick(0);
      setStatus("stopped");
      timers.push(window.setTimeout(() => setStatus("locking"), 700));
      timers.push(window.setTimeout(() => setStatus("locked"), 1500));
      if (loop) timers.push(window.setTimeout(run, 5200));
    };

    function run() {
      draw(0);
      setStatus("moving");
      const start = performance.now();
      let lastTick = 0;
      const frame = (now: number) => {
        const f = Math.min(1, (now - start) / duration);
        const eased = f < 0.85 ? f / 0.85 * 0.93 : 0.93 + (1 - Math.pow(1 - (f - 0.85) / 0.15, 2)) * 0.07;
        draw(eased * total);
        if (now - lastTick > 250) {
          lastTick = now;
          onTick(Math.round(f > 0.85 ? 42 * (1 - (f - 0.85) / 0.15) : 38 + Math.sin(f * 22) * 9));
        }
        if (f < 1) raf = requestAnimationFrame(frame);
        else finish();
      };
      raf = requestAnimationFrame(frame);
    }

    if (instant && active) {
      draw(total);
      onTick(0);
      setStatus("locked");
    } else if (active) {
      run();
    } else {
      draw(0);
      onTick(0);
      setStatus("idle");
    }
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, instant, loop, duration, pts, cum, total]);

  // Clique manual em "Bloquear"
  useEffect(() => {
    if (!lockSignal) return;
    if (statusRef.current === "locked" || statusRef.current === "locking") return;
    setStatus("locking");
    const t = window.setTimeout(() => setStatus("locked"), 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lockSignal]);

  return null;
}

/* ---------- painel estilo app ---------- */
function AppPanel({
  status,
  speed,
  variant,
  onLock,
  vehicle,
}: {
  vehicle: VehicleId;
  status: TrackStatus;
  speed: number;
  variant: "story" | "phone";
  onLock: () => void;
}) {
  const locked = status === "locked";
  const locking = status === "locking";
  const moving = status === "moving";
  const [shared, setShared] = useState(false);
  const v = VEHICLE_STORIES[vehicle];
  const chip = locked
    ? { text: v.lockedLabel, cls: "bg-accent/15 text-accent border-accent/40" }
    : moving
      ? { text: "Em movimento", cls: "bg-danger/15 text-danger border-danger/40" }
      : status === "idle"
        ? { text: "Aguardando sinal", cls: "bg-white/5 text-muted border-white/10" }
        : { text: "Parada", cls: "bg-gps/15 text-gps border-gps/40" };

  const compact = variant === "phone";
  return (
    <div
      className={`pointer-events-auto rounded-2xl border border-white/10 bg-[#0e0f12]/90 text-left shadow-2xl backdrop-blur-xl ${
        compact ? "p-3" : "p-4 md:p-5"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className={`font-semibold text-white ${compact ? "text-xs" : "text-sm"}`}>{SITE.appName}</p>
          <p className="truncate text-[10px] text-muted md:text-xs">{v.label} • ABC1D23 (demonstração)</p>
        </div>
        <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold transition-colors md:text-xs ${chip.cls}`}>
          {chip.text}
        </span>
      </div>

      <div className={`grid grid-cols-3 gap-2 ${compact ? "mt-2" : "mt-4"}`}>
        <Stat label="Velocidade" value={`${speed} km/h`} compact={compact} />
        <Stat label="Atualização" value={status === "idle" ? "—" : "agora"} compact={compact} live={status !== "idle"} />
        <Stat label="Sinal GPS" value="Forte" compact={compact} />
      </div>

      <div className={`flex items-start gap-2 rounded-lg bg-white/[0.04] ${compact ? "mt-2 p-2" : "mt-3 p-3"}`}>
        <span className="mt-0.5 text-gps">
          {moving ? <AlertIcon size={14} /> : <CheckIcon size={14} />}
        </span>
        <p className={`${compact ? "text-[10px]" : "text-xs"} leading-snug text-white/80`}>
          {moving ? "Em deslocamento — Cachoeirinha → Zona Centro-Sul" : status === "idle" ? "Localizando…" : MAP_CONFIG.demoAddress}
        </p>
      </div>

      <div className={`grid grid-cols-2 gap-2 ${compact ? "mt-2" : "mt-3"}`}>
        <button
          type="button"
          onClick={onLock}
          className={`relative flex items-center justify-center gap-1.5 overflow-hidden rounded-lg font-bold transition-all ${
            compact ? "h-8 text-[10px]" : "h-11 text-sm"
          } ${locked ? "bg-accent text-black" : "bg-danger text-white"} ${locking ? "scale-95 brightness-125" : ""}`}
        >
          {locking && <span className="absolute inset-0 animate-pulse bg-white/30" />}
          <LockIcon size={compact ? 12 : 16} />
          {locked ? "Bloqueado" : locking ? "Bloqueando…" : v.lockLabel}
        </button>
        <button
          type="button"
          onClick={() => {
            setShared(true);
            window.setTimeout(() => setShared(false), 1800);
          }}
          className={`flex items-center justify-center gap-1.5 rounded-lg border border-white/15 font-semibold text-white transition hover:border-gps hover:text-gps ${
            compact ? "h-8 text-[10px]" : "h-11 text-sm"
          }`}
        >
          <ShareIcon size={compact ? 12 : 16} />
          {shared ? "Compartilhado ✓" : compact ? "Compartilhar" : "Compartilhar localização"}
        </button>
      </div>
      {!compact && <p className="mt-3 text-center text-[10px] uppercase tracking-widest text-white/30">Simulação ilustrativa do app</p>}
    </div>
  );
}

function Stat({ label, value, compact, live }: { label: string; value: string; compact: boolean; live?: boolean }) {
  return (
    <div className={`rounded-lg bg-white/[0.04] ${compact ? "p-1.5" : "p-2.5"}`}>
      <p className={`${compact ? "text-[8px]" : "text-[10px]"} uppercase tracking-wider text-muted`}>{label}</p>
      <p className={`mt-0.5 flex items-center gap-1 font-display ${compact ? "text-base" : "text-xl md:text-2xl"} text-white`}>
        {live && <span className="h-1.5 w-1.5 rounded-full bg-gps shadow-[0_0_8px_#3dff8f]" />}
        {value}
      </p>
    </div>
  );
}

export default function TrackingMap({ active, variant = "story", instant = false, loop = false, duration = 6500, vehicle = "moto" }: TrackingMapProps) {
  const [status, setStatus] = useState<TrackStatus>("idle");
  const [speed, setSpeed] = useState(0);
  const [lockSignal, setLockSignal] = useState(0);

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div className="pointer-events-none absolute inset-0 isolate z-0">
        <MapContainer
          center={MAP_CONFIG.center}
          zoom={MAP_CONFIG.zoom}
          zoomControl={false}
          dragging={false}
          scrollWheelZoom={false}
          doubleClickZoom={false}
          touchZoom={false}
          boxZoom={false}
          keyboard={false}
          attributionControl
          className="h-full w-full"
          style={{ background: "#0b0d10" }}
        >
          <TileLayer url={MAP_CONFIG.tiles} attribution={MAP_CONFIG.attribution} subdomains="abcd" maxNativeZoom={MAP_CONFIG.maxZoom} maxZoom={19} />
          <RouteAnimator
            active={active}
            instant={instant}
            loop={loop}
            duration={duration}
            variant={variant}
            onStatus={setStatus}
            onTick={setSpeed}
            lockSignal={lockSignal}
            vehicle={vehicle}
          />
        </MapContainer>
      </div>
      {/* vinheta + scanline de radar */}
      <div className="pointer-events-none absolute inset-0 z-[5] bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.75)_100%)]" />

      {variant === "story" && (
        <div className="pointer-events-none absolute inset-0 z-[6] bg-gradient-to-b from-ink via-ink/40 via-30% to-transparent to-50% md:bg-gradient-to-r md:from-ink md:via-ink/50 md:via-35% md:to-transparent md:to-60%" />
      )}
      {variant === "story" ? (
        <div className="pointer-events-none absolute inset-x-4 bottom-20 z-10 md:inset-x-auto md:bottom-auto md:right-20 md:top-1/2 md:w-[360px] lg:right-24 md:-translate-y-1/2">
          <AppPanel status={status} speed={speed} variant={variant} vehicle={vehicle} onLock={() => setLockSignal((n) => n + 1)} />
        </div>
      ) : (
        <div className="pointer-events-none absolute inset-x-2 bottom-2 z-10">
          <AppPanel status={status} speed={speed} variant={variant} vehicle={vehicle} onLock={() => setLockSignal((n) => n + 1)} />
        </div>
      )}
    </div>
  );
}
