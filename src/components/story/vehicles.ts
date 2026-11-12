/**
 * Configuração de cada storytelling 3D (moto, carro, utilitário, pesados).
 * Textos, hotspots, CTAs e os parâmetros da cena ficam aqui.
 */
import type { StageCopy } from "./storyContent";

export type VehicleId = "moto" | "carro" | "utilitario" | "pesados";
type V3 = [number, number, number];

export interface Hotspot {
  label: string;
  /** posição relativa ao rastreador */
  pos: V3;
  side: "left" | "right";
}

export interface VehicleStoryConfig {
  id: VehicleId;
  /** id da <section> (âncora) */
  sectionId: string;
  /** próxima âncora do link "Pular história" */
  skipTo: string;
  /** "Moto", "Carro"… (painel do app) */
  label: string;
  /** "sua moto", "seu carro"… */
  yours: string;
  stageLabels: string[];
  stages: StageCopy[];
  hotspots: Hotspot[];
  alertText: string;
  lockLabel: string;
  lockedLabel: string;
  cta: { hero: string; final: string; message: string };
  scene: {
    /** escala do enquadramento em relação à moto (1 = moto) */
    k: number;
    /** altura do ponto para onde a câmera olha */
    lookY: number;
    /** altura do veículo (sombras de contato) */
    height: number;
    tracker: {
      /** onde o rastreador encaixa (coordenadas do veículo) */
      pos: V3;
      /** tamanho visual do rastreador */
      scale: number;
      /** distância da câmera no close do raio-X */
      closeK: number;
    };
    theft:
      | { mode: "ride" }
      | {
          mode: "drive";
          /** x da porta onde a silhueta para */
          doorX: number;
          /** z do lado de fora da porta */
          outZ: number;
          /** posição sentada (hips) — y relativo ao chão menos a altura do quadril da silhueta */
          seat: V3;
          walkFrom: number;
        };
    /** "empinada" na arrancada (rad) */
    launchPitch: number;
    trailWidth: number;
  };
}

const HOTSPOT_LAYOUT: Pick<Hotspot, "pos" | "side">[] = [
  { pos: [-0.34, 0.3, 0.12], side: "left" },
  { pos: [0.3, 0.32, 0.12], side: "right" },
  { pos: [-0.36, -0.2, 0.12], side: "left" },
  { pos: [0.32, -0.22, 0.12], side: "right" },
];
const hotspots = (labels: string[]): Hotspot[] => labels.map((label, i) => ({ label, ...HOTSPOT_LAYOUT[i] }));

