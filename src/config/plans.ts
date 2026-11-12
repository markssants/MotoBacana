/**
 * ============================================================
 *  PLANOS E PREÇOS — edite valores aqui. Tudo na página lê deste arquivo.
 * ============================================================
 */

export type VehicleId = "moto" | "carro" | "utilitario" | "pesados";

export interface PlanPrice {
  /** Valor mensal em reais (número). `null` = plano indisponível para este veículo. */
  monthly: number | null;
  /** Exibe "a partir de" antes do preço. */
  fromPrefix?: boolean;
  /** Selo "Mais escolhido". */
  highlight?: boolean;
}

export interface VehiclePlans {
  id: VehicleId;
  label: string;
  /** Usado na mensagem do WhatsApp: "Quero contratar o Plano X para ___". */
  messageObject: string;
  short: string;
  activation: { price: number; free: boolean; originalPrice?: number };
  bacana: PlanPrice;
  bacanaPlus: PlanPrice;
}

export const ACTIVATION_ORIGINAL_PRICE = 150;

export const VEHICLES: VehiclePlans[] = [
  {
    id: "moto",
    label: "Moto",
    messageObject: "minha moto",
    short: "Motos de todas as cilindradas, scooters e motos de trabalho.",
    activation: { price: 0, free: true, originalPrice: ACTIVATION_ORIGINAL_PRICE },
    bacana: { monthly: 59, fromPrefix: true },
    bacanaPlus: { monthly: 74, fromPrefix: true, highlight: true },
  },
  {
    id: "carro",
    label: "Carro",
    messageObject: "meu carro",
    short: "Hatch, sedã, SUV — proteção para o carro da família ou de app.",
    activation: { price: 0, free: true, originalPrice: ACTIVATION_ORIGINAL_PRICE },
    bacana: { monthly: 64 },
    bacanaPlus: { monthly: 79 },
  },
  {
    id: "utilitario",
    label: "Utilitário",
    messageObject: "meu utilitário",
    short: "Pick-ups, vans e furgões de entrega e serviço.",
    activation: { price: 0, free: true, originalPrice: ACTIVATION_ORIGINAL_PRICE },
    bacana: { monthly: 74 },
    bacanaPlus: { monthly: 94 },
  },
  {
    id: "pesados",
    label: "Pesados",
    messageObject: "meu veículo pesado",
    short: "Caminhões, ônibus e máquinas — controle da frota.",
    activation: { price: 250, free: false },
    bacana: { monthly: 79 },
    bacanaPlus: { monthly: null },
  },
];

export const PLAN_FEATURES = {
  bacana: [
    "Rastreamento 24h pelo app",
    "Histórico de rotas e alertas",
    "Bloqueio remoto (opcional)",
    "Suporte técnico",
    "App Android, iOS e plataforma web",
  ],
  bacanaPlus: [
    "Tudo do Plano Bacana",
    "Assistência Veicular 24h",
    "Socorro mecânico",
    "Troca de pneu",
    "Chaveiro emergencial",
    "Pane seca",
  ],
};

export function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function planMessage(planName: string, v: VehiclePlans): string {
  return `Olá! Quero contratar o ${planName} para ${v.messageObject}.`;
}
