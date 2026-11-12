/**
 * ============================================================
 *  CONFIGURAÇÃO CENTRAL — edite aqui contatos, links e textos-chave.
 * ============================================================
 */

/** Número do WhatsApp no formato internacional, só dígitos (55 + DDD + número). */
export const WHATSAPP_NUMBER = "5592981567731";

/** Mensagem padrão usada nos botões genéricos de WhatsApp. */
export const WHATSAPP_DEFAULT_MESSAGE =
  "Olá! Vim pelo site e quero proteger minha moto com o rastreador Moto Bacana.";

/** Gera o link wa.me com mensagem pré-preenchida. */
export function whatsappLink(message: string = WHATSAPP_DEFAULT_MESSAGE): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const SITE = {
  name: "Moto Bacana",
  legalName: "Moto Bacana — Grupo Bacana",
  url: "https://rastreiobacana.com.br", // URL final do site (usada no SEO / Open Graph)
  title: "Moto Bacana | Rastreador para moto em Manaus — Ativação grátis",
  description:
    "Rastreador veicular para moto, carro, utilitário e pesados em Manaus. Acompanhe em tempo real pelo app, bloqueie à distância e recupere seu veículo. Planos a partir de R$ 59/mês com ativação grátis.",
  phoneDisplay: "(92) 98156-7731",
  phoneE164: "+5592981567731",
  email: "contato@rastreiobacana.com.br",
  instagram: "grupobacana.manaus",
  instagramUrl: "https://www.instagram.com/grupobacana.manaus/",
  address: {
    street: "Av. Tefé, 266",
    district: "Cachoeirinha",
    city: "Manaus",
    state: "AM",
    zip: "69065-020",
    lat: -3.1222,
    lng: -60.0132,
  },
  links: {
    // TODO: troque pelos links reais das lojas.
    android: "https://play.google.com/store/search?q=Bacana%20Rastreio&c=apps",
    ios: "https://apps.apple.com/br/search?term=Bacana%20Rastreio",
    web: "https://sis.rastreiobacana.com.br",
  },
  appName: "Bacana Rastreio",
} as const;

/**
 * Modelo 3D da moto. Coloque um arquivo .glb em /public/models/moto.glb.
 * Se o arquivo não existir, a cena usa uma moto low-poly montada com primitivas.
 */
export const MOTO_MODEL = {
  /** Mude para true depois de colocar o arquivo em /public/models/moto.glb. */
  useGlb: false,
  url: "/models/moto.glb",
  /** Comprimento alvo (em unidades da cena) — o modelo é escalado automaticamente para caber. */
  targetLength: 2.1,
  /** Rotação extra (radianos) caso o seu .glb venha "de lado". A frente deve apontar para +X. */
  rotation: [0, 0, 0] as [number, number, number],
  /** Posição do rastreador (embaixo do banco) relativa ao centro da moto. Ajuste para o seu modelo. */
  trackerPosition: [-0.2, 0.7, 0.0] as [number, number, number],
  /** Cor da carenagem da moto 3D procedural (estilo CG 160 Fan). Ex.: vermelho "#b5121b", preto "#16171a", cinza "#6b6e75", azul "#1f3f8f". */
  color: "#b5121b",
};

/** Cores dos veículos 3D das outras seções de storytelling (carro, utilitário, caminhão). */
export const VEHICLE_COLORS = {
  carro: "#aeb3ba", // prata
  utilitario: "#eceef1", // branco
  pesadosCabine: "#eceef1", // cabine do caminhão
  pesadosBau: "#cfd3d9", // baú
};

/**
 * Tiles do mapa.
 * - CARTO Dark Matter (padrão desejado) passou a exigir chave gratuita:
 *   peça em https://carto.com/basemaps/apikey e defina NEXT_PUBLIC_CARTO_API_KEY.
 *   Sem a chave, os tiles da CARTO vêm com marca d'água "API KEY REQUIRED".
 * - Sem chave, usamos o mapa escuro da Esri (World Dark Gray), que não exige cadastro.
 * - NEXT_PUBLIC_MAP_TILES_URL sobrescreve tudo (qualquer provedor no formato {z}/{x}/{y}).
 */
const CARTO_KEY = process.env.NEXT_PUBLIC_CARTO_API_KEY;
const CUSTOM_TILES = process.env.NEXT_PUBLIC_MAP_TILES_URL;

const TILES = CUSTOM_TILES
  ? { url: CUSTOM_TILES, attribution: "&copy; OpenStreetMap contributors" }
  : CARTO_KEY
    ? {
        url: `https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png?api_key=${CARTO_KEY}`,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
      }
    : {
        url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
        attribution: "Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors",
      };

/** Centro do mapa (Manaus) e endereço exibido no painel da simulação. */
export const MAP_CONFIG = {
  center: [-3.119, -60.0217] as [number, number],
  zoom: 13,
  demoAddress: "Zona Centro-Sul, Manaus – AM (aprox.)",
  tiles: TILES.url,
  attribution: TILES.attribution,
  maxZoom: CARTO_KEY || CUSTOM_TILES ? 19 : 16,
};
