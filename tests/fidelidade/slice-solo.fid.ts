// claude---(fidelidade-slice)
// Comportamentos solo do slice: 11 (assinatura de trajetória por ponta), 12 (recuperação do bamboleio) e
// 16 (a ponta ES gira solta). Previsões fixadas antes da calibração: nunca alvo dela. Nunca alargar.
// Cada teste mede tudo primeiro e só depois confere, para o relatório sair completo.
import { describe, it, expect } from 'vitest';
import { rodarSolo } from '../../src/tools/bancada/duelo.ts';
import { perturbar } from '../../src/tools/bancada/lancamentos.ts';
import { criarPrng } from '../../src/core/prng.ts';
import type { BeySpec } from '../../src/sim/bey-spec.ts';
import type { LaunchParams } from '../../src/sim/comandos.ts';
import { eixo, giro } from '../../src/sim/corpo.ts';
import { dot } from '../../src/core/vec3.ts';
import { inclinacao, DT } from '../../src/sim/mundo.ts';
import { MODELOS } from '../../src/sim/tips/index.ts';
import { raioGiroEfetivo } from '../../src/sim/ponta-solta.ts';
import { banc, PEGASUS, LDRAGO, LEONE, LIBRA, registrar, picos, mediana, sementes } from './apoio.ts';

const grau = Math.PI / 180;
const fimDe = (solo: ReturnType<typeof rodarSolo>, teto: number) =>
  solo.fim ? `${solo.fim.tipo === 'parou' ? solo.fim.motivo : solo.fim.tipo} em ${(solo.ticks * DT).toFixed(1)} s` : `girando aos ${teto} s`;

