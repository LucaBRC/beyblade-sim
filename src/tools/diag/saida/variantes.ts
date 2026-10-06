// claude---(diag-saida)
// As variantes dos nocautes (uma peça da física desligada por vez), numa cópia da bancada, do spec ou dos
// dados, ou trocando o modelo da ponta só neste processo. Nada disso muda src/sim, src/content ou data/.
// Não são propostas de correção: dizem qual peça leva o bey para fora.

import { criarBancada } from '../../bancada/duelo.ts';
import type { Bancada } from '../../bancada/duelo.ts';
import type { BeySpec } from '../../../sim/bey-spec.ts';
import type { Arena } from '../../../sim/arena.ts';
import type { ParContato, TabelaMateriais } from '../../../sim/materiais.ts';
import type { Dados } from '../../../content/carregar.ts';
import { trocarPontaPlana } from './disco-borda.ts';

export interface Variante {
  readonly nome: string;
  readonly banc: (b: Bancada) => Bancada;
  readonly spec: (s: BeySpec) => BeySpec;
  /** troca algo só no processo; devolve o desfazer */
  readonly antes?: () => () => void;
  /** dados alterados em memória (a bancada é recompilada) */
  readonly dados?: (d: Dados) => Dados;
}

const comContato = (b: Bancada, f: (p: ParContato) => ParContato): Bancada => {
  const c = b.arena.contato;
  const arena: Arena = { ...b.arena, contato: { metal: f(c.metal), plastico: f(c.plastico), borracha: f(c.borracha) } };
  return { ...b, arena };
};
const semQuique = (t: TabelaMateriais): TabelaMateriais =>
  Object.fromEntries(Object.entries(t).map(([k, p]) => [k, { ...p, restituicao: 0 }])) as unknown as TabelaMateriais;
const igual = (s: BeySpec) => s;
const mesma = (b: Bancada) => b;

export const VARIANTES: readonly Variante[] = [
  { nome: 'base', banc: mesma, spec: igual },
  { nome: 'roda-sem-atrito', banc: (b) => comContato(b, (p) => ({ ...p, atrito: 0 })), spec: igual },
  { nome: 'roda-sem-quique', banc: (b) => comContato(b, (p) => ({ ...p, restituicao: 0 })), spec: igual },
  { nome: 'ponta-sem-quique', banc: mesma, spec: (s) => ({ ...s, restituicao: 0 }) },
  { nome: 'tudo-sem-quique', banc: (b) => comContato(b, (p) => ({ ...p, restituicao: 0 })), spec: (s) => ({ ...s, restituicao: 0 }) },
  { nome: 'ponta-raio-0.2mm', banc: mesma, spec: (s) => ({ ...s, ponta: { ...s.ponta, raio: 0.0002 } }) },
  { nome: 'borracha=metal', banc: (b) => ({ ...b, arena: { ...b.arena, contato: { ...b.arena.contato, borracha: b.arena.contato.metal } } }), spec: igual },
  { nome: 'ponta-na-borda', banc: mesma, spec: igual, antes: trocarPontaPlana },
  {
    nome: 'sem-crista', banc: mesma, spec: igual,
    dados: (d) => ({ ...d, estadios: new Map(d.estadios).set('bb10', { ...d.estadios.get('bb10')!, crista: undefined }) })
  },
  { nome: 'borda+roda-sem-atrito', banc: (b) => comContato(b, (p) => ({ ...p, atrito: 0 })), spec: igual, antes: trocarPontaPlana },
  { nome: 'bey-sem-quique', banc: (b) => ({ ...b, materiais: semQuique(b.materiais) }), spec: igual },
];

/** Bancada com a variante aplicada, a transformação do spec e o desfazer da troca da ponta (se houver). */
export function prepararVariante(dados: Dados, banc0: Bancada, nome: string): { banc: Bancada; spec: (s: BeySpec) => BeySpec; desfazer: () => void } {
  const va = VARIANTES.find((x) => x.nome === nome);
  if (!va) throw new Error(`variante '${nome}' não existe: ${VARIANTES.map((x) => x.nome).join(', ')}`);
  const banc = va.banc(va.dados ? criarBancada(va.dados(dados)) : banc0);
  return { banc, spec: va.spec, desfazer: va.antes?.() ?? (() => {}) };
}
