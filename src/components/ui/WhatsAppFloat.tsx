import { whatsappLink } from "@/config/site";
import { WhatsAppIcon } from "./Icons";

export default function WhatsAppFloat() {
  return (
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp"
      className="group fixed bottom-4 right-4 z-[60] md:bottom-6 md:right-6"
    >
      <span className="absolute inset-0 rounded-full bg-whatsapp animate-pulse-ring" aria-hidden />
      <span className="relative grid h-14 w-14 place-items-center rounded-full bg-whatsapp text-black shadow-[0_10px_30px_-5px_rgba(37,211,102,0.6)] transition-transform group-hover:scale-110 md:h-16 md:w-16">
        <WhatsAppIcon size={30} />
      </span>
    </a>
  );
}
