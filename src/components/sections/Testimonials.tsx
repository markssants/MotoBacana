/**
 * DEPOIMENTOS — seção pronta, porém OCULTA.
 * Para ativar: preencha TESTIMONIALS com depoimentos REAIS (com autorização dos clientes)
 * e importe <Testimonials /> em src/app/page.tsx (está comentado lá).
 * A seção não renderiza nada enquanto a lista estiver vazia.
 */
import Reveal from "@/components/ui/Reveal";
import SectionTitle from "@/components/ui/SectionTitle";

type Testimonial = { name: string; neighborhood: string; vehicle: string; text: string };

export const TESTIMONIALS: Testimonial[] = [
  // { name: "Nome do cliente", neighborhood: "Bairro", vehicle: "Honda CG 160", text: "Depoimento real aqui." },
];

export default function Testimonials() {
  if (TESTIMONIALS.length === 0) return null;
  return (
    <Reveal as="section" id="depoimentos" className="mx-auto max-w-7xl px-4 py-24 md:px-8 md:py-32">
      <SectionTitle eyebrow="Quem usa, recomenda" title="Clientes Moto Bacana" />
      <div className="grid gap-4 md:grid-cols-3">
        {TESTIMONIALS.map((t) => (
          <figure key={t.name} data-reveal className="rounded-2xl border border-line bg-graphite p-6">
            <blockquote className="text-white/85">“{t.text}”</blockquote>
            <figcaption className="mt-4 text-sm text-muted">
              <b className="text-white">{t.name}</b> — {t.neighborhood} • {t.vehicle}
            </figcaption>
          </figure>
        ))}
      </div>
    </Reveal>
  );
}
