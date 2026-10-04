// claude---(diag-fins)
// Diagnóstico de fins de partida (spec gameplay-v2 §3.1): bate os 4 beys de referência (10 confrontos × sementes, lados
// alternados) no preset Arcade de hoje e grava uma FATIA em D:\beyblade\renders\diag-fins\partes\.
// Pela fila (medida pesada, comando ≤ 600 s: divida em fatias):
//   npm run medir -- diag:fins -- --estadio lab-padrao --confrontos 0-3 --sementes 50
//   npm run diag:fins:relatorio        (junta as fatias em relatorio.md e dados.json)
// Opções: --estadio lab-padrao|bb10 · --confrontos a-b (índices 0–9 de CONFRONTOS, intervalo inclusive) · --sementes N (1..N)
//   --de S (começa na semente S) · --fisica (sem arcade, para comparar) · --impacto-ms N · --teto S · --saida pasta
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { contextoDoEstadio, rodarBatalha } from './batalha.ts';
import { CONFRONTOS, ESTADIOS, IMPACTO_MS, REFERENCIA, TETO_S, type Registro } from './tipos.ts';

export const PASTA_SAIDA = 'D:\\beyblade\\renders\\diag-fins';

const args = process.argv.slice(2);
const opcao = (nome: string): string | undefined => { const i = args.indexOf(`--${nome}`); return i >= 0 ? args[i + 1] : undefined; };
const estadio = opcao('estadio') ?? ESTADIOS[0];
const [de, ate] = (opcao('confrontos') ?? `0-${CONFRONTOS.length - 1}`).split('-').map(Number) as [number, number];
const sementes = Number(opcao('sementes') ?? 50), primeira = Number(opcao('de') ?? 1);
const fisica = args.includes('--fisica'), impactoMs = Number(opcao('impacto-ms') ?? IMPACTO_MS), tetoS = Number(opcao('teto') ?? TETO_S);
const pasta = join(opcao('saida') ?? PASTA_SAIDA, 'partes');

const dados = await carregarDadosNode();
const ctx = contextoDoEstadio(dados, estadio);
const carimbo = carimbar();
const registros: Registro[] = [];
const t0 = performance.now();
for (let k = de; k <= ate; k++) {
  const [ia, ib] = CONFRONTOS[k]!;
  const [tipoA, idA] = REFERENCIA[ia]!, [tipoB, idB] = REFERENCIA[ib]!;
  const nome = ia === ib ? `${tipoA} (espelho)` : `${tipoA} × ${tipoB}`;
  let ticks = 0;
  for (let s = primeira; s < primeira + sementes; s++) {
    const trocar = s % 2 === 0; // lados alternados
    const reg = rodarBatalha(ctx, estadio, nome, trocar ? [idB, idA] : [idA, idB], s * 7919, { fisica, impactoMs, tetoS });
    registros.push(reg);
    ticks += Math.round(reg.tempo * 2000);
  }
  console.log(`[${rotulo(carimbo)}] ${estadio} ${nome}: ${sementes} sementes, ${ticks} ticks, ${((performance.now() - t0) / 1000).toFixed(0)} s`);
}
mkdirSync(pasta, { recursive: true });
const arquivo = join(pasta, `${fisica ? 'fisica' : 'arcade'}-${estadio}-c${de}-${ate}-s${primeira}-${primeira + sementes - 1}.json`);
writeFileSync(arquivo, JSON.stringify({ carimbo, fisica, estadio, impactoMs, tetoS, registros }));
console.log(`gravado ${arquivo} (${registros.length} batalhas, ${((performance.now() - t0) / 1000).toFixed(0)} s)`);
