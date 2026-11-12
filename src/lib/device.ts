"use client";
import { useEffect, useState } from "react";

export function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Heurística simples para aparelhos modestos (a maior parte do público vem do Instagram/celular). */
export function isLowEndDevice(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const smallScreen = window.innerWidth < 768;
  const fewCores = (nav.hardwareConcurrency ?? 8) <= 4;
  const lowMem = (nav.deviceMemory ?? 8) <= 4;
  return smallScreen || fewCores || lowMem;
}

export type StoryMode = "pending" | "3d" | "static";

/** Decide no cliente se a experiência 3D roda ou se mostramos a versão estática. */
export function useStoryMode(): { mode: StoryMode; lowQuality: boolean; reducedMotion: boolean } {
  const [state, setState] = useState<{ mode: StoryMode; lowQuality: boolean; reducedMotion: boolean }>({
    mode: "pending",
    lowQuality: false,
    reducedMotion: false,
  });
  useEffect(() => {
    const reduced = prefersReducedMotion();
    const gl = hasWebGL();
    setState({ mode: !gl || reduced ? "static" : "3d", lowQuality: isLowEndDevice(), reducedMotion: reduced });
  }, []);
  return state;
}
