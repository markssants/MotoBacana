"use client";
import { useState } from "react";
import Reveal from "@/components/ui/Reveal";
import SectionTitle from "@/components/ui/SectionTitle";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import { CarIcon, CheckIcon, MotoIcon, ShieldIcon, TruckIcon, VanIcon } from "@/components/ui/Icons";
import { formatBRL, planMessage, PLAN_FEATURES, VEHICLES, type PlanPrice, type VehicleId, type VehiclePlans } from "@/config/plans";

const ICONS = { moto: MotoIcon, carro: CarIcon, utilitario: VanIcon, pesados: TruckIcon };

function Price({ price }: { price: PlanPrice }) {
  if (price.monthly == null) return null;
  const [int, cents] = formatBRL(price.monthly).replace("R$", "").trim().split(",");
  return (
    <div className="mt-5">
      {price.fromPrefix && <p className="text-xs uppercase tracking-wider text-muted">a partir de</p>}
      <p className="flex items-start gap-1 leading-none">
        <span className="mt-2 text-lg font-semibold text-white/70">R$</span>
        <span className="font-display text-7xl">{int}</span>
        <span className="mt-2 text-lg font-semibold">,{cents}</span>
        <span className="mt-auto pb-2 text-sm text-muted">/mês</span>
      </p>
    </div>
  );
}

function Activation({ v }: { v: VehiclePlans }) {
  return v.activation.free ? (
    <div className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-lg border border-gps/30 bg-gps/10 px-3 py-1.5 text-xs font-bold text-gps">
      Taxa de ativação GRÁTIS
      {v.activation.originalPrice && (
        <span className="font-normal text-white/50 line-through">{formatBRL(v.activation.originalPrice)}</span>
      )}
    </div>
  ) : (
    <div className="mt-4 inline-flex rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/80">
      Ativação: {formatBRL(v.activation.price)}
    </div>
  );
}

function PlanCard({ v, plus }: { v: VehiclePlans; plus: boolean }) {
  const price = plus ? v.bacanaPlus : v.bacana;
  const name = plus ? "Plano Bacana+" : "Plano Bacana";
  const highlight = !!price.highlight;
  const unavailable = price.monthly == null;

  return (
    <div
      className={`relative flex flex-col rounded-3xl border p-6 md:p-8 ${
        highlight ? "order-first border-accent bg-gradient-to-b from-accent/10 to-graphite glow-accent md:order-none" : "border-line bg-graphite"
      } ${unavailable ? "opacity-60" : ""}`}
    >
      {highlight && (
        <span className="absolute -top-3 left-6 rounded-full bg-accent px-3 py-1 text-xs font-black uppercase tracking-wider text-black">
          ★ Mais escolhido
        </span>
      )}
      <div className="flex items-center justify-between">
        <h3 className="font-display text-4xl uppercase">
          Plano Bacana{plus && <span className="text-accent">+</span>}
        </h3>
        {plus && <ShieldIcon className="text-accent" size={28} />}
      </div>
      <p className="mt-1 text-sm text-muted">
        {plus ? "Rastreamento + Assistência Veicular 24h" : "Rastreamento completo pelo app"}
      </p>

      {unavailable ? (
        <p className="mt-6 rounded-xl border border-dashed border-white/15 p-4 text-sm text-muted">
          Não disponível para {v.label.toLowerCase()}. Fale com a gente para uma solução sob medida.
        </p>
      ) : (
        <>
          <Price price={price} />
          <Activation v={v} />
        </>
      )}

      <ul className="mt-6 flex-1 space-y-2.5 text-sm">
        {(plus ? PLAN_FEATURES.bacanaPlus : PLAN_FEATURES.bacana).map((f, i) => (
          <li key={f} className={`flex gap-2.5 ${plus && i > 1 ? "pl-4 text-white/70" : ""}`}>
            <CheckIcon size={18} className={`shrink-0 ${plus ? "text-accent" : "text-gps"}`} />
            {f}
          </li>
        ))}
      </ul>

      <WhatsAppButton
        className="mt-8 w-full"
        variant={highlight ? "accent" : unavailable ? "ghost" : "whatsapp"}
        message={unavailable ? `Olá! Quero saber sobre rastreamento para ${v.messageObject}.` : planMessage(name, v)}
      >
        {unavailable ? "Falar com um consultor" : "Contratar pelo WhatsApp"}
      </WhatsAppButton>
    </div>
  );
}

export default function Plans() {
  const [selected, setSelected] = useState<VehicleId>("moto");
  const v = VEHICLES.find((x) => x.id === selected)!;

  return (
    <Reveal as="section" id="planos" className="relative mx-auto max-w-7xl scroll-mt-16 px-4 py-24 md:px-8 md:py-32">
      <div className="pointer-events-none absolute left-1/2 top-40 h-96 w-96 -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" />
      <SectionTitle
        center
        eyebrow="Planos e preços"
        title={<>Proteção que <span className="text-accent">cabe no bolso</span></>}
        subtitle="Escolha o veículo e o plano. Sem complicação: a contratação é direto pelo WhatsApp."
      />

      <div data-reveal role="tablist" aria-label="Tipo de veículo" className="mx-auto mb-10 grid max-w-2xl grid-cols-4 gap-1 rounded-2xl border border-line bg-graphite p-1.5">
        {VEHICLES.map((x) => {
          const Icon = ICONS[x.id];
          const on = x.id === selected;
          return (
            <button
              key={x.id}
              role="tab"
              aria-selected={on}
              onClick={() => setSelected(x.id)}
              className={`flex flex-col items-center gap-1 rounded-xl px-2 py-2.5 text-xs font-bold transition-all sm:flex-row sm:justify-center sm:gap-2 sm:text-sm ${
                on ? "bg-accent text-black shadow-lg" : "text-white/60 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={20} />
              {x.label}
            </button>
          );
        })}
      </div>

      <div data-reveal key={v.id} className="mx-auto grid max-w-4xl animate-[fade-in_.4s_ease-out] gap-6 md:grid-cols-2">
        <PlanCard v={v} plus={false} />
        <PlanCard v={v} plus />
      </div>

      <p className="mt-8 text-center text-xs text-muted">
        Assistência Veicular 24h do Plano Bacana+: socorro mecânico, troca de pneu, chaveiro emergencial e pane seca.
        {" "}Valores mensais. Consulte condições no WhatsApp.
      </p>
    </Reveal>
  );
}
