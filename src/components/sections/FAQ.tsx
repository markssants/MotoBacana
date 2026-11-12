"use client";
import { useState } from "react";
import Reveal from "@/components/ui/Reveal";
import SectionTitle from "@/components/ui/SectionTitle";
import { ChevronDown } from "@/components/ui/Icons";
import { FAQ_ITEMS } from "@/config/faq";

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.filter((f) => !f.a.includes("[PREENCHER]")).map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return (
    <Reveal as="section" id="faq" className="mx-auto max-w-4xl px-4 py-24 md:px-8 md:py-32">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SectionTitle center eyebrow="Dúvidas" title="Perguntas frequentes" />
      <div className="divide-y divide-white/10 rounded-2xl border border-line bg-graphite">
        {FAQ_ITEMS.map((f, i) => {
          const isOpen = open === i;
          return (
            <div key={f.q} data-reveal>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`faq-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left text-base font-semibold transition-colors hover:text-accent md:px-7 md:text-lg"
              >
                {f.q}
                <ChevronDown className={`shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180 text-accent" : ""}`} />
              </button>
              <div
                id={`faq-${i}`}
                role="region"
                className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
              >
                <div className="overflow-hidden">
                  <p className="px-5 pb-6 text-muted md:px-7">{f.a}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Reveal>
  );
}
