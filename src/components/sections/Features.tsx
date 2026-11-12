import Reveal from "@/components/ui/Reveal";
import SectionTitle from "@/components/ui/SectionTitle";
import { GpsIcon, HeadsetIcon, LockIcon, PhoneIcon, RouteIcon } from "@/components/ui/Icons";
import { SITE } from "@/config/site";

const FEATURES = [
  {
    icon: GpsIcon,
    title: "Rastreamento 24h pelo app",
    text: "Veja onde sua moto está a qualquer hora, direto no celular.",
    anim: "group-hover:[&_svg]:animate-[radar_2s_linear_infinite]",
  },
  {
    icon: RouteIcon,
    title: "Histórico de rotas e alertas",
    text: "Consulte trajetos, paradas e receba aviso quando algo sair do normal.",
    anim: "group-hover:[&_svg]:-translate-y-1",
  },
  {
    icon: LockIcon,
    title: "Bloqueio remoto (opcional)",
    text: "Impede a moto de funcionar com um toque no app.",
    anim: "group-hover:[&_svg]:scale-110",
  },
  {
    icon: HeadsetIcon,
    title: "Suporte técnico",
    text: "Equipe local em Manaus pra te ajudar quando precisar.",
    anim: "group-hover:[&_svg]:rotate-[-8deg]",
  },
  {
    icon: PhoneIcon,
    title: `App Android e iOS + web`,
    text: `App “${SITE.appName}” nas lojas e acesso também pela plataforma web.`,
    anim: "group-hover:[&_svg]:-rotate-12",
  },
];

export default function Features() {
  return (
    <Reveal as="section" id="funcionalidades" className="relative border-y border-white/5 bg-graphite/40">
      <div className="bg-grid bg-grid-fade pointer-events-none absolute inset-0 opacity-50" />
      <div className="relative mx-auto max-w-7xl px-4 py-24 md:px-8 md:py-32">
        <SectionTitle
          eyebrow="Funcionalidades"
          title={<>Tudo na <span className="text-gps text-glow-gps">palma da mão</span></>}
          subtitle="Tecnologia simples de usar, pensada pra quem não pode ficar sem a moto."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              data-reveal
              className={`group relative overflow-hidden rounded-2xl border border-line bg-ink/80 p-6 transition-colors hover:border-gps/50 ${
                i === 4 ? "sm:col-span-2 lg:col-span-1" : ""
              }`}
            >
              <span className={`relative mb-6 inline-grid h-14 w-14 place-items-center rounded-xl bg-gps/10 text-gps [&_svg]:transition-transform [&_svg]:duration-500 ${f.anim}`}>
                <span className="absolute inset-0 rounded-xl border border-gps/40 opacity-0 transition-opacity group-hover:opacity-100 group-hover:animate-pulse-ring" />
                <f.icon size={28} />
              </span>
              <h3 className="text-lg font-bold leading-snug">{f.title}</h3>
              <p className="mt-2 text-sm text-muted">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </Reveal>
  );
}
