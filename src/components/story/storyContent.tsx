/** Tipos e cores dos textos do storytelling. Os textos de cada veículo ficam em vehicles.ts. */
export type StageTone = "accent" | "gps" | "danger";

export interface StageCopy {
  eyebrow: string;
  title: string;
  text: string;
  tone: StageTone;
}

export const toneText: Record<StageTone, string> = {
  accent: "text-accent",
  gps: "text-gps",
  danger: "text-danger",
};
export const toneBg: Record<StageTone, string> = {
  accent: "bg-accent",
  gps: "bg-gps",
  danger: "bg-danger",
};
