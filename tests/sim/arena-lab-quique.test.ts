// claude---(arena-lab)
// Teste-referência 1: quique na parede vertical. Bey sem giro (10 rad/s: abaixo de 5 o sim o dá como parado)
// a v ∈ {0,5; 1; 2} m/s, perpendicular. A velocidade de volta bate com o e(v) do par da parede (±2%).
// Sintético: faixa centrada no centro de massa e ponta lisa (o e do ponto é o do centro). Bey real: o e vale
// no ponto de contato (a roda não está na altura do centro de massa); o centro de massa sai à parte.
import { describe, it, expect } from 'vitest';
import { add, cross, dot, sub } from '../../src/core/vec3.ts';
import type { Vec3 } from '../../src/core/vec3.ts';
import { omega } from '../../src/sim/corpo.ts';
import { cascoDoPerfil } from '../../src/sim/contorno.ts';
import type { BeySpec } from '../../src/sim/bey-spec.ts';
import { enfileirar, passo } from '../../src/sim/mundo.ts';
import type { ParContato } from '../../src/sim/materiais.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { compilarMateriais } from '../../src/content/compilar-materiais.ts';
import { compilarEstadioLab } from '../../src/content/compilar-lab.ts';
import { mundoLab, parametrosLab, restituicaoEm, specCentrado } from './apoio-lab.ts';

const dados = await carregarDadosNode();
const materiais = compilarMateriais(dados);
/** o par da parede do lab-padrao (plástico) contra o metal da roda */
const PAR: ParContato = compilarEstadioLab(dados.laboratorios.get('lab-padrao')!, dados.tuning).parametros.parede!.contato.metal;

interface Quique { vIn: number; vOut: number; vnIn: number; vnOut: number }

/** Lança para +x a 3 mm da parede vertical em 300 mm (o atrito da ponta real quase não freia); mede o centro e o ponto. */
function quicar(spec: BeySpec, v: number): Quique {
  const m = mundoLab(parametrosLab({ parede: PAR }), [spec], materiais);
  const x = 0.3 - Math.max(...cascoDoPerfil(spec).map((k) => k.raio)) - 0.003;
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { x, z: 0, inclinacao: 0, direcao: 0, velocidade: v, omega: 10, alturaQueda: 0 } });
  const c = m.corpos[0]!;
  let vIn = 0, vnIn = 0, vnOut = 0, depois = 0;
  for (let t = 0; t < 4000 && depois < 40; t++) {
    const v0 = c.v, w0 = omega(c), p0 = c.p;
    const vx = c.v.x;
    passo(m);
    const coleta = m.ultimoPasso!.coleta, imp = m.ultimoPasso!.impulsos;
    const naParede = coleta.grupos.filter((g) => g.chave >= 2).flatMap((g) => Array.from({ length: g.fim - g.inicio }, (_, i) => g.inicio + i));
    const comImpulso = naParede.filter((i) => (imp[i] as number) > 0);
    if (comImpulso.length && vnIn === 0) {
      vIn = vx;
      // o ponto que mais empurrou: velocidade normal antes e depois do tick, com r do começo do tick
      const k = coleta.contatos[comImpulso.reduce((a, b) => ((imp[b] as number) > (imp[a] as number) ? b : a))]!;
      const r = sub(k.ponto, p0);
      const vp = (vel: Vec3, w: Vec3) => dot(add(vel, cross(w, r)), k.normal);
      vnIn = -vp(v0, w0); vnOut = vp(c.v, omega(c));
    }
    if (vnIn !== 0 && !comImpulso.length && c.v.x < 0) depois++;
  }
  return { vIn, vOut: -c.v.x, vnIn, vnOut };
}

describe('teste-referência 1: quique na parede vertical', () => {
  it.each([0.5, 1, 2])('sintético a %s m/s: volta com e(v)·v (±2%)', (v) => {
    const q = quicar(specCentrado(), v);
    const e = restituicaoEm(PAR, q.vIn);
    console.log(
      `[quique sintético] v ${v}: entra ${q.vIn.toFixed(4)} sai ${q.vOut.toFixed(4)} m/s · razão ${(q.vOut / q.vIn).toFixed(4)} · e(v) ${e.toFixed(4)}`
    );
    expect(Math.abs(q.vOut / q.vIn / e - 1)).toBeLessThan(0.02);
  });

  it.each([0.5, 1, 2])('Storm Pegasus a %s m/s: no ponto de contato, volta com e(v) (±2%); centro de massa à parte', (v) => {
    const q = quicar(compilarBey('storm-pegasus-105rf', dados), v);
    const e = restituicaoEm(PAR, q.vnIn);
    console.log(
      `[quique Pegasus] v ${v}: ponto ${q.vnIn.toFixed(4)} → ${q.vnOut.toFixed(4)} (razão ${
        (q.vnOut / q.vnIn).toFixed(4)
      }, e(v) ${e.toFixed(4)}) · centro ${q.vIn.toFixed(4)} → ${q.vOut.toFixed(4)} (razão ${(q.vOut / q.vIn).toFixed(4)})`
    );
    expect(Math.abs(q.vnOut / q.vnIn / e - 1)).toBeLessThan(0.02);
  });
});
