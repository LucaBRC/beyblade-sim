// claude---(calibrar)
// npm run calibrar: busca coordenada determinística (seção áurea por chave, dentro da faixa do dado,
// 2 voltas) contra os alvos de alvos.ts. Grava data/tuning/calibracao.ts e imprime cada alvo.
// Cada chave só move os beys que a usam (a ponta deles, ou todos para ar e estádio), e cada medida de
// bey fica em cache pelo valor das chaves que o movem.
// claude---(calibrar-paralelo) as medidas rodam em worker_threads (opções em opcoes.ts); a sequência
// de decisões é a mesma da versão serial (--workers 0), então o arquivo gerado é idêntico.

import { writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Dados } from '../../content/carregar.ts';
import { carregarDadosNode } from '../node/carregar-dados.ts';
import { ALVOS } from './alvos.ts';
import { secaoAureaAsync } from './busca.ts';
import { criarMedidor } from './medicao.ts';
import type { Tuning } from './medicao.ts';
import { lerOpcoes } from './opcoes.ts';
import { criarPool, criarSerial } from './pool.ts';
import { executarTarefa } from './tarefa.ts';
import type { Saida, Tarefa } from './tarefa.ts';

const TODAS = [
  // claude---(calibrar-pontas) as pontas novas primeiro: fechando os beys delas antes, ar e estádio não precisam se mexer
  'tips.cs.atrito', 'tips.cs.raioGiro', 'tips.fs.atrito', 'tips.fs.raioGiro', 'tips.s.atrito', 'tips.s.raioGiro',
  'tips.r2f.atrito', 'tips.r2f.raioGiro', 'tips.sd.atrito', 'tips.sd.raioGiro', 'tips.wd.atrito', 'tips.wd.raioGiro',
  'fisica.arFormato', // claude---(ar-geometrico)
  'estadios.bb10.contato.metal.atrito', 'estadios.bb10.contato.plastico.atrito', 'estadios.bb10.contato.borracha.atrito',
  'tips.rf.atrito', 'tips.rf.raioGiro', 'tips.lf.atrito', 'tips.lf.raioGiro',
  'tips.wb.atrito', 'tips.wb.raioGiro', 'tips.es.atrito', 'tips.es.raioGiro', 'tips.es.atritoInterno',
];
const opc = lerOpcoes(process.argv.slice(2));
const CHAVES = opc.chaves ?? TODAS;

const dados = await carregarDadosNode();
if (dados.erros.length) throw new Error(dados.erros.join('\n'));
const escrever = (s: string) => process.stdout.write(s + '\n');
const exec = opc.workers === 0
  ? criarSerial<Tarefa, Saida>((t) => executarTarefa(dados, t))
  : criarPool<Tarefa, Saida>(new URL('./worker.ts', import.meta.url), opc.workers);
escrever(opc.workers === 0 ? 'modo serial (sem workers)' : `${opc.workers} workers${opc.rapido ? ' · versão reduzida (--rapido)' : ''}`);

/** A faixa do dado por trás de uma chave do tuning. */
function faixaDa(d: Dados, chave: string): { min: number; max: number } {
  const p = chave.split('.');
  const tip = p[0] === 'tips' ? d.tips.get(p[1]!) : undefined;
  const v = (tip ? (tip as unknown as Record<string, unknown>)[p[2]!]
    : p[0] === 'estadios' ? (d.estadios.get(p[1]!)!.contato as unknown as Record<string, Record<string, unknown>>)[p[3]!]![p[4]!]
    : (d.fisica as unknown as Record<string, unknown>)[p[1]!]) as { min?: number; max?: number } | undefined;
  if (!v || v.min === undefined || v.max === undefined) throw new Error(`chave '${chave}' não é faixa`);
  return { min: v.min, max: v.max };
}

const beys = [...new Set(ALVOS.map((a) => a.bey))];
const tipDe = (bey: string) => dados.beys.get(bey)!.pecas.tip;
const move = (chave: string, bey: string) => !chave.startsWith('tips.') || chave.split('.')[1] === tipDe(bey);
const medidor = criarMedidor(exec, CHAVES, move, opc.tetoSegundos);

try {
  const tuning: Tuning = { ...dados.tuning };
  for (const c of CHAVES) if (tuning[c] === undefined) { const f = faixaDa(dados, c); tuning[c] = f.min > 0 && f.max / f.min > 10 ? Math.sqrt(f.min * f.max) : (f.min + f.max) / 2; }
  const total = () => medidor.perdaDe(beys, tuning);
  escrever(`início: perda ${(await total()).toFixed(3)}`);
  for (let volta = 1; volta <= opc.voltas; volta++) {
    for (const chave of CHAVES) {
      const afetados = beys.filter((b) => move(chave, b));
      if (!afetados.length) continue;
      const { min, max } = faixaDa(dados, chave);
      const r = await secaoAureaAsync((x) => medidor.perdaDe(afetados, { ...tuning, [chave]: x }), min, max, opc.iteracoes, tuning[chave]);
      tuning[chave] = r.x;
      escrever(`volta ${volta} · ${chave} = ${r.x.toPrecision(4)} (perda dos afetados ${r.perda.toFixed(3)}, total ${(await total()).toFixed(3)})`);
    }
  }

  escrever('\nalvos:');
  for (const a of ALVOS) {
    const m = await medidor.medir(a.bey, tuning);
    const valor = a.medida === 'autoKO' ? m.autoKO : m.tempoSolo;
    escrever(`  ${a.bey} ${a.medida}: ${valor.toFixed(1)} em [${a.min}, ${a.max}] (${m.fins.join(' · ')}) — ${a.fonte}`);
  }

  const padrao = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', '..', 'data', 'tuning', 'calibracao.ts');
  const saida = opc.saida ? resolve(opc.saida) : padrao;
  const linhas = CHAVES.map((c) => `  '${c}': ${tuning[c]},`).join('\n');
  writeFileSync(saida, `// claude---(calibracao) gerado por npm run calibrar (src/tools/calibrar); não editar à mão.\n// Alvos e fontes: src/tools/calibrar/alvos.ts. Perda final: ${(await total()).toFixed(3)}.\nexport default {\n${linhas}\n};\n`);
  escrever(`\ngravado: ${saida}`);
} finally {
  await exec.fechar();
}
