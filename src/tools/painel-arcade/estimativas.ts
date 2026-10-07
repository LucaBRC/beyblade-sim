// claude---(painel-b)
// O valor de cada controle em unidade de jogo ("45 N", "dano ×1,2", "1,25× mais rápido") e as ESTIMATIVAS que a janela mostra
// (marcadas "estimativa" na tela): contas simples ancoradas nas medidas escritas em data/arcade.ts e data/tuning/arcade.ts.
// Nada aqui é medido de novo: a duração, por exemplo, parte de "rodada p50 14–16 s" (escalaDano 500, hp 1, giro 0,6). Puro.
import type { Controle } from './controles-nomeados.ts';

export type Valores = Readonly<Record<string, number>>;

/** Número com vírgula decimal e `casas` casas. */
export const num = (n: number, casas = 1): string => n.toFixed(casas).replace('.', ',');

/** Interpolação linear numa tabela [x, y] crescente em x; fora dela, o valor da ponta. */
export function tabela(pontos: readonly (readonly [number, number])[], x: number): number {
  const p0 = pontos[0]!, pn = pontos[pontos.length - 1]!;
  if (x <= p0[0]) return p0[1];
  if (x >= pn[0]) return pn[1];
  for (let i = 0; i < pontos.length - 1; i++) {
    const [xa, ya] = pontos[i]!, [xb, yb] = pontos[i + 1]!;
    if (x <= xb) return ya + ((x - xa) / (xb - xa)) * (yb - ya);
  }
  return pn[1];
}

// claude---(janela-j) as três tabelas abaixo são exportadas para os gráficos da J nova
// data/arcade.ts, choque.forca: ring out até 1,5 s depois do 1º choque (135 duelos, 03-10-2026)
export const RINGOUT_POR_FORCA: readonly (readonly [number, number])[] = [[50, 13], [75, 20], [100, 36], [125, 46]];
// data/arcade.ts, estabilidade.amortecimento: ângulo eixo × giro p50 (Storm 105RF e Galaxy W105R2F)
export const CAMBALEIO_POR_AMORTECIMENTO: readonly (readonly [number, number])[] = [[0, 3.6], [30, 0.25], [100, 0.1], [300, 0.05]];
// data/tuning/arcade.ts, estabilidade.firmeza: inclinação p50 sem firmeza e com 3 (L-Drago Destroy e Meteo, 4 pares); claude---(opcoes-j) fora do
// Ajuste fino desde que o ring-out mexe só na atração: fica como registro da medida
export const INCLINACAO_POR_FIRMEZA: readonly (readonly [number, number])[] = [[0, 6.6], [3, 4.5]];

const BASE_S = 15; // rodada p50 14–16 s no padrão do Arcade (data/tuning/arcade.ts, escalaDano)
const DANO_PADRAO = 500;

/** Duração da batalha em segundos de TELA (a de sim ÷ velocidade). A conta simples: 15 s × HP × (0,6 ÷ giro gasto médio) × (500 ÷ dano),
 * o dano preso entre ×0,4 e ×3 do padrão. `semVida` e `semDano` (o modo não tem o grupo) deixam o fator em 1. Estimativa, não medida. */
export function duracaoEstimada(v: Valores, semVida = false, semDano = false): number {
  const hp = semVida ? 1 : v['arcade.vida.hp'] ?? 1;
  const gasto = ((v['arcade.giro.ar'] ?? 0.6) + (v['arcade.giro.ponta'] ?? 0.6)) / 2;
  const esc = semDano ? DANO_PADRAO : v['arcade.dano.escalaDano'] ?? DANO_PADRAO;
  const fatorDano = Math.min(3, Math.max(0.4, DANO_PADRAO / Math.max(esc, 1)));
  const velocidade = v['arcade.jogo.velocidade'] ?? 1;
  return Math.min(120, Math.max(3, BASE_S * hp * (0.6 / Math.max(gasto, 0.05)) * fatorDano / velocidade));
}

export interface Leitura { readonly valor: string; readonly estimativa?: string }

/** O valor atual do controle em unidade de jogo e, quando há conta, a estimativa. `padrao`: os valores do preset (para o "dano ×1,2"). */
export function leitura(c: Controle, v: Valores, padrao: Valores, desligados: ReadonlySet<string> = new Set()): Leitura {
  const g = (k: string): number => v[k] ?? 0;
  switch (c.id) {
    case 'duracao': {
      const s = duracaoEstimada(v, desligados.has('arcade.vida.hp'), desligados.has('arcade.dano.escalaDano'));
      return {
        valor: `giro ×${num(g('arcade.giro.ar'), 2)}${desligados.has('arcade.vida.hp') ? '' : ` · HP ×${num(g('arcade.vida.hp'), 2)}`}`,
        estimativa: `batalha ~${num(s, 0)} s na tela`
      };
    }
    case 'forca': return {
      valor: `${num(g('arcade.choque.forca'), 0)} N`, estimativa: `~${num(tabela(RINGOUT_POR_FORCA, g('arcade.choque.forca')), 0)}% de ring-out no 1º choque`
    };
    case 'dano': {
      const ref = padrao['arcade.dano.escalaDano'] || DANO_PADRAO;
      return { valor: `dano ×${num(g('arcade.dano.escalaDano') / ref, 1)}` };
    }
    case 'gasto': return { valor: `ponta gasta ${num(g('arcade.giro.ponta') * 100, 0)}% · pancada ${num(g('arcade.giro.pancada') * 100, 0)}%` };
    case 'ringout': return { valor: `atração ${num(g('arcade.atracao.forca'), 2)} N` }; // claude---(opcoes-j) só a atração; sem curva medida
    case 'cambaleio': return {
      valor: `eixo firme ${num(g('arcade.estabilidade.amortecimento'), 0)}/s`,
      estimativa: `cambaleio ~${num(tabela(CAMBALEIO_POR_AMORTECIMENTO, g('arcade.estabilidade.amortecimento')), 2)}°`
    };
    case 'velocidade': {
      const x = g('arcade.jogo.velocidade');
      return { valor: x <= 1.0001 ? 'tempo real' : `${num(x, 2)}× mais rápido` };
    }
    default: return { valor: c.chaves.map((k) => num(g(k), 2)).join(' · ') };
  }
}
