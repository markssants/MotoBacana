"use client";
import dynamic from "next/dynamic";

/** Leaflet só roda no navegador — carregado sob demanda. */
const TrackingMapLazy = dynamic(() => import("./TrackingMap"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center bg-[#0b0d10]">
      <span className="text-xs uppercase tracking-widest text-gps/70">Conectando ao GPS…</span>
    </div>
  ),
});

export default TrackingMapLazy;
