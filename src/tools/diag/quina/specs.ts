// claude---(quina-pontas)
// Grava I1, I3, l e ponta.raio (SI) dos beys de teste para pipeline/quina/quina.ts, que não pode importar o sim.
//   node src/tools/diag/quina/specs.ts [arquivo]   (padrão: D:/beyblade/acervo/mockups-arte/quina/specs.json)
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada } from '../../bancada/duelo.ts';

const destino = process.argv[2] ?? 'D:/beyblade/acervo/mockups-arte/quina/specs.json';
const b = criarBancada(await carregarDadosNode());
const saida: Record<string, { I1: number; I3: number; l: number; raio: number }> = {};
for (const id of ['storm-pegasus-105rf', 'meteo-l-drago-lw105lf']) {
  const s = b.spec(id);
  saida[id] = { I1: s.I1, I3: s.I3, l: s.l, raio: s.ponta.raio };
}
mkdirSync(dirname(destino), { recursive: true });
writeFileSync(destino, JSON.stringify(saida, null, 2));
console.log(destino, JSON.stringify(saida));
