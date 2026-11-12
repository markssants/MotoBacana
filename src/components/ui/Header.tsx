"use client";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import { whatsappLink } from "@/config/site";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? "border-b border-white/5 bg-ink/75 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-8">
        <a href="#topo" aria-label="Moto Bacana — início">
          <Logo />
        </a>
        <nav className="hidden items-center gap-8 text-sm text-white/70 md:flex">
          <a href="#veiculos" className="hover:text-white">Veículos</a>
          <a href="#funcionalidades" className="hover:text-white">Funcionalidades</a>
          <a href="#planos" className="hover:text-white">Planos</a>
          <a href="#faq" className="hover:text-white">Dúvidas</a>
        </nav>
        <a
          href={whatsappLink("Olá! Quero contratar o rastreador Moto Bacana.")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center rounded-lg bg-accent px-4 text-sm font-bold text-black transition hover:bg-[#ffc933] active:scale-95"
        >
          Contratar
        </a>
      </div>
    </header>
  );
}
