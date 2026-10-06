// claude---(arcade-batalha)
// Um duelo pelo caminho da batalha ao vivo (novaRodada + avancar), amostrando a barra de giro (ω ÷ ω do começo) a cada
// PASSO_S, os choques e o fim. Só leitura: nada aqui muda regra, dado ou comportamento do sim.
import { compilarArcade } from '../../../content/compilar-arcade.ts';
import { giro } from '../../../sim/corpo.ts';
import { DT } from '../../../sim/mundo.ts';
import { avancar, type Contexto } from '../../visao/batalha.ts';
import { novaRodada } from '../../visao/batalha.ts';
import type { Dados } from '../../../content/carregar.ts';

export const TETO_S = 75;
export const PASSO_S = 0.25;

export interface Medida {
  readonly a: string; readonly b: string; readonly estadio: string; readonly semente: number;
  readonly fim: string; readonly vencedor: 0 | 1 | null; readonly duracao: number;
  /** s do 1º choque (null = nunca bateram) e de todos os choques (começo de cada contato) */
  readonly choques: readonly number[];
  /** cada choque: [s, impulso sem teto N·s, impulso com teto N·s, a, b] (o `impulsoLivre` do fato; o burst do protótipo lê daqui) */
  readonly impulsos: readonly (readonly [number, number, number, number, number])[];
  /** ATK, DEF e STA de cada lado (a camada arcade da rodada) */
  readonly atributos: readonly { readonly atk: number; readonly def: number; readonly sta: number }[];
  /** barra de giro [lado0, lado1] a cada PASSO_S, 0..1+ */
  readonly barra: readonly (readonly [number, number])[];
  /** giro do começo, rad/s */
  readonly omega0: readonly [number, number];
}

export function medirDuelo(ctx: Contexto, dados: Dados, a: string, b: string, estadio: string, semente: number, comGolpes = false): Medida {
  // comGolpes: a CPU joga os dois lados com a Investida ligada (o padrão do jogo não tem golpe nenhum: controles.investida.ligado = 0)
  const r = comGolpes ? novaRodada(
    ctx, a, b, semente, compilarArcade(dados), [], undefined, [true, true], true, { investida: true, cpu: true }
  ) : novaRodada(ctx, a, b, semente, compilarArcade(dados));
  const teto = TETO_S / DT, cada = Math.round(PASSO_S / DT);
  const barra: [number, number][] = [], choques: number[] = [], impulsos: [number, number, number, number, number][] = [];
  let o0: [number, number] = [0, 0];
  while (!r.resultado && r.mundo.tick < teto) {
    avancar(r, ctx);
    for (const f of r.ultimos) if (f.tipo === 'choque') {
      choques.push(f.tick * DT); impulsos.push([f.tick * DT, f.impulsoLivre ?? f.impulso, f.impulso, f.a, f.b]);
    }
    const t = r.mundo.tick;
    if (t === 400) o0 = [Math.abs(giro(r.mundo.corpos[0]!)), Math.abs(giro(r.mundo.corpos[1]!))]; // 0,2 s: já lançado
    if (t % cada === 0) barra.push([Math.abs(giro(r.mundo.corpos[0]!)) / (o0[0] || 1), Math.abs(giro(r.mundo.corpos[1]!)) / (o0[1] || 1)]);
  }
  const res = r.resultado;
  return {
    a, b, estadio, semente, fim: res ? res.finalizacao : 'teto', vencedor: res?.vencedor ?? null, duracao: res ? res.tick * DT : TETO_S, choques, impulsos,
    atributos: (r.mundo.arcade.corpos ?? []).map((c) => ({ atk: c.atk, def: c.def, sta: c.sta })), barra, omega0: o0
  };
}
