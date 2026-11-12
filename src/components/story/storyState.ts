"use client";
import { createContext, useContext } from "react";
import type { VehicleStoryConfig } from "./vehicles";

/**
 * Estado mutável de UMA seção de storytelling, compartilhado entre o scroll (DOM)
 * e a cena 3D (useFrame) — sem re-render do React. Cada seção tem o seu.
 */
export interface StoryState {
  /** progresso bruto vindo do ScrollTrigger */
  target: number;
  /** progresso suavizado (atualizado a cada frame pela cena) */
  p: number;
  /** labels (DOM) dos hotspots do rastreador — posicionados a cada frame pela cena 3D */
  hotspotEls: (HTMLDivElement | null)[];
}

export const createStoryState = (): StoryState => ({ target: 0, p: 0, hotspotEls: [] });

export const StoryContext = createContext<{ story: StoryState; vehicle: VehicleStoryConfig } | null>(null);

function useCtx() {
  const c = useContext(StoryContext);
  if (!c) throw new Error("StoryContext ausente");
  return c;
}
export const useStory = () => useCtx().story;
export const useVehicle = () => useCtx().vehicle;
