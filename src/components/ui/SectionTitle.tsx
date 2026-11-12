export default function SectionTitle({
  eyebrow,
  title,
  subtitle,
  center = false,
}: {
  eyebrow: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  center?: boolean;
}) {
  return (
    <div className={`mb-10 md:mb-14 ${center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}`}>
      <p data-reveal className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gps">
        <span className="h-px w-6 bg-gps" />
        {eyebrow}
      </p>
      <h2 data-reveal className="font-display text-5xl uppercase md:text-7xl">
        {title}
      </h2>
      {subtitle && (
        <p data-reveal className="mt-4 text-base text-muted md:text-lg">
          {subtitle}
        </p>
      )}
    </div>
  );
}
