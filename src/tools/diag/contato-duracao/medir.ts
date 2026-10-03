// claude---(contato-duracao)
// A medida do 1º choque (a mesma do botão arcade): todos os pares dos 10 beys × sementes, no BB-10, numa variante.
//   node src/tools/diag/contato-duracao/medir.ts --variante nada|arcade75|duracao[-h2|-h4|-r3] [--hz 2000] [--sementes 3]
//     [--de 0] [--ate 45] [--saida arquivo.jsonl] [--teto 300] [--pares a:b,c:d]
// Uma linha JSON por duelo (anexa em --saida; o resumo.ts junta os pedaços). Pega o cadeado da fila comum.
// --de/--ate: fatia dos 45 pares (ordem alfabética), para caber no teto de 600 s por comando.

import { appendFileSync } from 'node:fs';
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada } from '../../bancada/duelo.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { comFila } from '../saida/fila-diag.ts';
import { dueloMedido } from './duelo.ts';
import type { Extras } from './duelo.ts';
import { variantes } from './variantes.ts';

const args = process.argv.slice(2);
const opcao = (nome: string, padrao: string): string => {
  const i = args.indexOf(`--${nome}`);
  return i >= 0 ? (args[i + 1] as string) : padrao;
};

const variante = opcao('variante', 'nada');
const hz = Number(opcao('hz', '2000')), sementes = Number(opcao('sementes', '3')), teto = Number(opcao('teto', '300'));
const saida = opcao('saida', '');

await comFila(`contato-duracao medir ${args.join(' ')}`, async () => {
  const c = carimbar();
  console.log(`[contato-duracao] ${rotulo(c)} · ${c.ramo} · ${c.quando} · ${args.join(' ')}`);
  const dados = await carregarDadosNode();
  const banc = criarBancada(dados);
  const extras: Extras | undefined = variantes(dados)[variante];
  if (!extras) throw new Error(`variante ${variante}: use ${Object.keys(variantes(dados)).join(', ')}`);
  const beys = [...dados.beys.keys()].sort();
  let pares: [string, string][] = [];
  for (let i = 0; i < beys.length; i++) for (let j = i + 1; j < beys.length; j++) pares.push([beys[i] as string, beys[j] as string]);
  const lista = opcao('pares', '');
  if (lista) pares = lista.split(',').map((p) => p.split(':') as [string, string]);
  else pares = pares.slice(Number(opcao('de', '0')), Number(opcao('ate', String(pares.length))));
  for (const [a, b] of pares) {
    for (let s = 1; s <= sementes; s++) {
      const r = dueloMedido(banc, a, b, s, extras, 1 / hz, teto);
      const linha = JSON.stringify({ carimbo: rotulo(c), variante, hz, ...r });
      if (saida) appendFileSync(saida, linha + '\n');
      console.log(`${a} × ${b} s${s}: choque ${r.tChoque?.toFixed(3)} s · ro1,5 ${r.ringOut15 ? 'SIM' : 'não'} · v ${r.vDepois?.toFixed(2)} · sobe ${r.sobe?.toFixed(1)} mm · ${r.fim} ${r.duracao.toFixed(1)} s · grude ${(100 * r.grude).toFixed(1)}% · ${(r.ticks / r.cpu).toFixed(0)} ticks/ms`);
    }
  }
});
