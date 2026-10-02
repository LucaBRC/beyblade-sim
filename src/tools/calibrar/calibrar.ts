// claude---(calibrar)
// npm run calibrar: busca coordenada determinística (seção áurea por chave, dentro da faixa do dado,
// 2 voltas) contra os alvos de alvos.ts. Grava data/tuning/calibracao.ts e imprime cada alvo.
// Cada chave só move os beys que a usam (a ponta deles, ou todos para ar e estádio), e cada medida de
// bey fica em cache pelo valor das chaves que o movem.

import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Dados } from '../../content/carregar.ts';
import { carregarDadosNode } from '../node/carregar-dados.ts';
import { criarBancada, rodarSolo } from '../bancada/duelo.ts';
import { DT } from '../../sim/mundo.ts';
import { ALVOS, PESO_AUTO_KO, SEMENTES, TETO_SOLO } from './alvos.ts';
import { perdaFaixa, secaoAurea } from './busca.ts';

const CHAVES = [
  'fisica.arK1', 'fisica.arK2',
  'estadios.bb10.contato.metal.atrito', 'estadios.bb10.contato.plastico.atrito', 'estadios.bb10.contato.borracha.atrito',
  'tips.rf.atrito', 'tips.rf.raioGiro', 'tips.lf.atrito', 'tips.lf.raioGiro',
  'tips.wb.atrito', 'tips.wb.raioGiro', 'tips.es.atrito', 'tips.es.raioGiro', 'tips.es.atritoInterno',
] as const;
const VOLTAS = 2;
const ITERACOES = 6;

const dados = await carregarDadosNode();
if (dados.erros.length) throw new Error(dados.erros.join('\n'));
const escrever = (s: string) => process.stdout.write(s + '\n');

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

interface Medidas { tempoSolo: number; autoKO: number; fins: string[] }
const cache = new Map<string, Medidas>();
function medir(bey: string, tuning: Record<string, number>): Medidas {
  const k = bey + JSON.stringify(CHAVES.filter((c) => move(c, bey)).map((c) => tuning[c]));
  const pronto = cache.get(k);
  if (pronto) return pronto;
  const banc = criarBancada({ ...dados, tuning });
  const fins = SEMENTES.map((s) => rodarSolo(banc, bey, s, { tetoSegundos: TETO_SOLO }));
  const m: Medidas = {
    tempoSolo: fins.reduce((a, f) => a + f.ticks * DT, 0) / fins.length,
    autoKO: fins.filter((f) => f.fim?.tipo === 'saiu' || (f.fim?.tipo === 'parou' && f.fim.motivo === 'tombou')).length,
    fins: fins.map((f) => `${f.fim ? (f.fim.tipo === 'parou' ? f.fim.motivo : f.fim.tipo) : 'teto'} ${(f.ticks * DT).toFixed(0)}s`),
  };
  cache.set(k, m);
  return m;
}

function perda(bey: string, tuning: Record<string, number>): number {
  const m = medir(bey, tuning);
  return ALVOS.filter((a) => a.bey === bey).reduce((s, a) =>
    s + (a.medida === 'autoKO' ? PESO_AUTO_KO * m.autoKO : perdaFaixa(m.tempoSolo, a.min, a.max)), 0);
}

const tuning: Record<string, number> = { ...dados.tuning };
for (const c of CHAVES) if (tuning[c] === undefined) { const f = faixaDa(dados, c); tuning[c] = f.min > 0 && f.max / f.min > 10 ? Math.sqrt(f.min * f.max) : (f.min + f.max) / 2; }
const total = () => beys.reduce((s, b) => s + perda(b, tuning), 0);
escrever(`início: perda ${total().toFixed(3)}`);
for (let volta = 1; volta <= VOLTAS; volta++) {
  for (const chave of CHAVES) {
    const afetados = beys.filter((b) => move(chave, b));
    if (!afetados.length) continue;
    const { min, max } = faixaDa(dados, chave);
    const r = secaoAurea((x) => afetados.reduce((s, b) => s + perda(b, { ...tuning, [chave]: x }), 0), min, max, ITERACOES, tuning[chave]);
    tuning[chave] = r.x;
    escrever(`volta ${volta} · ${chave} = ${r.x.toPrecision(4)} (perda dos afetados ${r.perda.toFixed(3)}, total ${total().toFixed(3)})`);
  }
}

escrever('\nalvos:');
for (const a of ALVOS) {
  const m = medir(a.bey, tuning);
  const valor = a.medida === 'autoKO' ? m.autoKO : m.tempoSolo;
  escrever(`  ${a.bey} ${a.medida}: ${valor.toFixed(1)} em [${a.min}, ${a.max}] (${m.fins.join(' · ')}) — ${a.fonte}`);
}

const saida = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', '..', 'data', 'tuning', 'calibracao.ts');
const linhas = CHAVES.map((c) => `  '${c}': ${tuning[c]},`).join('\n');
writeFileSync(saida, `// claude---(calibracao) gerado por npm run calibrar (src/tools/calibrar); não editar à mão.\n// Alvos e fontes: src/tools/calibrar/alvos.ts. Perda final: ${total().toFixed(3)}.\nexport default {\n${linhas}\n};\n`);
escrever(`\ngravado: ${saida}`);
