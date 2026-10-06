// claude---(arena-lab)
// Teste-referência 3: choque frontal no disco central plano, sem giro (10 rad/s). Ponta lisa: no plano, o chão
// só empurra na vertical, então o momento linear horizontal se conserva (±1e-9, relativo a m·v) e a
// velocidade relativa de volta é e(v) do par (metal × metal, com escoamento). Sintético: roda na altura do
// centro de massa. Beys reais sem atrito na ponta: o momento se conserva igual; o e do centro sai à parte.
import { describe, it, expect } from 'vitest';
import type { BeySpec } from '../../src/sim/bey-spec.ts';
import { enfileirar, passo } from '../../src/sim/mundo.ts';
import { parDe } from '../../src/sim/materiais.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { compilarMateriais } from '../../src/content/compilar-materiais.ts';
import { mundoLab, parametrosLab, restituicaoEm, specCentrado } from './apoio-lab.ts';

const dados = await carregarDadosNode();
const materiais = compilarMateriais(dados);
const liso = (id: string): BeySpec => { const s = compilarBey(id, dados); return { ...s, ponta: { ...s.ponta, atrito: 0 } }; };

/** Os dois de x = ±60 mm, um contra o outro a v; devolve o momento antes e depois e as velocidades em x. */
function chocar(a: BeySpec, b: BeySpec, v: number) {
  const m = mundoLab(parametrosLab({ raio: 0.3, parede: null }), [a, b], materiais);
  const lanca = (corpo: number, x: number, direcao: number) => enfileirar(
    m, { tick: 0, tipo: 'lancar', corpo, params: { x, z: 0, inclinacao: 0, direcao, velocidade: v, omega: 10, alturaQueda: 0 } }
  );
  lanca(0, -0.06, 0); lanca(1, 0.06, Math.PI);
  const [c0, c1] = m.corpos as [typeof m.corpos[0], typeof m.corpos[0]];
  const momento = () => ({ x: c0.spec.massa * c0.v.x + c1.spec.massa * c1.v.x, z: c0.spec.massa * c0.v.z + c1.spec.massa * c1.v.z });
  passo(m); // lança
  const antes = momento(), vRel = c0.v.x - c1.v.x;
  let choques = 0, livres = 0;
  for (let t = 0; t < 2000 && livres < 40; t++) {
    const f = passo(m);
    choques += f.filter((x) => x.tipo === 'choque').length;
    if (choques && !m.emContato.size) livres++;
  }
  return { antes, depois: momento(), vRel, vRelDepois: c1.v.x - c0.v.x, choques };
}

describe('teste-referência 3: choque frontal no centro plano', () => {
  const par = parDe(materiais, 'metal', 'metal');
  it.each([0.5, 1, 2])('sintético a %s m/s cada: momento conservado (±1e-9) e volta com e(v) do par (±2%)', (v) => {
    const r = chocar(specCentrado(), specCentrado(), v);
    const escala = 0.04 * v;
    const e = restituicaoEm(par, r.vRel);
    console.log(
      `[choque sintético] v ${v}: Δp (${
        ((r.depois.x - r.antes.x) / escala).toExponential(2)
      }, ${
        ((r.depois.z - r.antes.z) / escala).toExponential(2)
      }) · v rel ${r.vRel.toFixed(4)} → ${r.vRelDepois.toFixed(4)} · razão ${(r.vRelDepois / r.vRel).toFixed(4)} · e(v) ${e.toFixed(4)}`
    );
    expect(r.choques).toBe(1);
    expect(Math.abs(r.depois.x - r.antes.x) / escala).toBeLessThan(1e-9);
    expect(Math.abs(r.depois.z - r.antes.z) / escala).toBeLessThan(1e-9);
    expect(Math.abs(r.vRelDepois / r.vRel / e - 1)).toBeLessThan(0.02);
  });

  it.each([0.5, 1, 2])('Storm Pegasus × Meteo L-Drago (ponta lisa) a %s m/s: momento conservado (±1e-9); e do centro relatado', (v) => {
    const a = liso('storm-pegasus-105rf'), b = liso('meteo-l-drago-lw105lf');
    const r = chocar(a, b, v);
    const escala = Math.max(a.massa, b.massa) * v;
    console.log(
      `[choque P×L] v ${v}: Δp (${
        ((r.depois.x - r.antes.x) / escala).toExponential(2)
      }, ${
        ((r.depois.z - r.antes.z) / escala).toExponential(2)
      }) · choques ${r.choques} · v rel ${r.vRel.toFixed(4)} → ${r.vRelDepois.toFixed(4)} (razão ${(r.vRelDepois / r.vRel).toFixed(4)}; e(v) metal × metal ${
        restituicaoEm(par, r.vRel).toFixed(4)
      })`
    );
    expect(Math.abs(r.depois.x - r.antes.x) / escala).toBeLessThan(1e-9);
    expect(Math.abs(r.depois.z - r.antes.z) / escala).toBeLessThan(1e-9);
  });
});
