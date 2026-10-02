// claude---(fidelidade-giro)
// Comportamentos de troca de giro: 2 (a borracha da L-Drago rouba giro) e 3 (giro igual × giro oposto).
// Métricas e limites do plano 1B, fixados antes da calibração (a do 2 trocada por decisão dele, 02-10-2026).
import { describe, it, expect } from 'vitest';
import { rodarDuelo } from '../../src/tools/bancada/duelo.ts';
import type { BeySpec } from '../../src/sim/bey-spec.ts';
import { banc, PEGASUS, LDRAGO, registrar, sementes, trilhaDeChoques, espelhado, semBorracha } from './apoio.ts';
import type { Sequencia } from './apoio.ts';

function sequencias(a: string | BeySpec, b: string | BeySpec, n: number): Sequencia[] {
  return sementes(n).flatMap((s) => {
    const t = trilhaDeChoques();
    rodarDuelo(banc, a, b, s, { aoPasso: t.aoPasso });
    return t.sequencias.filter((q) => q.depois !== null);
  });
}

describe('fidelidade: troca de giro', () => {
  // claude---(metrica-2) decisão dele (02-10-2026): a métrica antiga contava em quantos choques a L-Drago
  // ganhava giro, e o sinal não reage ao atrito (21%, 33% e 24% com μ 0,05, 0,35 e 0,9). A nova mede o
  // tamanho: o giro médio ganho por choque com borracha tem que ser positivo e ≥ 2× o do controle de metal.
  it('2. a L-Drago ganha em média ≥ 2× mais giro por choque com borracha do que toda de metal', () => {
    const ganho = (q: Sequencia) => q.depois!.giro[1] - q.antes.giro[1];
    const media = (qs: Sequencia[]) => qs.reduce((s, q) => s + ganho(q), 0) / qs.length;
    const todas = sequencias(PEGASUS, LDRAGO, 50);
    const borracha = todas.filter((q) => q.materiais[1] === 'borracha');
    const controle = sequencias(PEGASUS, semBorracha(banc.spec(LDRAGO)), 50);
    const mb = media(borracha), mc = media(controle);
    const pares = new Map<string, number>();
    for (const q of todas) pares.set(q.materiais.join('×'), (pares.get(q.materiais.join('×')) ?? 0) + 1);
    registrar(2, `com borracha: ganho médio ${mb.toFixed(2)} rad/s por choque em ${borracha.length} (de ${todas.length} sequências: ` +
      `${[...pares].map(([k, n]) => `${k} ${n}`).join(', ')}); toda de metal: ${mc.toFixed(2)} rad/s em ${controle.length}`);
    expect(mb).toBeGreaterThan(0);
    expect(mb).toBeGreaterThanOrEqual(2 * Math.max(mc, 0));
  });

  it('3. giro igual: coice ≥ 1,3× o do giro oposto; giro oposto: um bey ganha giro em ≥ 1,3× mais choques', () => {
    const p = banc.spec(PEGASUS);
    const medir = (b: BeySpec) => {
      const qs = sequencias(p, b, 50);
      const dv = (q: Sequencia, i: 0 | 1) => Math.hypot(q.depois!.vh[i][0] - q.antes.vh[i][0], q.depois!.vh[i][1] - q.antes.vh[i][1]);
      const coice = qs.reduce((s, q) => s + (dv(q, 0) + dv(q, 1)) / 2, 0) / qs.length;
      const ganho = qs.filter((q) => q.depois!.giro[0] > q.antes.giro[0] || q.depois!.giro[1] > q.antes.giro[1]).length / qs.length;
      return { coice, ganho, n: qs.length };
    };
    const igual = medir(p), oposto = medir(espelhado(p));
    registrar(3, `giro igual: coice ${igual.coice.toFixed(3)} m/s, ganho ${(100 * igual.ganho).toFixed(0)}% (${igual.n}); ` +
      `oposto: coice ${oposto.coice.toFixed(3)} m/s, ganho ${(100 * oposto.ganho).toFixed(0)}% (${oposto.n})`);
    expect(igual.coice).toBeGreaterThanOrEqual(1.3 * oposto.coice);
    expect(oposto.ganho).toBeGreaterThanOrEqual(1.3 * igual.ganho);
  });
});
