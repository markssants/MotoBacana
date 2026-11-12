"use client";
import { useEffect, useRef } from "react";
import Reveal from "@/components/ui/Reveal";
import SectionTitle from "@/components/ui/SectionTitle";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import { PhoneIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";

function WrenchIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-3-3 1.7-1.3a4 4 0 0 0-5-5L3 10l3-3 1.3 1.7a4 4 0 0 0 5 5" />
    </svg>
  );
}

const STEPS = [
  { icon: <WhatsAppIcon size={28} />, title: "Chama no WhatsApp", text: "Escolhe o plano e agenda o melhor horário. Atendimento rápido, sem burocracia." },
  { icon: <WrenchIcon />, title: "Instalação rápida", text: "Nosso técnico instala o rastreador escondido, num ponto que só a gente sabe." },
  { icon: <PhoneIcon size={28} />, title: "Acompanha pelo app", text: "Baixa o app Bacana Rastreio e vê sua moto em tempo real, 24h por dia." },
];

export default function HowItWorks() {
  const line = useRef<HTMLDivElement>(null);
  const lineV = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      [line.current, lineV.current].forEach((el) => {
        if (!el) return;
        gsap.fromTo(
          el,
          { scaleX: el === line.current ? 0 : 1, scaleY: el === lineV.current ? 0 : 1 },
          {
            scaleX: 1,
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement, start: "top 75%", end: "bottom 55%", scrub: true },
          },
        );
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <Reveal as="section" id="como-funciona" className="relative mx-auto max-w-7xl px-4 py-24 md:px-8 md:py-32">
      <SectionTitle eyebrow="Como funciona" title={<>Em 3 passos sua moto <span className="text-gps">tá protegida</span></>} />
      <div className="relative">
        {/* linha animada */}
        <div className="absolute left-[10%] right-[10%] top-8 hidden h-[2px] bg-white/10 md:block">
          <div ref={line} className="h-full origin-left bg-gradient-to-r from-accent via-gps to-gps shadow-[0_0_12px_#3dff8f]" />
        </div>
        <div className="absolute bottom-8 left-8 top-8 w-[2px] bg-white/10 md:hidden">
          <div ref={lineV} className="h-full w-full origin-top bg-gradient-to-b from-accent to-gps shadow-[0_0_12px_#3dff8f]" />
        </div>
        <ol className="relative grid gap-10 md:grid-cols-3 md:gap-8">
          {STEPS.map((s, i) => (
            <li key={s.title} data-reveal className="flex gap-5 md:flex-col md:items-center md:text-center">
              <span className="relative z-10 grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-gps/40 bg-ink text-gps shadow-[0_0_30px_-8px_#3dff8f]">
                {s.icon}
                <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-accent text-xs font-black text-black">
                  {i + 1}
                </span>
              </span>
              <div>
                <h3 className="font-display text-3xl uppercase md:mt-6 md:text-4xl">{s.title}</h3>
                <p className="mt-2 max-w-xs text-sm text-muted md:mx-auto">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div data-reveal className="mt-14 flex justify-center">
        <WhatsAppButton size="lg">Começar agora</WhatsAppButton>
      </div>
    </Reveal>
  );
}
