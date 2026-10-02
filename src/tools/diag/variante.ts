// claude---(diag-rf)
// Variantes do BB-10 só em memória, para o diagnóstico (o dado em data/ não muda):
//  - 'sem-crista': a tigela do dump, sem a Tornado Ridge;
//  - 'ressalto': em vez do cosseno elevado de 6 mm, um ressalto de 2,12 mm em r = 125 mm, com subida curta do
//    lado de dentro (meio cosseno em `subida` mm) e descida linear longa para fora (`descida` mm). Com
//    descida ≥ 2,12/0,28 = 7,6 mm o flanco de fora é menos inclinado que a tigela ali e não sobra vale.
import type { Dados } from '../../content/carregar.ts';
import { compilarEstadio } from '../../content/compilar-estadio.ts';
import { criarChaoGrade } from '../../sim/chao-grade.ts';
import { criarBancada } from '../bancada/duelo.ts';
import type { Bancada } from '../bancada/duelo.ts';

export type Variante = 'dado' | 'sem-crista' | 'ressalto';

/** relevo do ressalto em mm, no raio r (mm) */
export function relevoRessalto(r: number, subida = 1.5, descida = 8, altura = 2.12, raio = 125): number {
  const d = r - raio;
  if (d <= -subida || d >= descida) return 0;
  return d < 0 ? (altura * (1 - Math.cos((Math.PI * (d + subida)) / subida))) / 2 : altura * (1 - d / descida);
}

export function bancadaVariante(dados: Dados, variante: Variante): Bancada {
  if (variante === 'dado') return criarBancada(dados);
  const bb10 = dados.estadios.get('bb10')!;
  const semCrista: Dados = { ...dados, estadios: new Map([...dados.estadios, ['bb10', { ...bb10, crista: undefined }]]) };
  const banc = criarBancada(semCrista);
  if (variante === 'sem-crista') return banc;
  const g = compilarEstadio('bb10', semCrista);
  const alturas = new Float64Array(g.alturas.length);
  for (let i = 0; i < alturas.length; i++) {
    const x = g.origem + (i % g.n) * g.passo, z = g.origem + Math.floor(i / g.n) * g.passo;
    alturas[i] = g.alturas[i]! + relevoRessalto(Math.hypot(x, z) * 1000) / 1000;
  }
  return { ...banc, chao: criarChaoGrade({ ...g, alturas }) };
}
