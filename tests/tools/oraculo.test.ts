// claude---(oraculo-mujoco)
// Oráculo MuJoCo: lê os JSONs que o Python gravou (oraculo/resultados/) e roda só o lado nosso.
// Não chama Python. Tolerâncias decididas antes de olhar os números (ver oraculo/LEIA-ME.md);
// se falhar, investigue: não alargue.
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { CENARIOS, corpoDoOraculo } from '../../src/tools/oraculo/parametros.ts';
import { conferirParametros, lerResultado } from '../../src/tools/oraculo/resultados.ts';
import { nossoPrecessao } from '../../src/tools/oraculo/nosso-precessao.ts';
import { nossoContensou } from '../../src/tools/oraculo/nosso-contensou.ts';
import { nossoChoque } from '../../src/tools/oraculo/nosso-choque.ts';

const corpo = corpoDoOraculo(await carregarDadosNode());
const precessao = lerResultado('precessao');
const contensou = lerResultado('contensou');
const choque = lerResultado('choque');

describe('oráculo MuJoCo: os resultados gravados valem para os números atuais', () => {
  it.each(['precessao', 'contensou', 'choque'] as const)('%s', (nome) => {
    const r = lerResultado(nome);
    expect(r, `falta oraculo/resultados/${nome}.json`).not.toBeNull();
    expect(conferirParametros(r!, corpo, nome)).toBeNull();
  });
});

describe('oráculo 1: precessão do pião pesado', () => {
  it.each(CENARIOS.precessao.raios)('R = %s m: nosso dentro de 1% do MuJoCo convergido (0,1 ms)', (raio) => {
    const ref = precessao!.linhas.find((x) => x.raio === raio && x.integrador === precessao!.referencia.integrador && x.dt === precessao!.referencia.dt)!;
    expect(Math.abs(nossoPrecessao(corpo, raio).precessao / ref.precessao - 1)).toBeLessThan(0.01);
  });

  it('R = 0,1 mm: nosso dentro de 1% de m·g·ℓ/(I3·ω3) (pivô quase fixo, como o portão)', () => {
    const raio = CENARIOS.precessao.raios[0];
    const an = precessao!.linhas.find((x) => x.raio === raio)!.analitico;
    expect(Math.abs(nossoPrecessao(corpo, raio).precessao / an.lenta - 1)).toBeLessThan(0.01);
  });
});

describe('oráculo 2: efeito Contensou', () => {
  it('o lado nosso roda e dá números finitos; o MuJoCo fica na borda do cone elíptico', () => {
    for (const p of nossoContensou(corpo)) {
      expect(Number.isFinite(p.forca) && Number.isFinite(p.torque)).toBe(true);
      expect(p.ticks).toBeGreaterThan(0);
    }
    for (const p of contensou!.pontos) expect(Math.abs(p.naBorda - 1)).toBeLessThan(1e-3);
  });

  it('a integral exata bate com a série de Leine & Glocker longe de u = 1', () => {
    for (const p of contensou!.pontos) {
      if (p.serie === null || p.uMedio === null || Math.abs(p.uMedio - 1) < 0.5) continue;
      expect(Math.abs(p.integral.forca - p.serie)).toBeLessThan(1e-3);
    }
  });

  it.todo('quando o Contensou entrar no sim: nosso F/(μN) e M/(μN·a) a ±0,02 da integral em cada u');
});

describe('oráculo 3: choque de dois discos girando', () => {
  const K = CENARIOS.choque;
  const desliza = choque!.casos.filter((c) => !c.analitico.gruda);

  it.each(desliza.map((c) => c.nome))('%s (desliza o choque todo): restituição, coice e troca de giro do impulso analítico', (nome) => {
    const c = choque!.casos.find((x) => x.nome === nome)!;
    const o = nossoChoque(corpo, K.casos.find((k) => k.nome === nome)!);
    const an = c.analitico;
    expect(Math.abs(o.e - K.restituicao)).toBeLessThan(0.005);
    expect(Math.abs(o.vzA / -an.vyA - 1)).toBeLessThan(0.01); // lateral do nosso (z) = −y do MuJoCo
    // o braço do contato especulativo incluía a folga do tick (≤ v_rel·dt / R = 4,4%): 5% no Δω (claude---(manifold) hoje o ponto fica no meio da folga)
    expect(Math.abs((o.wA - o.wA0) / (an.wA - o.wA0) - 1)).toBeLessThan(0.05);
    expect(Math.abs((o.wB - o.wB0) / (an.wB - o.wB0) - 1)).toBeLessThan(0.05);
  });

  // claude---(manifold) era todo (−8%: o braço de B no contato especulativo incluía a folga); com o ponto no meio da folga, −0,13%
  it.each(choque!.casos.filter((c) => c.analitico.gruda).map((c) => c.nome))('%s (gruda): Jt/Jn a ±3% do analítico', (nome) => {
    const c = choque!.casos.find((x) => x.nome === nome)!;
    const o = nossoChoque(corpo, K.casos.find((k) => k.nome === nome)!);
    const jtSobreJn = -o.vzA / (K.velocidade - o.vxA); // impulso lateral / normal em A (lateral do nosso = −y do MuJoCo)
    expect(Math.abs(o.e - K.restituicao)).toBeLessThan(0.005);
    const an = c.analitico, anJtSobreJn = an.vyA / (K.velocidade - an.vxA); // o mesmo em A no analítico (0,1375)
    expect(Math.abs(jtSobreJn / anJtSobreJn - 1)).toBeLessThan(0.03);
  });
});
