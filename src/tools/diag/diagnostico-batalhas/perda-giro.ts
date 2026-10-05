// claude---(diagnostico-batalhas)
// Quanto giro e quanta energia o 1º choque tira: roda cada duelo só até 100 ms depois do 1º choque e compara o giro
// (ω·eixo) e a inclinação de cada bey no tick antes do choque e 100 ms depois. Variantes como em rodada.ts.
// uso: node src/tools/diag/diagnostico-batalhas/perda-giro.ts <pura|batalha|f75> [--sementes 1]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada } from '../../bancada/duelo.ts';
import { compilarArcade, comArcade } from '../../../content/compilar-arcade.ts';
import { criarPrng } from '../../../core/prng.ts';
import { giro } from '../../../sim/corpo.ts';
import { criarMundo, enfileirar, inclinacao, passo, DT } from '../../../sim/mundo.ts';
import { lancamento, perturbar } from '../../bancada/lancamentos.ts';

const v = process.argv[2] ?? 'pura';
const i = process.argv.indexOf('--sementes');
const sementes = (i < 0 ? '1' : process.argv[i + 1]!).split(',').map(Number);
const dados = await carregarDadosNode();
const banc = criarBancada(dados);
const arc = compilarArcade(dados);
const regras = v === 'pura' ? {} : v === 'f75' ? { forcaChoque: 75 } : arc.regras;
const beys = [...dados.beys.keys()].sort();
const q = (xs: number[], p: number): number => [...xs].sort((a, b) => a - b)[Math.floor(p * xs.length)] ?? NaN;
const fica: number[] = [], incl: number[] = [], vMax: number[] = [], vAntes: number[] = [];
for (let a = 0; a < beys.length; a++) for (let b = a + 1; b < beys.length; b++) for (const s of sementes) {
  const specs = [beys[a]!, beys[b]!].map((id) => (v === 'batalha' ? comArcade(banc.spec(id), arc) : banc.spec(id))) as [never, never];
  const m = criarMundo({ chao: banc.chao, beys: specs, semente: s, materiais: banc.materiais, arena: banc.arena, arcade: regras });
  const prng = criarPrng(s);
  ([0, 1] as const).forEach((l) => enfileirar(m, { tick: 0, tipo: 'lancar', corpo: l, params: perturbar(lancamento(specs[l], l, 'normal', banc.omegaLancador), prng) }));
  let antes: number[] | null = null, t1 = -1, sv = 0;
  while (m.tick < 60 / DT) {
    const g = m.corpos.map((c) => Math.abs(giro(c)));
    const vh = Math.max(...m.corpos.map((c) => Math.hypot(c.v.x, c.v.z)));
    const fatos = passo(m);
    if (t1 < 0 && fatos.some((f) => f.tipo === 'choque')) { antes = g; t1 = m.tick; vAntes.push(vh); }
    if (t1 >= 0) for (const c of m.corpos) sv = Math.max(sv, Math.hypot(c.v.x, c.v.z));
    if (t1 >= 0 && m.tick - t1 >= 0.1 / DT) break;
    if (!m.corpos.every((c) => c.ativo)) break;
  }
  if (!antes) continue;
  m.corpos.forEach((c, k) => { fica.push(c.ativo ? Math.abs(giro(c)) / antes![k]! : NaN); incl.push((inclinacao(c) * 180) / Math.PI); });
  vMax.push(sv);
}
const ok = fica.filter(Number.isFinite);
console.log(`${v}: ${vMax.length} duelos com choque · giro que fica 100 ms depois do 1º choque (por bey, ainda ativo): p10 ${q(ok, 0.1).toFixed(2)} · p25 ${q(ok, 0.25).toFixed(2)} · mediana ${q(ok, 0.5).toFixed(2)} · p75 ${q(ok, 0.75).toFixed(2)} · eliminados em 100 ms ${fica.length - ok.length}/${fica.length}`);
console.log(`inclinação 100 ms depois (°): mediana ${q(incl, 0.5).toFixed(0)} · p75 ${q(incl, 0.75).toFixed(0)} · > 30° ${incl.filter((x) => x > 30).length}/${incl.length} · |v| máx: antes do choque ${q(vAntes, 0.5).toFixed(2)}, 100 ms depois ${q(vMax, 0.5).toFixed(2)} m/s (medianas)`);
