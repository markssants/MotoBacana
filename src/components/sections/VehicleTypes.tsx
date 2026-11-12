"use client";
import { useRef } from "react";
import Reveal from "@/components/ui/Reveal";
import SectionTitle from "@/components/ui/SectionTitle";
import { CarIcon, MotoIcon, TruckIcon, VanIcon } from "@/components/ui/Icons";
import { formatBRL, VEHICLES } from "@/config/plans";

const ICONS = { moto: MotoIcon, carro: CarIcon, utilitario: VanIcon, pesados: TruckIcon };

function TiltCard({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(800px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateY(-4px)`;
    el.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
    el.style.setProperty("--my", `${(y + 0.5) * 100}%`);
  };
  const reset = () => {
    if (ref.current) ref.current.style.transform = "";
  };
  return (
    <a
      ref={ref}
      href="#planos"
      onPointerMove={onMove}
      onPointerLeave={reset}
      data-reveal
      className="group relative block overflow-hidden rounded-2xl border border-line bg-graphite p-6 transition-[transform,border-color] duration-200 ease-out [transform-style:preserve-3d] hover:border-accent/60"
      style={{ background: "radial-gradient(400px circle at var(--mx,50%) var(--my,0%), rgba(255,184,0,0.12), transparent 60%), #141416" }}
    >
      {children}
    </a>
  );
}

export default function VehicleTypes() {
  return (
    <Reveal as="section" id="veiculos" className="relative mx-auto max-w-7xl px-4 py-24 md:px-8 md:py-32">
      <SectionTitle
        eyebrow="Não é só moto"
        title={<>Rastreador pra <span className="text-accent">todo tipo</span> de veículo</>}
        subtitle="A moto é a nossa paixão, mas a proteção vale pro carro da família, pra van do trabalho e pro caminhão da empresa."
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {VEHICLES.map((v) => {
          const Icon = ICONS[v.id];
          return (
            <TiltCard key={v.id}>
              <div className="[transform:translateZ(40px)]">
                <span className="relative mb-8 inline-grid h-16 w-16 place-items-center rounded-2xl border border-accent/30 bg-accent/10 text-accent transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-[-6deg] group-hover:scale-110">
                  <Icon size={34} />
                  <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-gps shadow-[0_0_10px_#3dff8f]" />
                </span>
                <h3 className="font-display text-4xl uppercase">{v.label}</h3>
                <p className="mt-2 text-sm text-muted">{v.short}</p>
                <p className="mt-6 text-sm text-white/70">
                  a partir de{" "}
                  <b className="text-xl text-white">{formatBRL(v.bacana.monthly ?? 0)}</b>/mês
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent">
                  Ver planos <span className="transition-transform group-hover:translate-x-1">→</span>
                </span>
              </div>
            </TiltCard>
          );
        })}
      </div>
    </Reveal>
  );
}
