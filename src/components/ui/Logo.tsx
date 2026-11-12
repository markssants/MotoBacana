export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display text-2xl tracking-wide ${className}`}>
      <span className="relative inline-flex h-2.5 w-2.5">
        <span className="absolute inset-0 rounded-full bg-gps animate-pulse-ring" />
        <span className="relative h-2.5 w-2.5 rounded-full bg-gps" />
      </span>
      MOTO <span className="text-accent">BACANA</span>
    </span>
  );
}
