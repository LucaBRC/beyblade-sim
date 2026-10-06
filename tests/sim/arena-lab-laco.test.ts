// claude---(arena-lab)
// Teste 6 (é uma pergunta): o laço de atrito da roda aparece numa parede vertical lisa?
// - Montagem: bey com a ponta lisa (o chão não freia nem empurra), encostado na parede vertical, andando tangente.
// - Física: a parede segura a órbita com N = m·v²/r_ef. A borda da roda gira a ωR ≫ v, então o atrito vale μN e
//   empurra o bey para a frente quando o giro e a órbita têm sentidos opostos (giro direito, ω para baixo, e
//   órbita anti-horária: a borda de fora anda para trás e o atrito puxa para a frente) e freia quando têm o
//   mesmo sentido. Daí dv/dt = ±μ·v²/r_ef. Sentidos vistos de cima (+y); sentido +1 é o giro direito, horário
//   (mundo.ts); a direção π/2 em x > 0 é órbita horária (L_y = −x·m·v < 0).
// - Asserts da lei (±2%; a concordância medida é de 0,2%):
//   - no sentido que empurra, v = v0/(1 − μ·v0·t/r_ef): dobra em t*/2, com t* = r_ef/(μ·v0);
//   - no sentido que freia, v(3 s) = v0/(1 + μ·v0·t/r_ef).
// - Asserts de invariantes:
//   - a energia mecânica total (translação + giro + m·g·y) não sobe;
//   - o deslize no ponto de contato com a parede não troca de sinal: o atrito leva o deslize a zero e para ali.
//     A folga é de 1 cm/s, um tick de atrito a 5 m/s (μ·v²/r_ef·dt ≈ 0,011 m/s).
// - Relato: o tempo para quadruplicar e o teto (o laço só para quando a roda passa a rolar na parede, v ≈ ωR).
import { describe, it, expect } from 'vitest';
import { add, cross, dot, sub } from '../../src/core/vec3.ts';
import { omega } from '../../src/sim/corpo.ts';
import type { BeySpec } from '../../src/sim/bey-spec.ts';
import { enfileirar, passo, DT, GRAVIDADE } from '../../src/sim/mundo.ts';
import type { ParContato } from '../../src/sim/materiais.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { compilarMateriais } from '../../src/content/compilar-materiais.ts';
import { compilarEstadioLab } from '../../src/content/compilar-lab.ts';
import { cascoDoPerfil } from '../../src/sim/contorno.ts';
import { mundoLab, parametrosLab, specCentrado } from './apoio-lab.ts';

const dados = await carregarDadosNode();
const materiais = compilarMateriais(dados);
const PAR: ParContato = compilarEstadioLab(dados.laboratorios.get('lab-padrao')!, dados.tuning).parametros.parede!.contato.metal;
const RAIO = 0.3, OMEGA = 600, SEGUNDOS = 3;
const pegasus = compilarBey('storm-pegasus-105rf', dados);
const lisoPegasus: BeySpec = { ...pegasus, ponta: { ...pegasus.ponta, atrito: 0 } };

interface Laco {
  tDobra: number | null; tQuadruplica: number | null; vMax: number; vFim: number; subidaEnergia: number; deslizeInicial: number; deslizeInvertido: number;
  previsto: number
}

