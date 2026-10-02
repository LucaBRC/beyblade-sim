// claude---(f2b-ligar)
// Aceitação do contato macio pelo solver real (resolverContatos), com o par plastico-borracha compilado dos dados:
// um corpo de 40 g sem giro, solto de 20 mm sobre o plano, quica com o e do par ±3% (média de 8 fases de partida
// dentro de um tick). O e medido é vn de saída / vn de entrada: entrada antes do solve do 1º tick com profundidade
// ≥ 0, saída depois do 1º tick em que a profundidade volta a < 0. Com g e sem g (com g, durante o contato a
// gravidade tira ~0,04 m/s, da ordem dos 3% do rebote).
import { describe, it, expect } from 'vitest';
import { v, UP } from '../../src/core/vec3.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import { DT, GRAVIDADE } from '../../src/sim/mundo.ts';
import { resolverContatos } from '../../src/sim/impulsos.ts';
import type { ContatoImpulso } from '../../src/sim/impulsos.ts';
import type { ParContato } from '../../src/sim/materiais.ts';
import { compilarMateriais } from '../../src/content/compilar-materiais.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { specTeste } from './apoio.ts';

const ALTURA = 0.02;
const FASES = 8;

/** e de um quique: corpo começando a fase·v·dt acima do plano, descendo a v = √(2gh) */
function quique(par: ParContato, fase: number, comG: boolean): number {
  const c = criarCorpo(specTeste());
  const l = c.spec.l, vQueda = Math.sqrt(2 * GRAVIDADE * ALTURA);
  c.p = v(0, l + fase * vQueda * DT, 0);
  c.v = v(0, -vQueda, 0);
  c.ativo = true;
  let vEntrada = NaN, entrou = false;
  for (let t = 0; t < 4000; t++) {
    if (comG) c.v = v(0, c.v.y - GRAVIDADE * DT, 0);
    const profundidade = l - c.p.y;
    if (profundidade >= 0 && !entrou) { entrou = true; vEntrada = -c.v.y; }
    const k: ContatoImpulso = {
      a: c, b: null, ponto: v(c.p.x, c.p.y - l, c.p.z), normal: UP, profundidade, atrito: 0,
      restituicao: par.restituicao, raioGiro: 0, ...(par.macio ? { macio: par.macio } : {}),
    };
    resolverContatos([k], DT);
    c.p = v(c.p.x, c.p.y + c.v.y * DT, c.p.z);
    if (entrou && l - c.p.y < 0) return c.v.y / vEntrada;
  }
  return NaN;
}

describe('contato macio: quique pelo solver real com o par plastico-borracha dos dados', () => {
  it('e medido = e do par ±3% (média de 8 fases), com g e sem g', async () => {
    const par = compilarMateriais(await carregarDadosNode())['plastico-borracha'];
    expect(par.macio).toBeDefined();
    const linhas: string[] = [];
    const medias: number[] = [];
    for (const comG of [false, true]) {
      const es = Array.from({ length: FASES }, (_, j) => quique(par, (j + 0.5) / FASES, comG));
      const media = es.reduce((s, x) => s + x, 0) / FASES;
      medias.push(media);
      linhas.push(`${comG ? 'com g' : 'sem g'}: média ${media.toFixed(4)} mín ${Math.min(...es).toFixed(4)} máx ${Math.max(...es).toFixed(4)}`);
    }
    console.log(`[macio-quique] e do par ${par.restituicao}; ${linhas.join(' | ')}`);
    for (const m of medias) expect(Math.abs(m / par.restituicao - 1)).toBeLessThan(0.03);
  });
});
