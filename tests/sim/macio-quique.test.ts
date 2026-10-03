// claude---(f2b-ligar)
// Aceitação do contato macio pelo solver real (resolverContatos), com o par plastico-borracha compilado dos dados
// e o e trocado por 0,1, 0,25 e 0,4: um corpo sem giro (40 g e 12,5 g), solto de 20 mm sobre o plano, quica com o e
// do par ±3% (média de 8 fases de partida dentro de um tick), com g e sem g.
// O e medido: vn de saída / vn de entrada, a entrada antes do 1º tick com impulso, a saída depois do último tick
// com impulso do mesmo contato (a métrica da rodada 1 contava do 1º tick com profundidade ≥ 0: não comparável).
// Dois casos:
//  - com especulativo (o contato existe antes de encostar, como no mundo): o par macio segura em s/h e o salto da
//    restituição sai no mesmo tick, rígido; a mola não chega a agir (o acerto é por construção);
//  - sem especulativo (o contato só aparece já penetrando): a mola age, e o salto vem por cima dela. É o caso que
//    pega a mola empurrando depois do salto (com ζ = 1 e e = 0,1, +20% a 12,5 g).
import { describe, it, expect } from 'vitest';
import { v, UP } from '../../src/core/vec3.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import { DT, GRAVIDADE } from '../../src/sim/mundo.ts';
import { resolverContatos } from '../../src/sim/impulsos.ts';
import type { ParContato } from '../../src/sim/materiais.ts';
import { compilarMateriais } from '../../src/content/compilar-materiais.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { comMacioLigado } from '../../src/tools/diag/f2b/ligar-macio.ts'; // claude---(f2b-ligar) desligado por padrão
import { specTeste } from './apoio.ts';

const ALTURA = 0.02;
const FASES = 8;

/** e de um quique: corpo começando a fase·v·dt acima do plano, descendo a v = √(2gh) */
function quique(par: ParContato, massa: number, fase: number, comG: boolean, especulativo: boolean): number {
  const c = criarCorpo(specTeste({ massa }));
  const l = c.spec.l, vQueda = Math.sqrt(2 * GRAVIDADE * ALTURA);
  c.p = v(0, l + fase * vQueda * DT, 0);
  c.v = v(0, -vQueda, 0);
  c.ativo = true;
  let vEntrada = NaN, vSaida = NaN, entrou = false;
  for (let t = 0; t < 4000; t++) {
    if (comG) c.v = v(0, c.v.y - GRAVIDADE * DT, 0);
    const profundidade = l - c.p.y, antes = -c.v.y;
    const jn = !especulativo && profundidade < 0 ? 0 : resolverContatos([{
      a: c, b: null, ponto: v(0, c.p.y - l, 0), normal: UP, profundidade, atrito: 0, restituicao: par.restituicao,
      raioGiro: 0, macio: par.macio!, parMacio: true,
    }], DT)[0]!;
    if (jn > 0) {
      if (!entrou) { entrou = true; vEntrada = antes; }
      vSaida = c.v.y;
    } else if (entrou && c.v.y > 0) return vSaida / vEntrada;
    c.p = v(0, c.p.y + c.v.y * DT, 0);
  }
  return NaN;
}

describe('contato macio: quique pelo solver real com o par plastico-borracha dos dados', async () => {
  const base = compilarMateriais(comMacioLigado(await carregarDadosNode()))['plastico-borracha'];
  const casos = [true, false].flatMap((esp) => [0.1, 0.25, 0.4].flatMap((e) => [0.04, 0.0125].flatMap((m) =>
    [false, true].map((g) => [esp ? 'com especulativo' : 'sem especulativo', e, m * 1000, g ? 'com g' : 'sem g'] as const))));
  it.each(casos)('%s, e = %s, %s g, %s: e medido = e do par ±3% (média de 8 fases)', (esp, e, gramas, g) => {
    expect(base.macio).toBeDefined();
    const par = { ...base, restituicao: e };
    const es = Array.from({ length: FASES }, (_, j) => quique(par, gramas / 1000, (j + 0.5) / FASES, g === 'com g', esp === 'com especulativo'));
    const media = es.reduce((s, x) => s + x, 0) / FASES;
    expect(Math.abs(media / e - 1)).toBeLessThan(0.03);
  });
});
