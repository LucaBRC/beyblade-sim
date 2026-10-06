// claude---(calibrar)
// npm run calibrar: busca coordenada determinística (seção áurea por chave, dentro da faixa do dado,
// 2 voltas) contra os alvos de alvos.ts. Grava data/tuning/calibracao.ts e imprime cada alvo.
// Cada chave só move os beys que a usam (a ponta deles, ou todos para ar e estádio), e cada medida de
// bey fica em cache pelo valor das chaves que o movem.
// claude---(calibrar-paralelo) as medidas rodam em worker_threads (opções em opcoes.ts); a sequência
// de decisões é a mesma da versão serial (--workers 0), então o arquivo gerado é idêntico.

import { writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { Dados } from '../../content/carregar.ts';
import { carregarDadosNode } from '../node/carregar-dados.ts';
import { ALVOS, SEMENTES_CONFIRMACAO } from './alvos.ts'; // claude---(calibrador-centro)
import { secaoAureaAsync } from './busca.ts';
import { buscarNaFaixa } from './busca-faixa.ts'; // claude---(calibrar-pontas)
import { chavesGravadas, criarMedidor } from './medicao.ts';
import type { Tuning } from './medicao.ts';
import { lerOpcoes } from './opcoes.ts';
import { criarPool, criarSerial } from './pool.ts';
import { executarTarefa } from './tarefa.ts';
import type { Saida, Tarefa } from './tarefa.ts';

// claude---(calibrar-pontas) a busca anda só no raioGiro das pontas dos alvos: o tempo solo é gasto pelo
// produto μ·raioGiro, e o μ tem fonte (literatura) enquanto o raioGiro é design. Toda chave que já está em
// calibracao.ts e não entra na busca (ar, atrito do contorno, μ da Fase E) é regravada como está.
const opc = lerOpcoes(process.argv.slice(2));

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
// claude---(calibrar-pontas) as chaves em busca: o raioGiro de cada ponta dos alvos, as que cobrem mais beys
// primeiro (empate: ordem dos alvos)
const pontasDosAlvos = [...new Set(beys.map(tipDe))].sort((a, b) => beys.filter((x) => tipDe(x) === b).length - beys.filter((x) => tipDe(x) === a).length);
const CHAVES = opc.chaves ?? pontasDosAlvos.map((id) => `tips.${id}.raioGiro`);
const move = (chave: string, bey: string) => !chave.startsWith('tips.') || chave.split('.')[1] === tipDe(bey);
const medidor = criarMedidor(exec, CHAVES, move, opc.tetoSegundos);
const padrao = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', '..', 'data', 'tuning', 'calibracao.ts');
const saida = opc.saida ? resolve(opc.saida) : padrao;
/** claude---(calibrar-pontas) as chaves do calibracao.ts de hoje: as que a busca não toca saem com o mesmo valor */
const atuais = Object.keys((await import(pathToFileURL(padrao).href) as { default: Tuning }).default);
/** claude---(calibrar-pontas) grava depois de cada chave: queda no meio da busca não perde o que já foi achado */
function gravar(tuning: Tuning, perda: number | null): void {
  const salvas = chavesGravadas(atuais, CHAVES);
  const linhas = salvas.map((c) => `  '${c}': ${tuning[c] ?? dados.tuning[c]},`).join('\n');
  writeFileSync(saida, `// claude---(calibracao) gerado por npm run calibrar (src/tools/calibrar); não editar à mão.\n// Alvos e fontes: src/tools/calibrar/alvos.ts e alvos-pontas.ts. ${perda === null ? 'PARCIAL (busca em andamento).' : `Perda final: ${perda.toFixed(3)}.`}\nexport default {\n${linhas}\n};\n`);
}

try {
  const tuning: Tuning = { ...dados.tuning };
  // claude---(calibrar-pontas) o valor que o resolver dá sem tuning: o ponto de partida é o 'antes' real
  for (const c of CHAVES) if (tuning[c] === undefined) { const f = faixaDa(dados, c); tuning[c] = (f.min + f.max) / 2; }
  // claude---(calibrar-pontas)
  if (opc.ar !== null) {
    const f = faixaDa(dados, 'fisica.arFormato'); if (opc.ar < f.min || opc.ar > f.max) throw new Error(`--ar fora da faixa [${f.min}, ${f.max}]`);
    tuning['fisica.arFormato'] = opc.ar; escrever(`ar fixado: fisica.arFormato = ${opc.ar}`);
  }
  const total = () => medidor.perdaDe(beys, tuning);
  if (!opc.aurea) {
    // claude---(calibrar-pontas) busca por faixa: cada ponta (uma chave, um bey) é independente, então todas correm juntas pelo pool
    const alvoDe = (bey: string) => ALVOS.find((a) => a.bey === bey && a.medida === 'tempoSolo')!;
    await Promise.all(CHAVES.map(async (chave) => {
      const bey = beys.find((b) => move(chave, b))!, a = alvoDe(bey);
      // claude---(calibrador-centro) mira o centro da faixa e só aceita se outras 10 sementes (11–20) também caem nela; o IC95 da mediana sai no relatório
      const amostra = (sementes?: readonly number[]) => async (x: number) => {
        const m = await medidor.medir(bey, { ...tuning, [chave]: x }, sementes); return { mediana: m.tempoSolo, valores: m.tempos };
      };
      const r = await buscarNaFaixa(amostra(), faixaDa(dados, chave), a, tuning[chave]!, opc.avaliacoes, undefined, amostra(SEMENTES_CONFIRMACAO));
      tuning[chave] = r.x;
      gravar(tuning, null);
      const ic = r.ic ? `IC95 [${r.ic.baixo.toFixed(1)}, ${r.ic.alto.toFixed(1)}] s (${r.ic.n} sementes)` : 'sem IC';
      escrever(
        `${chave} = ${r.x.toPrecision(4)} · ${bey} ${r.valor.toFixed(1)} s em [${a.min}, ${a.max}] · ${r.motivo} · 2ª amostra ${
          r.confirmacao === null ? '—' : `${r.confirmacao.toFixed(1)} s`
        } · ${ic} · ${
          r.pontos.map((p) => `${(p.x * 1000).toPrecision(3)} mm→${p.valor.toFixed(0)} s${p.rejeitado ? ' (rejeitado)' : ''}`).join(', ')
        }`
      );
    }));
  } else escrever(`início: perda ${(await total()).toFixed(3)}`);
  for (let volta = 1; opc.aurea && volta <= opc.voltas; volta++) {
    for (const chave of CHAVES) {
      const afetados = beys.filter((b) => move(chave, b));
      if (!afetados.length) continue;
      const { min, max } = faixaDa(dados, chave);
      const r = await secaoAureaAsync((x) => medidor.perdaDe(afetados, { ...tuning, [chave]: x }), min, max, opc.iteracoes, tuning[chave]);
      tuning[chave] = r.x;
      gravar(tuning, null);
      escrever(`volta ${volta} · ${chave} = ${r.x.toPrecision(4)} (perda dos afetados ${r.perda.toFixed(3)}, total ${(await total()).toFixed(3)})`);
    }
  }

  escrever('\nalvos:');
  for (const a of ALVOS) {
    const m = await medidor.medir(a.bey, tuning);
    const valor = a.medida === 'autoKO' ? m.autoKO : m.tempoSolo;
    escrever(`  ${a.bey} ${a.medida}: ${valor.toFixed(1)} em [${a.min}, ${a.max}] (${m.fins.join(' · ')}) — ${a.fonte}`);
  }

  gravar(tuning, await total());
  escrever(`\ngravado: ${saida}`);
} finally {
  await exec.fechar();
}
