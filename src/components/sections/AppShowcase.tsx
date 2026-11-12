"use client";
import { useEffect, useRef, useState } from "react";
import Reveal from "@/components/ui/Reveal";
import SectionTitle from "@/components/ui/SectionTitle";
import TrackingMapLazy from "@/components/story/TrackingMapLazy";
import { GlobeIcon, PhoneIcon } from "@/components/ui/Icons";
import { SITE } from "@/config/site";
import { prefersReducedMotion } from "@/lib/device";

export default function AppShowcase() {
  const phone = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(prefersReducedMotion());
    const el = phone.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (e.isIntersecting) setMounted(true);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Reveal as="section" id="app" className="relative overflow-hidden border-y border-white/5 bg-graphite/40">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 py-24 md:grid-cols-2 md:px-8 md:py-32">
        <div>
          <SectionTitle
            eyebrow={`App ${SITE.appName}`}
            title={<>Sua moto <span className="text-gps">no seu bolso</span></>}
            subtitle="Localização em tempo real, histórico de rotas, alertas e bloqueio remoto — tudo num app simples. Também dá pra acessar pelo computador."
          />
          <div data-reveal className="flex flex-wrap gap-3">
            <a href={SITE.links.android} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/15 px-5 text-sm font-semibold hover:border-gps hover:text-gps">
              <PhoneIcon size={18} /> App Android
            </a>
            <a href={SITE.links.ios} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/15 px-5 text-sm font-semibold hover:border-gps hover:text-gps">
              <PhoneIcon size={18} /> App iOS
            </a>
            <a href={SITE.links.web} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/15 px-5 text-sm font-semibold hover:border-gps hover:text-gps">
              <GlobeIcon size={18} /> Plataforma Web
            </a>
          </div>
        </div>

        <div data-reveal className="relative mx-auto w-full max-w-[330px]">
          <div className="absolute -inset-10 rounded-full bg-gps/10 blur-3xl" />
          {/* mockup de celular */}
          <div ref={phone} className="relative aspect-[9/19] rounded-[3rem] border border-white/15 bg-[#0d0d10] p-3 shadow-[0_40px_120px_-30px_rgba(61,255,143,0.35)]">
            <div className="absolute left-1/2 top-5 z-20 h-6 w-24 -translate-x-1/2 rounded-full bg-black" />
            <div className="relative h-full w-full overflow-hidden rounded-[2.3rem] bg-[#0b0d10]">
              <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent px-6 pb-6 pt-3 text-[10px] font-semibold text-white/80">
                <span>9:41</span>
                <span className="mt-6 text-xs font-bold tracking-wide">{SITE.appName}</span>
                <span>5G</span>
              </div>
              {mounted && <TrackingMapLazy active={visible} variant="phone" loop instant={reduced} duration={5500} />}
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
