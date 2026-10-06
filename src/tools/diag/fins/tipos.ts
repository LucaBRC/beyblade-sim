// claude---(diag-fins)
// Tipos e constantes do diagnóstico de fins de partida (docs/superpowers/specs/2026-10-04-gameplay-v2-design.md §2–§4).
// Só leitura: nada aqui muda regra, dado ou comportamento do sim.

/** Os 4 beys de referência (§5 da spec): ataque, defesa, stamina, equilíbrio. */
export const REFERENCIA: readonly (readonly [string, string])[] = [
  ['ataque', 'storm-pegasus-105rf'],
  ['defesa', 'rock-leone-145wb'],
  ['stamina', 'flame-libra-t125es'],
  ['equilíbrio', 'dark-wolf-df145fs'],
];

/** Os 10 confrontos: 6 pares e 4 espelhos, pelo índice em REFERENCIA. */
export const CONFRONTOS: readonly (readonly [number, number])[] = [
  [0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3], [0, 0], [1, 1], [2, 2], [3, 3],
];

export const ESTADIOS = ['lab-padrao', 'bb10'] as const;

/** Evento de impacto: o par se solta quando passa tanto tempo sem contato (spec §2). */
export const FOLGA_EVENTO_S = 0.15;
/** Os primeiros ms de um evento contam como "impacto"; o resto dele, "contato contínuo". */
export const IMPACTO_MS = 10;
/** m/s: abaixo disto a aproximação normal conta como zerada (fim da fase de compressão). */
export const APROXIMACAO_ZERO = 0.01;
export const TETO_S = 75;

/** Onde o giro de um bey foi (rad/s somados na batalha; perda positiva, ganho negativo). Soma de todas = giro inicial − final. */
export const FONTES = [
  'impacto', 'continuo', 'roubo', 'ponta', 'outros', 'devolucaoPancada', 'devolucaoPonta', 'devolucaoHpSta', 'danoExtra', 'ar', 'eixo', 'comandos', 'residuo',
] as const;
export type Fonte = typeof FONTES[number];
export type Orcamento = Record<Fonte, number>;

export const ROTULO_FONTE: Readonly<Record<Fonte, string>> = {
  impacto: 'impacto bey × bey (1ºs ms do evento, bruto)',
  continuo: 'contato contínuo bey × bey (resto do evento, bruto)',
  roubo: 'roubo de giro (bey × bey, ganho)',
  ponta: 'ponta no piso (bruto)',
  outros: 'roda e parede (bruto)',
  devolucaoPancada: 'devolução da pancada (giroPancada, ATK/DEF)',
  devolucaoPonta: 'devolução da ponta (giroPonta)',
  devolucaoHpSta: 'devolução da ponta por hp e STA',
  danoExtra: 'dano extra do choque (arcade)',
  ar: 'ar (já com escala, hp e STA)',
  eixo: 'eixo: fluxo livre e firmeza (redistribuição)',
  comandos: 'comandos (especial)',
  residuo: 'resíduo não atribuído do solver',
};

export const novoOrcamento = (): Orcamento => Object.fromEntries(FONTES.map((f) => [f, 0])) as Orcamento;

/** Um evento de impacto bey × bey (contatos do par até FOLGA_EVENTO_S sem contato). */
export interface EventoImpacto {
  /** s do começo do evento e do último contato */
  t0: number; t1: number;
  /** impulso normal total do evento e só o da fase de compressão, N·s */
  J: number; Jcomp: number;
  /** velocidade de aproximação normal máxima na compressão, m/s: no ponto de contato (conta a rotação do contorno) e só dos centros */
  vAprox: number; vCentros: number;
  /** raio de cada bey ao centro do estádio no começo, m */
  raios: [number, number];
  /** giro perdido por cada lado no evento (bruto − roubo − devolução + dano extra), rad/s */
  perda: [number, number];
}

export type Causa = 'ring-out' | 'sleep-out' | 'tombo' | 'tempo-limite' | 'empate';

export interface Registro {
  confronto: string; estadio: string; semente: number; fisica: boolean;
  /** ids dos beys por lado (lado 0 = vermelho) */
  lados: [string, string];
  causa: Causa; tempo: number; vencedor: 0 | 1 | null;
  /** s do 1º evento bey × bey (null: nunca se tocaram) */
  primeiroChoque: number | null;
  /** os 3 últimos eventos antes do fim */
  cadeia: EventoImpacto[];
  /** ring-out: o corpo que saiu */
  saida?: {
    corpo: number; velocidade: number; velHoriz: number; J: number; desde: number; x: number; z: number; raio: number; anguloGraus: number;
    saidaIdx: number | null
  };
  /** tombo ou sleep-out: o corpo parado */
  parada?: { corpo: number; inclinacaoGraus: number; giro: number; giroFracao: number };
  /**
   * por lado: giro inicial e final (rad/s; o final com o sinal do lançamento, negativo se inverteu), orçamento por fonte e a economia do ar pelas regras (memo,
   * fora da soma)
   */
  lado: { inicial: number; final: number; fontes: Orcamento; arEconomizado: number }[];
  eventos: EventoImpacto[];
}
