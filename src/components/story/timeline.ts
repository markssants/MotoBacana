/**
 * Linha do tempo do storytelling. `p` vai de 0 (topo da seção) a 1 (fim).
 * Cada etapa ocupa 1/5 do scroll. Ajuste os números aqui para mudar o ritmo.
 */

export const STAGE_COUNT = 5;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);
/** 0 antes de `a`, 1 depois de `b`, suave no meio. */
export const range = (p: number, a: number, b: number) => smooth(clamp((p - a) / (b - a)));
/** Sobe entre a→b e desce entre c→d. */
export const window4 = (p: number, a: number, b: number, c: number, d: number) =>
  range(p, a, b) * (1 - range(p, c, d));

export const stageOf = (p: number) => Math.min(STAGE_COUNT - 1, Math.floor(p * STAGE_COUNT));

// ---- Marcos da história (valores de p) ----
export const T = {
  xrayIn: [0.21, 0.27] as const,
  xrayOut: [0.37, 0.42] as const,
  trackerDrop: [0.25, 0.33] as const,
  hotspots: [0.29, 0.32, 0.37, 0.4] as const,
  nightIn: [0.4, 0.45] as const,
  nightOut: [0.8, 0.86] as const,
  thiefWalk: [0.42, 0.485] as const,
  rideOff: [0.495, 0.575] as const,
  alertAt: 0.5,
  alertOff: 0.6,
  mapIn: [0.585, 0.62] as const,
  mapOut: [0.8, 0.835] as const,
  mapActive: [0.615, 0.82] as const,
  returnIn: [0.83, 0.9] as const,
};

/** Quantidade de raio-X (0..1). */
export const xrayAt = (p: number) => window4(p, ...T.xrayIn, ...T.xrayOut);
/** Quanto de "noite" (0..1). */
export const nightAt = (p: number) => window4(p, ...T.nightIn, ...T.nightOut);
/** Opacidade do mapa. */
export const mapOpacityAt = (p: number) => window4(p, ...T.mapIn, ...T.mapOut);