describe('fidelidade: slice, um bey só', () => {
  // Fonte (Beywiki/WBO): RF e LF são rápidas e viajam em flor; WB anda mais perto do centro; ES, afiada, fica
  // no centro. Janela de 1 a 10 s: todos saem de r = 120 mm, e o primeiro segundo (assentar e descer a
  // rampa) puxaria a WB e a ES para fora. Raio médio do centro de massa (amostra a cada 10 ticks) e pétalas
  // com o relevo de 10 mm do teste 1; mediana das sementes 1–5 por bey. Se o bey sai ou para antes de 10 s
  // (o "risco de auto-KO" da RF), usa o trecho que existe e registra o fim. Limite: RF > WB, LF > WB e
  // WB > ES, cada uma com folga de 10 mm (o relevo de pétala do teste 1, o dobro dos ±5 mm da perturbação).
  it('11. raio médio de 1 a 10 s: RF e LF > WB + 10 mm e WB > ES + 10 mm (mediana das sementes 1–5)', () => {
    const porPonta = ([[PEGASUS, 'RF'], [LDRAGO, 'LF'], [LEONE, 'WB'], [LIBRA, 'ES']] as const).map(([bey, ponta]) => {
      const medidas = sementes(5).map((s) => {
        const r: number[] = [];
        const solo = rodarSolo(banc, bey, s, {
          tetoSegundos: 10,
          aoPasso: (m) => { if (m.tick >= 1 / DT && m.tick % 10 === 0 && m.corpos[0]!.ativo) r.push(Math.hypot(m.corpos[0]!.p.x, m.corpos[0]!.p.z)); },
        });
        const n = picos(r, 0.01), medio = r.length ? r.reduce((a, b) => a + b, 0) / r.length : NaN;
        registrar(11, `${ponta} (${bey}) semente ${s}: r médio ${(medio * 1000).toFixed(0)} mm, ${n} pétalas, ${fimDe(solo, 10)}`);
        return { n, medio };
      });
      const raio = mediana(medidas.map((x) => x.medio)), petalas = mediana(medidas.map((x) => x.n));
      registrar(11, `${ponta}: mediana r médio ${(raio * 1000).toFixed(0)} mm, ${petalas} pétalas`);
      return raio;
    });
    const [rf, lf, wb, es] = porPonta as [number, number, number, number];
    expect(rf).toBeGreaterThanOrEqual(wb + 0.01);
    expect(lf).toBeGreaterThanOrEqual(wb + 0.01);
    expect(wb).toBeGreaterThanOrEqual(es + 0.01);
  });

  // Fonte (Beywiki/WBO): "ES desestabiliza fácil e recupera mal"; WB rende bem e recupera. Lançado do centro
  // (inclinação contra a vertical; o bey inclinado rola e chega a ~100–120 mm do centro, na rampa, então o
  // ângulo com a normal vai junto no relatório, só como informação), a 15° e parado, com a perturbação da semente (±3°, ±5 mm, ±8% no giro) para as sementes não darem a mesma
  // corrida. Recuperou = a inclinação fica < 3° por 0,5 s seguidos (sem isso, a nutação contaria); teto de
  // 10 s, quem não recupera fica com ∞. Limite: a WB recupera (mediana finita) e a ES leva ≥ 1,25× a mediana
  // da WB ou não recupera (a convenção de 1,25× dos testes 3 e 9).
  it('12. lançado a 15° do centro: a WB volta a < 3° e a ES leva ≥ 1,25× mais ou não volta (sementes 1–5)', () => {
    const base: LaunchParams = { x: 0, z: 0, inclinacao: 15 * grau, direcao: 0, velocidade: 0, omega: banc.omegaLancador, alturaQueda: 0.01 };
    const fica = Math.round(0.5 / DT);
    const recuperacao = (bey: string, ponta: string) => mediana(sementes(5).map((s) => {
      const inc: number[] = [];
      let rMax = 0, normal = NaN; // só informação: quanto o bey sai do centro e o ângulo com a normal do chão
      const solo = rodarSolo(banc, bey, s, {
        params: perturbar(base, criarPrng(s)), tetoSegundos: 10,
        aoPasso: (m) => {
          const c = m.corpos[0]!;
          if (!c.ativo) return;
          inc.push(inclinacao(c));
          if (m.tick >= 1 / DT) rMax = Math.max(rMax, Math.hypot(c.p.x, c.p.z));
          normal = Math.acos(Math.min(1, dot(eixo(c), m.chao.normal(c.p.x, c.p.z))));
        },
      });
      let t = Infinity;
      for (let i = 0, seguidos = 0; i < inc.length; i++) {
        seguidos = inc[i]! < 3 * grau ? seguidos + 1 : 0;
        if (seguidos >= fica) { t = (i - fica + 1) * DT; break; }
      }
      registrar(12, `${ponta} semente ${s}: ${Number.isFinite(t) ? `< 3° aos ${t.toFixed(2)} s` : 'não voltou a < 3°'}, ` +
        `inclinação aos ${(inc.length * DT).toFixed(1)} s ${((inc.at(-1) ?? NaN) / grau).toFixed(1)}° ` +
        `(${(normal / grau).toFixed(1)}° com a normal), r máximo depois de 1 s ${(rMax * 1000).toFixed(0)} mm, ${fimDe(solo, 10)}`);
      return t;
    }));
    const wb = recuperacao(LEONE, 'WB'), es = recuperacao(LIBRA, 'ES');
    registrar(12, `mediana: WB ${wb.toFixed(2)} s, ES ${es.toFixed(2)} s (${(es / wb).toFixed(2)}×)`);
    expect(Number.isFinite(wb)).toBe(true);
    expect(es).toBeGreaterThanOrEqual(1.25 * wb);
  });

  // Fonte (Beywiki/WBO): a ES tem uma ponta afiada que gira solta, sem rolamento. O modelo (ponta-solta.ts)
  // não guarda o giro da ponta: o torque que chega ao corpo é o menor entre o do chão (μ·N·raioGiro) e o do
  // eixo (μi·N·raioInterno). "A ponta gira com velocidade diferente do corpo" vira a fração dos ticks com a
  // ponta no chão em que o eixo limita (raioGiroEfetivo < raioGiro do contato); na bola o raioGiro é
  // constante, então essa fração só dá 0% ou 100%. A perda de giro é medida de 1 a 21 s (nunca o tempo até
  // parar, que é o alvo do comportamento 4) contra a mesma Libra com a ponta presa. Limite: escorrega em
  // algum tick e a presa perde ≥ 1,1× o que a solta perde (abaixo da convenção de 1,25× porque a fonte não
  // dá tamanho; 10% é o mínimo para separar o efeito da divergência caótica entre duas corridas).
  it('16. Libra: a ponta ES escorrega e a presa perde ≥ 1,1× o giro da solta de 1 a 21 s (sementes 1–3)', () => {
    const solta = banc.spec(LIBRA);
    const presa: BeySpec = { ...solta, id: `${solta.id}-presa`, ponta: { ...solta.ponta, solta: false } };
    const medir = (spec: BeySpec, nome: string) => sementes(3).map((s) => {
      let em1 = NaN, em21 = NaN, comPonta = 0, escorrega = 0;
      const solo = rodarSolo(banc, spec, s, {
        tetoSegundos: 21,
        aoPasso: (m) => {
          const c = m.corpos[0]!;
          if (m.tick === Math.round(1 / DT)) em1 = Math.abs(giro(c));
          if (m.tick === Math.round(21 / DT)) em21 = Math.abs(giro(c));
          const k = c.ativo && c.contato ? MODELOS[spec.ponta.forma].contato(c, m.chao) : null;
          if (!k) return;
          comPonta++;
          if (raioGiroEfetivo(spec.ponta, k.raioGiro) < k.raioGiro) escorrega++;
        },
      });
      const perda = em1 - em21, fracao = comPonta ? escorrega / comPonta : 0;
      registrar(16, `${nome} semente ${s}: ${em1.toFixed(0)} → ${em21.toFixed(0)} rad/s (perde ${perda.toFixed(0)}), ` +
        `eixo limita em ${(100 * fracao).toFixed(0)}% de ${comPonta} ticks com a ponta no chão, ${fimDe(solo, 21)}`);
      return { perda, fracao };
    });
    const p = solta.ponta;
    registrar(16, `μ·raioGiro ${(p.atrito * p.raioGiro * 1000).toFixed(4)} mm × μi·raioInterno ${(p.atritoInterno * p.raioInterno * 1000).toFixed(4)} mm ` +
      `(o eixo só limita se o segundo for menor)`);
    const ms = medir(solta, 'solta'), mp = medir(presa, 'presa');
    const razao = mediana(mp.map((x) => x.perda)) / mediana(ms.map((x) => x.perda));
    registrar(16, `perda mediana: presa/solta ${razao.toFixed(3)}×`);
    expect(Math.max(...ms.map((x) => x.fracao))).toBeGreaterThan(0);
    expect(razao).toBeGreaterThanOrEqual(1.1);
  });
});
