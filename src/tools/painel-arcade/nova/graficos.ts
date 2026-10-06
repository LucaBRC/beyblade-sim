// claude---(janela-j)
// O gráfico de cada ajuste do Ajuste fino (mockup C): o que o valor faz, nas ESTIMATIVAS de estimativas.ts (as mesmas contas do texto "~17 s";
// nada medido de novo), com a marca do padrão do preset e a do valor de agora. A curva é uma amostra de 48 pontos; o eixo de baixo é a posição
// do slider (controles de posições nomeadas) ou o valor em unidade de jogo. Puro: o desenho está em grafico-svg.ts.
import type { Controle } from '../controles-nomeados.ts';
import { posicaoDe, valoresEm } from '../controles-nomeados.ts';
import { CAMBALEIO_POR_AMORTECIMENTO, INCLINACAO_POR_FIRMEZA, RINGOUT_POR_FORCA, duracaoEstimada, num, tabela } from '../estimativas.ts';
import type { Valores } from '../estimativas.ts';

export interface Grafico {
  readonly eixoY: string;
  readonly eixoX: string;
  /** o aviso sob o gráfico: estimativa do jogo, ou o trecho que só foi medido até certo ponto */
  readonly nota: string;
  readonly dom: readonly [number, number];
  readonly pontos: readonly (readonly [number, number])[];
  readonly xAtual: number; readonly xPadrao: number; readonly yAtual: number; readonly yPadrao: number;
  readonly fmt: (y: number) => string;
  readonly ticks: readonly (readonly [number, string])[];
  /** só a curva até aqui foi medida; depois dele, tracejada */
  readonly medidoAte?: number;
  readonly mexe: string;
}

const MEXE: Readonly<Record<string, string>> = {
  duracao: 'resistência do ar (giro) e Vida (HP)', forca: 'força das batidas (N)', dano: 'dano extra por batida e limite do dano extra',
  gasto: 'atrito da ponta e perda por pancada', ringout: 'firmeza do bey e atração entre os beys', cambaleio: 'eixo firme (amortecimento)',
  velocidade: 'velocidade do jogo',
};
const ESTIMATIVA = 'estimativa do jogo, não medida';
const seg = (y: number): string => `${num(y, 0)} s`;
const PONTOS = 48;

interface Receita {
  eixoY: string; eixoX: string; nota: string; dom: [number, number]; f: (x: number) => number; fmt: (y: number) => string;
  ticks: [number, string][]; xAtual: number; xPadrao: number; medidoAte?: number;
}

/** O gráfico do controle com os valores de agora e os do padrão do preset; `desligados`: o modo não tem vida ou dano (fator 1). */
export function graficoDe(c: Controle, v: Valores, padroes: Valores, desligados: ReadonlySet<string> = new Set()): Grafico {
  const g = (k: string): number => v[k] ?? 0, p = (k: string): number => padroes[k] ?? v[k] ?? 0, k0 = c.chaves[0]!;
  const porPosicao = (): Receita => ({
    eixoY: 'batalha na tela (s)', eixoX: 'posição do ajuste', nota: ESTIMATIVA, dom: [0, c.posicoes.length - 1], fmt: seg,
    f: (x) => {
      const w = { ...v };
      valoresEm(c, x).forEach((n, i) => { w[c.chaves[i]!] = n; });
      return duracaoEstimada(w, desligados.has('arcade.vida.hp'), desligados.has('arcade.dano.escalaDano'));
    },
    ticks: c.posicoes.map((q, i) => [i, q.nome]), xAtual: posicaoDe(c, g(k0)), xPadrao: posicaoDe(c, p(k0)),
  });
  const direto = (chave: string, dom: [number, number], f: (x: number) => number, r: Partial<Receita>): Receita => ({
    eixoY: '', eixoX: '', nota: ESTIMATIVA, dom, f, fmt: seg, ticks: [], xAtual: g(chave), xPadrao: p(chave), ...r,
  });
  const receitas: Record<string, () => Receita> = {
    duracao: porPosicao, dano: porPosicao, gasto: porPosicao,
    forca: () => direto('arcade.choque.forca', [40, 125], (x) => tabela(RINGOUT_POR_FORCA, x),
      {
        eixoY: 'ring-out no 1º choque (%)', eixoX: 'força em N', fmt: (y) => `${num(y, 0)}%`,
        ticks: [[40, '40 N'], [75, '75'], [100, '100'], [125, '125 N']],
      }),
    ringout: () => direto('arcade.estabilidade.firmeza', [0, 6], (x) => tabela(INCLINACAO_POR_FIRMEZA, x), {
      eixoY: 'inclinação do bey (°)', eixoX: 'firmeza (1/s)', nota: 'medido só até 3 (o resto, tracejado)', fmt: (y) => `${num(y, 1)}°`,
      ticks: [[0, '0'], [3, '3'], [6, '6 /s']], medidoAte: 3,
    }),
    cambaleio: () => direto('arcade.estabilidade.amortecimento', [0, 300], (x) => tabela(CAMBALEIO_POR_AMORTECIMENTO, x),
      { eixoY: 'cambaleio do eixo (°)', eixoX: 'eixo firme (1/s)', fmt: (y) => `${num(y, 2)}°`, ticks: [[0, '0'], [100, '100'], [300, '300 /s']] }),
    velocidade: () => direto('arcade.jogo.velocidade', [1, 1.5], (x) => duracaoEstimada({ ...v, 'arcade.jogo.velocidade': x }),
      { eixoY: 'batalha na tela (s)', eixoX: 'velocidade do jogo (×)', ticks: [[1, '1×'], [1.25, '1,25'], [1.5, '1,5×']] }),
  };
  const r = (receitas[c.id] ?? porPosicao)();
  const [a, b] = r.dom, prende = (x: number): number => Math.min(b, Math.max(a, x));
  const pontos = Array.from({ length: PONTOS + 1 }, (_, i) => { const x = a + ((b - a) * i) / PONTOS; return [x, r.f(x)] as const; });
  const xAtual = prende(r.xAtual), xPadrao = prende(r.xPadrao);
  return {
    eixoY: r.eixoY, eixoX: r.eixoX, nota: r.nota, dom: r.dom, pontos, xAtual, xPadrao, yAtual: r.f(xAtual), yPadrao: r.f(xPadrao), fmt: r.fmt, ticks: r.ticks,
    ...(r.medidoAte === undefined ? {} : { medidoAte: r.medidoAte }), mexe: MEXE[c.id] ?? '',
  };
}
