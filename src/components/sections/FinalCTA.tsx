import WhatsAppButton from "@/components/ui/WhatsAppButton";

export default function FinalCTA() {
  return (
    <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-4 text-center">
      <div className="bg-grid bg-grid-fade absolute inset-0" />
      {/* radar */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[120vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2" aria-hidden>
        {[1, 0.75, 0.5, 0.25].map((s) => (
          <div key={s} className="absolute inset-0 m-auto rounded-full border border-gps/15" style={{ width: `${s * 100}%`, height: `${s * 100}%` }} />
        ))}
        <div
          className="absolute inset-0 animate-radar rounded-full"
          style={{ background: "conic-gradient(from 0deg, rgba(61,255,143,0.22), transparent 25%)" }}
        />
      </div>
      <div className="relative">
        <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-gps">Ativação grátis por tempo limitado</p>
        <h2 className="mx-auto max-w-5xl font-display text-[16vw] uppercase leading-[0.9] md:text-9xl">
          Sua moto protegida <span className="text-accent text-glow">hoje.</span>
          <br />
          Ativação grátis.
        </h2>
        <WhatsAppButton size="lg" className="mt-10 !h-16 !px-10 !text-xl md:!h-20 md:!px-14 md:!text-2xl" message="Olá! Quero proteger minha moto hoje com a ativação grátis.">
          Quero proteger minha moto
        </WhatsAppButton>
        <p className="mt-5 text-sm text-muted">Resposta rápida no WhatsApp • Instalação em Manaus</p>
      </div>
    </section>
  );
}
