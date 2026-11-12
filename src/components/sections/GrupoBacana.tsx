import Reveal from "@/components/ui/Reveal";
import { InstagramIcon, MotoIcon } from "@/components/ui/Icons";
import { SITE } from "@/config/site";

export default function GrupoBacana() {
  return (
    <Reveal as="section" className="mx-auto max-w-7xl px-4 pb-24 md:px-8 md:pb-32">
      <div data-reveal className="relative overflow-hidden rounded-3xl border border-line bg-graphite p-8 md:p-14">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-accent/15 blur-3xl" />
        <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent">Grupo Bacana • Manaus</p>
            <h2 className="font-display text-5xl uppercase md:text-6xl">Da mesma galera do aluguel de motos</h2>
            <p className="mt-4 max-w-2xl text-muted">
              O Grupo Bacana também trabalha com <b className="text-white">aluguel de motos</b> em Manaus. A gente vive o dia a dia de
              quem roda na cidade — e sabe o quanto a moto é importante pro seu sustento.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row md:flex-col">
            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f58529] via-[#dd2a7b] to-[#8134af] px-6 font-bold text-white transition hover:brightness-110"
            >
              <InstagramIcon size={20} /> @{SITE.instagram}
            </a>
            <span className="inline-flex items-center justify-center gap-2 text-sm text-muted">
              <MotoIcon size={18} /> Aluguel de motos
            </span>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
