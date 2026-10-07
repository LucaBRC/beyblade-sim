// claude---(painel-b)
// O mapa controle nomeado → chaves arcade, num arquivo só (as regras de dano vão mudar: é aqui que se mexe). Cada controle tem
// posições nomeadas (Curta · Normal · Longa...) e, em cada uma, o valor de cada chave dele (SI, dentro da faixa de data/arcade.ts).
// O slider anda numa escala de posição (0 = 1ª posição, 1 = 2ª...), contínua: entre duas posições, cada chave vai em linha reta.
// A 1ª chave é a principal: o valor atual do controle sai dela (precisa ser monótona ao longo das posições). Puro.

export interface Posicao { readonly nome: string; /** um valor por chave do controle, na ordem de `chaves` */ readonly valores: readonly number[] }

export interface Controle {
  readonly id: string;
  readonly nome: string;
  readonly chaves: readonly string[];
  readonly posicoes: readonly Posicao[];
  /** a linha "o que muda", em linguagem de jogador */
  readonly muda: string;
}

export const CONTROLES: readonly Controle[] = [
  { id: 'duracao', nome: 'Duração da batalha', chaves: ['arcade.giro.ar', 'arcade.vida.hp'],
    posicoes: [
      { nome: 'Curta', valores: [1, 1] }, { nome: 'Normal', valores: [0.6, 1] }, { nome: 'Longa', valores: [0.4, 1.5] }, { nome: 'Maratona', valores: [0.2, 3] }
    ],
    muda: 'Quanto tempo os beys ficam girando: o ar freia menos e a barra de vida (HP) rende mais. Mais longa = mais chance de a stamina ganhar.' },
  // claude---(opcoes-j) Normal = 45 N, o padrão do tuning (a etiqueta dizia 75, o padrão de antes do modo Arcade)
  { id: 'forca', nome: 'Força das batidas', chaves: ['arcade.choque.forca'],
    posicoes: [{ nome: 'Macia', valores: [40] }, { nome: 'Normal', valores: [45] }, { nome: 'Forte', valores: [100] }, { nome: 'Brutal', valores: [125] }],
    muda: 'O teto da força do choque entre os dois beys. Mais forte: o 1º choque joga longe e há mais ring-out cedo; mais macia, as batidas só empurram.' },
  { id: 'dano', nome: 'Dano por batida', chaves: ['arcade.dano.escalaDano', 'arcade.dano.tetoDano'],
    posicoes: [
      { nome: 'Sem extra', valores: [0, 0.1] }, { nome: 'Leve', valores: [250, 0.15] }, { nome: 'Normal', valores: [500, 0.2] },
      { nome: 'Pesado', valores: [1000, 0.25] }, { nome: 'Brutal', valores: [2000, 0.3] }
    ],
    muda:
      'Quanto giro o ataque tira de quem apanha, além da perda física da batida. Mais dano: o ataque decide rápido e a defesa sofre; sem extra, só a física.' },
  { id: 'gasto', nome: 'Gasto de giro', chaves: ['arcade.giro.ponta', 'arcade.giro.pancada'],
    posicoes: [
      { nome: 'Mínimo', valores: [0.2, 0.2] }, { nome: 'Econômico', valores: [0.4, 0.4] }, { nome: 'Normal', valores: [0.6, 0.6] },
      { nome: 'Real', valores: [1, 1] }
    ],
    muda: 'Quanto giro a ponta no chão e as pancadas gastam. Menos gasto: as pontas de ataque (RF, R2F) e as batidas não matam o bey cedo.' },
  // claude---(opcoes-j) só a atração, com as mesmas posições de antes; a firmeza ficou só na linha própria do Em teste (o dono, 58a1e18)
  { id: 'ringout', nome: 'Facilidade de ring-out', chaves: ['arcade.atracao.forca'],
    posicoes: [
      { nome: 'Muito fácil', valores: [0.05] }, { nome: 'Fácil', valores: [0.03] }, { nome: 'Normal', valores: [0.02] }, { nome: 'Difícil', valores: [0] }
    ],
    muda: 'Quanto um bey é puxado para o outro. Mais atração: mais choques e mais ring-out; sem ela, cada um anda sozinho. A firmeza fica no Em teste.' },
  { id: 'cambaleio', nome: 'Cambaleio', chaves: ['arcade.estabilidade.amortecimento'],
    posicoes: [{ nome: 'Natural', valores: [0] }, { nome: 'Leve', valores: [30] }, { nome: 'Firme', valores: [100] }, { nome: 'Travado', valores: [300] }],
    muda: 'O tremor rápido do eixo da ponta plana. Natural: os Pegasus tremem; Firme: o eixo acompanha o giro. Não muda o giro nem a inclinação média.' },
  { id: 'velocidade', nome: 'Velocidade do jogo', chaves: ['arcade.jogo.velocidade'],
    posicoes: [{ nome: 'Tempo real', valores: [1] }, { nome: 'Ágil', valores: [1.25] }, { nome: 'Turbo', valores: [1.5] }],
    muda: 'O ritmo da tela: tudo mais rápido por igual (movimento, giro, batidas). Não muda a física; o replay roda sempre em tempo real.' },
];

/** Escala do slider: de 0 até a última posição. */
export const maxX = (c: Controle): number => c.posicoes.length - 1;

/** Os valores de todas as chaves do controle na posição `x` (linha reta entre posições vizinhas; nas posições, o valor exato). */
export function valoresEm(c: Controle, x: number): number[] {
  const n = maxX(c), xc = Math.min(n, Math.max(0, x));
  const i = Math.min(n - 1, Math.floor(xc)), f = xc - i;
  const a = c.posicoes[i]!.valores, b = c.posicoes[i + 1]!.valores;
  if (f === 0) return [...a];
  if (xc >= n) return [...b];
  return a.map((v, k) => v + f * (b[k]! - v));
}

/** A posição do slider que a chave principal indica (a mais próxima, se estiver fora do trecho coberto). */
export function posicaoDe(c: Controle, principal: number): number {
  let melhor = 0, dist = Infinity;
  for (let i = 0; i < maxX(c); i++) {
    const a = c.posicoes[i]!.valores[0]!, b = c.posicoes[i + 1]!.valores[0]!;
    const lo = Math.min(a, b), hi = Math.max(a, b);
    if (principal >= lo && principal <= hi) return a === b ? i : i + (principal - a) / (b - a);
    for (const [p, x] of [[a, i], [b, i + 1]] as const) if (Math.abs(principal - p) < dist) { dist = Math.abs(principal - p); melhor = x; }
  }
  return melhor;
}

/** Nome da posição nomeada mais próxima de `x`. */
export const nomeEm = (c: Controle, x: number): string => c.posicoes[Math.round(Math.min(maxX(c), Math.max(0, x)))]!.nome;

/** 'total': todas as chaves do controle estão desligadas no modo; 'parcial': só algumas; null: todas valem. */
export function travado(c: Controle, desligados: ReadonlySet<string>): 'total' | 'parcial' | null {
  const off = c.chaves.filter((k) => desligados.has(k)).length;
  return off === 0 ? null : off === c.chaves.length ? 'total' : 'parcial';
}
