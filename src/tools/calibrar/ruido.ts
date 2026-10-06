// claude---(calibrar-pontas)
// npm run calibrar:ruido -- [--sementes 20] [--workers N] [beys...]
// Mede o ruído do tempo solo: cada bey em N sementes (lançamento normal perturbado pela semente), com o tuning
// de data/ e, de novo, com o raioGiro da ponta empurrado 1 ulp (o teste do caos: se as sementes trocam de fim,
// só uma estatística de muitas sementes é confiável). Imprime média, mediana, desvio, p10–p90, taxa de auto-KO
// e quantas sementes deixam a mediana a ±10% em 90% das vezes. Não grava nada.

import { availableParallelism } from 'node:os';
import { carregarDadosNode } from '../node/carregar-dados.ts';
import { DT } from '../../sim/mundo.ts';
import { TETO_SOLO } from './alvos.ts';
import { desvio, media, mediana, quantil, sementesPara } from './estatistica.ts';
import { autoKO } from './medicao.ts';
import { criarPool } from './pool.ts';
import type { Saida, Tarefa } from './tarefa.ts';

const PADRAO = ['storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 'rock-leone-145wb', 'flame-libra-t125es', 'earth-eagle-145wd', 'omega-dragonis-85xf'];
const argv = process.argv.slice(2);
const valor = (nome: string, padrao: number) => { const i = argv.indexOf(nome); return i < 0 ? padrao : Number(argv[i + 1]); };
const nSementes = valor('--sementes', 20);
const workers = valor('--workers', Math.max(1, availableParallelism() - 1));
const beys = argv.filter((a, i) => !a.startsWith('--') && !argv[i - 1]?.startsWith('--'));
const lista = beys.length ? beys : PADRAO;

const dados = await carregarDadosNode();
if (dados.erros.length) throw new Error(dados.erros.join('\n'));
const exec = criarPool<Tarefa, Saida>(new URL('./worker.ts', import.meta.url), workers);
const escrever = (s: string) => process.stdout.write(s + '\n');
const sementes = Array.from({ length: nSementes }, (_, i) => i + 1);
const fimDe = (f: Saida) => (f.fim ? (f.fim.tipo === 'parou' ? f.fim.motivo : f.fim.tipo) : 'teto');

/** valor efetivo da chave hoje (tuning ou meio da faixa), como o resolver faz */
function efetivo(chave: string): number {
  if (dados.tuning[chave] !== undefined) return dados.tuning[chave]!;
  const [, id, campo] = chave.split('.');
  const v = (dados.tips.get(id!) as unknown as Record<string, { min: number; max: number }>)[campo!]!;
  return (v.min + v.max) / 2;
}

try {
  escrever(`${nSementes} sementes · ${workers} workers · teto ${TETO_SOLO} s`);
  for (const bey of lista) {
    const chave = `tips.${dados.beys.get(bey)!.pecas.tip}.raioGiro`, x = efetivo(chave);
    const variantes = [{ nome: 'dado', tuning: { ...dados.tuning, [chave]: x } }, { nome: '+1 ulp', tuning: { ...dados.tuning, [chave]: x * (1 + 2 ** -52) } }];
    const res = await Promise.all(
      variantes.map((v) => exec.executar(sementes.map((semente) => ({ bey, semente, tuning: v.tuning, tetoSegundos: TETO_SOLO }))))
    );
    escrever(`\n${bey} (${chave} = ${x})`);
    res.forEach((fins, k) => {
      const t = fins.map((f) => f.ticks * DT), ko = fins.filter((f) => autoKO(f.fim, f.giroFinal)).length / fins.length;
      const n = sementesPara(t, [3, 5, 8, 10, 15, 20]);
      escrever(
        `  ${variantes[k]!.nome.padEnd(7)} média ${media(t).toFixed(1)} · mediana ${mediana(t).toFixed(1)} · desvio ${desvio(t).toFixed(1)} (${
          (100 * desvio(t) / media(t)).toFixed(0)
        }%) · p10–p90 ${
          quantil(t, 0.1).toFixed(0)
        }–${quantil(t, 0.9).toFixed(0)} · auto-KO ${(100 * ko).toFixed(0)}% · sementes p/ mediana ±10% (90%): ${n ?? '> 20'}`
      );
      escrever(`          ${fins.map((f) => `${fimDe(f)} ${(f.ticks * DT).toFixed(0)}`).join(' | ')}`);
    });
    const trocou = res[0]!.filter((f, i) => f.ticks !== res[1]![i]!.ticks).length;
    escrever(`  caos: ${trocou}/${nSementes} sementes mudam de duração com 1 ulp no raioGiro`);
  }
} finally {
  await exec.fechar();
}