/** `direcao` π/2, a partir de x > 0, é órbita horária vista de cima; −π/2, anti-horária. */
function correr(spec: BeySpec, v0: number, direcao = Math.PI / 2): Laco {
  const R = Math.max(...cascoDoPerfil(spec).map((k) => k.raio));
  const rEf = RAIO - R;
  const m = mundoLab(parametrosLab({ raio: RAIO, parede: PAR }), [spec], materiais);
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { x: rEf - 0.0002, z: 0, inclinacao: 0, direcao, velocidade: v0, omega: OMEGA, alturaQueda: 0 } });
  passo(m);
  const c = m.corpos[0]!;
  const energia = () => 0.5 * c.spec.massa * dot(c.v, c.v) + 0.5 * dot(omega(c), c.L) + c.spec.massa * GRAVIDADE * c.p.y;
  const tangente = () => (c.p.x * c.v.z - c.p.z * c.v.x) / Math.hypot(c.p.x, c.p.z);
  /** deslize tangente no ponto de contato com a parede de maior impulso do tick, ou null sem contato */
  const deslize = (): number | null => {
    const { coleta, impulsos } = m.ultimoPasso!;
    let melhor = -1, k = -1;
    for (const g of coleta.grupos) if (g.chave >= 2) for (let i = g.inicio; i < g.fim; i++) if ((impulsos[i] as number) > melhor) {
      melhor = impulsos[i] as number; k = i;
    }
    if (k < 0 || melhor <= 0) return null;
    const ponto = coleta.contatos[k]!.ponto, r = Math.hypot(c.p.x, c.p.z);
    return dot(add(c.v, cross(omega(c), sub(ponto, c.p))), { x: -c.p.z / r, y: 0, z: c.p.x / r });
  };
  let eMax = energia(), subidaEnergia = 0, vMax = 0, deslizeInicial = 0, deslizeInvertido = -Infinity;
  let tDobra: number | null = null, tQuadruplica: number | null = null;
  for (let t = 1; t <= SEGUNDOS / DT && c.ativo; t++) {
    passo(m);
    const e = energia(), vt = Math.abs(tangente());
    subidaEnergia = Math.max(subidaEnergia, (e - eMax) / eMax);
    eMax = Math.max(eMax, e);
    const d = deslize();
    if (d !== null && deslizeInicial === 0) deslizeInicial = d;
    if (d !== null) deslizeInvertido = Math.max(deslizeInvertido, -Math.sign(deslizeInicial) * d);
    vMax = Math.max(vMax, vt);
    if (tDobra === null && vt >= 2 * v0) tDobra = t * DT;
    if (tQuadruplica === null && vt >= 4 * v0) tQuadruplica = t * DT;
  }
  return { tDobra, tQuadruplica, vMax, vFim: Math.abs(tangente()), subidaEnergia, deslizeInicial, deslizeInvertido, previsto: rEf / (PAR.atrito * v0) };
}

const fmt = (x: number | null) => (x === null ? '—' : `${x.toFixed(3)} s`);

describe('teste 6: laço de atrito da roda na parede vertical lisa', () => {
  const casos = [
    ['sintético, giro direito, órbita horária', specCentrado(), Math.PI / 2, 'freia'],
    ['sintético, giro esquerdo, órbita horária', specCentrado({ sentido: -1 }), Math.PI / 2, 'empurra'],
    ['Storm Pegasus (direito), ponta lisa, órbita horária', lisoPegasus, Math.PI / 2, 'freia'],
    ['Storm Pegasus (direito), ponta lisa, órbita anti-horária', lisoPegasus, -Math.PI / 2, 'empurra'],
  ] as const;
  for (const [nome, spec, direcao, efeito] of casos) {
    it.each([0.5, 1])(`${nome}, v0 %s m/s: ${efeito} pela lei μ·v²/r_ef (±2%); a energia não sobe e o deslize na parede não troca de sinal`, (v0) => {
      const r = correr(spec, v0, direcao);
      console.log(`[laço ${nome}] v0 ${v0}: μ ${PAR.atrito} · t* ${r.previsto.toFixed(3)} s (dobra prevista em ${(r.previsto / 2).toFixed(3)} s, ×4 em ${
        (0.75 * r.previsto).toFixed(3)
      } s) · ` +
        `medido: dobra ${fmt(r.tDobra)}, ×4 ${
          fmt(r.tQuadruplica)
        } · v máx ${r.vMax.toFixed(3)} · v em ${SEGUNDOS} s ${r.vFim.toFixed(3)} m/s (no freio, a lei dá v0/(1 + μ·v0·t/r_ef) = ${
          (v0 / (1 + SEGUNDOS / r.previsto)).toFixed(3)
        }) · ` +
        `subida de energia ${
          (r.subidaEnergia * 100).toExponential(2)
        }% · deslize no contato ${r.deslizeInicial.toFixed(3)} m/s, máximo do outro lado ${r.deslizeInvertido.toFixed(4)} m/s`);
      if (efeito === 'empurra') expect(Math.abs(r.tDobra! / (r.previsto / 2) - 1)).toBeLessThan(0.02);
      else expect(Math.abs(r.vFim / (v0 / (1 + SEGUNDOS / r.previsto)) - 1)).toBeLessThan(0.02);
      expect(r.subidaEnergia).toBeLessThan(1e-6);
      expect(r.deslizeInvertido).toBeLessThan(0.01);
    });
  }
});
