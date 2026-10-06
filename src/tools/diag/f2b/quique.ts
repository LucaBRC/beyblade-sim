// claude---(f2b-ligar)
// Quique pelo solver real (resolverContatos) com o par plastico-borracha dos dados e o e trocado: e medido × e do
// par, média, mínimo e máximo de 8 fases de partida, 40 g e 12,5 g, com g e sem g, com e sem especulativo (sem: o
// contato só aparece já penetrando, o caso que exercita a mola). A mesma métrica de tests/sim/macio-quique.test.ts.
// Uso: node src/tools/diag/f2b/quique.ts
import { v, UP } from '../../../core/vec3.ts';
import { criarCorpo } from '../../../sim/corpo.ts';
import { DT, GRAVIDADE } from '../../../sim/mundo.ts';
import { resolverContatos } from '../../../sim/impulsos.ts';
import type { ParContato } from '../../../sim/materiais.ts';
import { compilarMateriais } from '../../../content/compilar-materiais.ts';
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { comMacioLigado } from './ligar-macio.ts';
import { criarBancada } from '../../bancada/duelo.ts';

const dados = comMacioLigado(await carregarDadosNode()); // o padrão é rígido
const base = compilarMateriais(dados)['plastico-borracha'];
const spec = criarBancada(dados).spec('meteo-l-drago-lw105lf');
const ALTURA = 0.02, FASES = 8;

function quique(par: ParContato, massa: number, fase: number, comG: boolean, especulativo: boolean): number {
  const c = criarCorpo({ ...spec, massa });
  const l = 0.02, vq = Math.sqrt(2 * GRAVIDADE * ALTURA);
  c.p = v(0, l + fase * vq * DT, 0);
  c.v = v(0, -vq, 0);
  c.ativo = true;
  let vin = NaN, vfim = NaN, entrou = false;
  for (let t = 0; t < 4000; t++) {
    if (comG) c.v = v(0, c.v.y - GRAVIDADE * DT, 0);
    const prof = l - c.p.y, antes = -c.v.y;
    // contato logo abaixo do centro de massa: massa normal = massa do corpo
    const jn = !especulativo && prof < 0 ? 0 : resolverContatos([{
      a: c, b: null, ponto: v(0, c.p.y - l, 0), normal: UP, profundidade: prof, atrito: 0, restituicao: par.restituicao,
      raioGiro: 0, macio: par.macio!, parMacio: true,
    }], DT)[0]!;
    if (jn > 0) { if (!entrou) { entrou = true; vin = antes; } vfim = c.v.y; }
    else if (entrou && c.v.y > 0) return vfim / vin;
    c.p = v(0, c.p.y + c.v.y * DT, 0);
  }
  return NaN;
}

console.log('| especulativo | e do par | massa | g | e medido (média) | desvio | mín | máx |');
for (const esp of [true, false]) for (const e of [0.1, 0.25, 0.4]) for (const m of [0.04, 0.0125]) for (const g of [false, true]) {
  const es = Array.from({ length: FASES }, (_, j) => quique({ ...base, restituicao: e }, m, (j + 0.5) / FASES, g, esp));
  const media = es.reduce((s, x) => s + x, 0) / FASES;
  console.log(
    `| ${esp ? 'com' : 'sem'} | ${e} | ${m * 1000} g | ${g ? 'com' : 'sem'} | ${media.toFixed(4)} | ${
      ((media / e - 1) * 100).toFixed(2)
    }% | ${Math.min(...es).toFixed(4)} | ${Math.max(...es).toFixed(4)} |`
  );
}