export const VEHICLE_STORIES: Record<VehicleId, VehicleStoryConfig> = {
  moto: {
    id: "moto",
    sectionId: "topo",
    skipTo: "#veiculos",
    label: "Moto",
    yours: "sua moto",
    stageLabels: ["Sua moto", "O rastreador", "O roubo", "Localizada", "Recuperada"],
    stages: [
      {
        eyebrow: "Rastreador veicular • Manaus/AM",
        title: "Sua moto. Seu trabalho. Seu sustento.",
        text: "Proteja quem te leva todo dia. Rastreamento 24h pelo app, bloqueio à distância e ativação grátis.",
        tone: "accent",
      },
      {
        eyebrow: "02 — Instalação",
        title: "Onde o rastreador fica",
        text: "Instalação discreta e profissional, num ponto escondido da sua moto. Sem fio aparente, sem adesivo, sem pista. O ladrão não encontra.",
        tone: "gps",
      },
      {
        eyebrow: "03 — 02:47 da manhã",
        title: "O roubo",
        text: "Em Manaus, uma moto é roubada a cada poucos minutos. Mas a sua não some.",
        tone: "danger",
      },
      {
        eyebrow: "04 — Localizada",
        title: "Achou. Em tempo real.",
        text: "Você vê em tempo real pelo app e pode bloquear à distância.",
        tone: "gps",
      },
      {
        eyebrow: "05 — Recuperada",
        title: "Sua moto de volta pra casa.",
        text: "Com a localização na mão, você age rápido e aciona as autoridades. Proteção de verdade para quem vive da moto.",
        tone: "gps",
      },
    ],
    hotspots: hotspots(["Instalação escondida", "Antena GPS + GSM", "Ligado à bateria", "Bloqueio remoto (opcional)"]),
    alertText: "⚠️ Alerta: sua moto saiu da área segura",
    lockLabel: "Bloquear moto",
    lockedLabel: "🔒 Moto bloqueada",
    cta: { hero: "Proteger minha moto", final: "Quero rastrear minha moto", message: "Olá! Quero rastrear minha moto com a Moto Bacana." },
    scene: {
      k: 1,
      lookY: 0.62,
      height: 1.3,
      tracker: { pos: [-0.2, 0.7, 0], scale: 1, closeK: 1 },
      theft: { mode: "ride" },
      launchPitch: 0.06,
      trailWidth: 1.6,
    },
  },

  carro: {
    id: "carro",
    sectionId: "historia-carro",
    skipTo: "#historia-utilitario",
    label: "Carro",
    yours: "seu carro",
    stageLabels: ["Seu carro", "O rastreador", "O roubo", "Localizado", "Recuperado"],
    stages: [
      {
        eyebrow: "Rastreador para carro • Manaus/AM",
        title: "Seu carro. Sua rotina. Sua família.",
        text: "Saiba onde o seu carro está a qualquer hora. Rastreamento 24h pelo app, bloqueio à distância e ativação grátis.",
        tone: "accent",
      },
      {
        eyebrow: "02 — Instalação",
        title: "Onde o rastreador fica",
        text: "Instalado escondido atrás do painel, por profissionais. Sem fio aparente, sem adesivo. Ninguém sabe que ele está lá.",
        tone: "gps",
      },
      {
        eyebrow: "03 — 23:12, rua escura",
        title: "O roubo",
        text: "Bastam alguns segundos para levarem um carro. Mas o seu não some.",
        tone: "danger",
      },
      {
        eyebrow: "04 — Localizado",
        title: "Achou. Em tempo real.",
        text: "Você acompanha o trajeto pelo app e pode bloquear o carro à distância.",
        tone: "gps",
      },
      {
        eyebrow: "05 — Recuperado",
        title: "Seu carro de volta pra casa.",
        text: "Com a localização na mão, você age rápido e aciona as autoridades. Tranquilidade pra você e pra sua família.",
        tone: "gps",
      },
    ],
    hotspots: hotspots(["Escondido no painel", "Antena GPS + GSM", "Ligado à bateria", "Bloqueio remoto (opcional)"]),
    alertText: "⚠️ Alerta: seu carro saiu da área segura",
    lockLabel: "Bloquear carro",
    lockedLabel: "🔒 Carro bloqueado",
    cta: { hero: "Proteger meu carro", final: "Quero rastrear meu carro", message: "Olá! Quero rastrear meu carro com a Moto Bacana." },
    scene: {
      k: 1.85,
      lookY: 0.72,
      height: 1.5,
      tracker: { pos: [0.72, 0.8, 0.25], scale: 1.6, closeK: 1.7 },
      theft: { mode: "drive", doorX: 0.2, outZ: 1.3, seat: [0.0, -0.32, 0.38], walkFrom: -5.5 },
      launchPitch: 0.025,
      trailWidth: 2.4,
    },
  },

  utilitario: {
    id: "utilitario",
    sectionId: "historia-utilitario",
    skipTo: "#historia-pesados",
    label: "Utilitário",
    yours: "seu utilitário",
    stageLabels: ["Seu utilitário", "O rastreador", "O roubo", "Localizado", "Recuperado"],
    stages: [
      {
        eyebrow: "Rastreador para utilitário • Manaus/AM",
        title: "Seu utilitário. Sua entrega. Seu negócio.",
        text: "Proteja o veículo que faz o seu dinheiro rodar. Rastreamento 24h pelo app, bloqueio à distância e ativação grátis.",
        tone: "accent",
      },
      {
        eyebrow: "02 — Instalação",
        title: "Onde o rastreador fica",
        text: "Instalação discreta atrás do painel, sem fio aparente e sem adesivo. Funciona com o furgão carregado ou vazio.",
        tone: "gps",
      },
      {
        eyebrow: "03 — 04:30, antes da primeira entrega",
        title: "O roubo",
        text: "Veículo de trabalho parado é alvo fácil. Mas o seu não some.",
        tone: "danger",
      },
      {
        eyebrow: "04 — Localizado",
        title: "Achou. Em tempo real.",
        text: "Você acompanha o trajeto pelo app e pode bloquear à distância.",
        tone: "gps",
      },
      {
        eyebrow: "05 — Recuperado",
        title: "De volta ao trabalho.",
        text: "Com a localização na mão, você age rápido e aciona as autoridades. Menos tempo parado, menos prejuízo.",
        tone: "gps",
      },
    ],
    hotspots: hotspots(["Escondido no painel", "Antena GPS + GSM", "Ligado à bateria", "Bloqueio remoto (opcional)"]),
    alertText: "⚠️ Alerta: seu utilitário saiu da área segura",
    lockLabel: "Bloquear veículo",
    lockedLabel: "🔒 Veículo bloqueado",
    cta: {
      hero: "Proteger meu utilitário",
      final: "Quero rastrear meu utilitário",
      message: "Olá! Quero rastrear meu utilitário com a Moto Bacana.",
    },
    scene: {
      k: 2.05,
      lookY: 0.85,
      height: 1.95,
      tracker: { pos: [1.15, 0.85, 0.25], scale: 1.75, closeK: 1.85 },
      theft: { mode: "drive", doorX: 1.0, outZ: 1.25, seat: [0.75, -0.12, 0.38], walkFrom: -5.5 },
      launchPitch: 0.02,
      trailWidth: 2.6,
    },
  },

  pesados: {
    id: "pesados",
    sectionId: "historia-pesados",
    skipTo: "#funcionalidades",
    label: "Caminhão",
    yours: "seu caminhão",
    stageLabels: ["Seu caminhão", "O rastreador", "O roubo", "Localizado", "Recuperado"],
    stages: [
      {
        eyebrow: "Rastreador para pesados • Manaus/AM",
        title: "Seu caminhão. Sua carga. Seu frete.",
        text: "Acompanhe o caminhão em cada viagem. Rastreamento 24h pelo app e bloqueio à distância.",
        tone: "accent",
      },
      {
        eyebrow: "02 — Instalação",
        title: "Onde o rastreador fica",
        text: "Instalado escondido na cabine, por profissionais. Sem fio aparente, sem adesivo. Ninguém sabe que ele está lá.",
        tone: "gps",
      },
      {
        eyebrow: "03 — 01:15, no pátio",
        title: "O roubo",
        text: "Caminhão parado à noite é alvo. Mas o seu não some.",
        tone: "danger",
      },
      {
        eyebrow: "04 — Localizado",
        title: "Achou. Em tempo real.",
        text: "Você vê o trajeto pelo app e pode bloquear à distância.",
        tone: "gps",
      },
      {
        eyebrow: "05 — Recuperado",
        title: "Seu caminhão de volta na estrada.",
        text: "Com a localização na mão, você age rápido e aciona as autoridades. Proteção para o veículo e para o seu negócio.",
        tone: "gps",
      },
    ],
    hotspots: hotspots(["Escondido na cabine", "Antena GPS + GSM", "Ligado à bateria", "Bloqueio remoto (opcional)"]),
    alertText: "⚠️ Alerta: seu caminhão saiu da área segura",
    lockLabel: "Bloquear caminhão",
    lockedLabel: "🔒 Caminhão bloqueado",
    cta: {
      hero: "Proteger meu caminhão",
      final: "Quero rastrear meu caminhão",
      message: "Olá! Quero rastrear meu caminhão com a Moto Bacana.",
    },
    scene: {
      k: 3.3,
      lookY: 1.35,
      height: 3.4,
      tracker: { pos: [3.35, 1.72, 0.45], scale: 2.6, closeK: 2.7 },
      theft: { mode: "drive", doorX: 2.95, outZ: 1.75, seat: [2.8, 1.1, 0.55], walkFrom: -6.5 },
      launchPitch: 0.012,
      trailWidth: 4,
    },
  },
};
