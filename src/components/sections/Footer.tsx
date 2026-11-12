import Logo from "@/components/ui/Logo";
import { GlobeIcon, InstagramIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { SITE, whatsappLink } from "@/config/site";

export default function Footer() {
  const a = SITE.address;
  return (
    <footer className="border-t border-white/5 bg-graphite/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 md:grid-cols-4 md:px-8">
        <div className="md:col-span-1">
          <Logo className="text-3xl" />
          <p className="mt-3 text-sm text-muted">Rastreamento veicular para moto, carro, utilitário e pesados em Manaus/AM. Um negócio do Grupo Bacana.</p>
        </div>
        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-white/50">Contato</h3>
          <ul className="space-y-3 text-sm">
            <li>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-accent">
                <WhatsAppIcon size={18} className="text-whatsapp" /> {SITE.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE.email}`} className="flex items-center gap-2 break-all hover:text-accent">
                <MailIcon size={18} /> {SITE.email}
              </a>
            </li>
            <li>
              <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-accent">
                <InstagramIcon size={18} /> @{SITE.instagram}
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-white/50">Endereço</h3>
          <address className="flex gap-2 text-sm not-italic text-white/80">
            <PinIcon size={18} className="mt-0.5 shrink-0" />
            <span>
              {a.street} – {a.district}
              <br />
              {a.city} – {a.state}, {a.zip}
            </span>
          </address>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${a.street}, ${a.district}, ${a.city} - ${a.state}, ${a.zip}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block text-sm text-accent hover:underline"
          >
            Ver no mapa →
          </a>
        </div>
        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-white/50">Acesse</h3>
          <ul className="space-y-3 text-sm">
            <li><a href={SITE.links.android} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-gps"><PhoneIcon size={18} /> App Android</a></li>
            <li><a href={SITE.links.ios} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-gps"><PhoneIcon size={18} /> App iOS</a></li>
            <li><a href={SITE.links.web} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-gps"><GlobeIcon size={18} /> Plataforma Web</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5 px-4 py-6 pb-24 text-center text-xs text-white/40 md:pb-6">
        © {new Date().getFullYear()} {SITE.legalName}. Todos os direitos reservados. O rastreador auxilia na localização do veículo e não substitui seguro.
      </div>
    </footer>
  );
}
