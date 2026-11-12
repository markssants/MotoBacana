import { whatsappLink } from "@/config/site";
import { WhatsAppIcon } from "./Icons";

type Variant = "accent" | "whatsapp" | "ghost";

const styles: Record<Variant, string> = {
  accent: "bg-accent text-black hover:bg-[#ffc933] glow-accent",
  whatsapp: "bg-whatsapp text-black hover:brightness-110",
  ghost: "border border-white/15 text-white hover:border-accent hover:text-accent",
};

const sizes = {
  sm: "h-10 px-4 text-sm",
  md: "h-12 px-6 text-base",
  lg: "h-14 px-7 text-lg md:h-16 md:px-10 md:text-xl",
};

export default function WhatsAppButton({
  children,
  message,
  variant = "accent",
  size = "md",
  className = "",
  icon = true,
}: {
  children: React.ReactNode;
  message?: string;
  variant?: Variant;
  size?: keyof typeof sizes;
  className?: string;
  icon?: boolean;
}) {
  return (
    <a
      href={whatsappLink(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2.5 rounded-xl font-bold transition-all duration-200 active:scale-[0.97] ${styles[variant]} ${sizes[size]} ${className}`}
    >
      {icon && <WhatsAppIcon size={size === "lg" ? 24 : 20} />}
      {children}
    </a>
  );
}
