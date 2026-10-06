// claude---(balanceamento-v3) o equilíbrio de massa no choque (toggle arcade.equilibrio): desligado é o jogo de hoje; ligado, o leve toma menos recuo e menos
// inclinação
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade, comArcade } from '../../src/content/compilar-arcade.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { compilarMateriais } from '../../src/content/compilar-materiais.ts';
import { numerosArcade, regrasArcade, type RegrasArcade } from '../../src/regras/arcade.ts';
import { fatorEquilibrio } from '../../src/regras/arcade-equilibrio.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { enfileirar, passo, hashMundo } from '../../src/sim/mundo.ts';
import { criarMundoDeJogo } from '../../src/regras/mundo.ts'; // claude---(a2-ganchos)
import { giro } from '../../src/sim/corpo.ts';

const dados = await carregarDadosNode();
const PESADO = 'blitz-striker-100rsf', LEVE = 'grand-cetus-wd145rs'; // 49,8 g e 37,2 g
const comEq = (recuo: number, inclinacao: number, elastico = 0, teto = 0.1) => compilarArcade(
  {
    ...dados,
    tuning: {
      ...dados.tuning, 'arcade.equilibrio.recuo': recuo, 'arcade.equilibrio.inclinacao': inclinacao, 'arcade.equilibrio.elastico': elastico,
      'arcade.equilibrio.tetoElastico': teto
    }
  }
);

/** o choque do atacante (corpo 0, a 1 m/s) no alvo parado, em chão plano; devolve |Δv| e a fração horizontal do L de cada um ao fim do 1º contato */
function choque(arcade: ReturnType<typeof compilarArcade>, atacante: string, alvo: string) {
  const specs = [atacante, alvo].map((id, i) => comArcade(compilarBey(id, dados), arcade, i));
  const m = criarMundoDeJogo(
    { chao: criarChaoPlano(), beys: specs, semente: 1, materiais: compilarMateriais(dados), arcade: arcade.regras as Partial<RegrasArcade> }
  );
  const base = { z: 0, inclinacao: 0, omega: 500, alturaQueda: 0, fase: 0 };
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...base, x: -0.04, direcao: 0, velocidade: 1 } });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 1, params: { ...base, x: 0.025, direcao: 0, velocidade: 0 } });
  let tocou = false;
  for (let t = 0; t < 2000; t++) {
    passo(m);
    if (m.emContato.size > 0) tocou = true;
    if (tocou && m.emContato.size === 0) break;
  }
  const f = (i: number) => {
    const c = m.corpos[i]!;
    return { v: Math.sqrt(c.v.x ** 2 + c.v.z ** 2), tilt: Math.sqrt(c.L.x ** 2 + c.L.z ** 2) / Math.sqrt(c.L.x ** 2 + c.L.y ** 2 + c.L.z ** 2) };
  };
  return { a: f(0), b: f(1), hash: hashMundo(m) };
}

describe('equilíbrio de massa: desligado é o jogo de hoje', () => {
  it('os dois padrões são 0; zero não entra no objeto das regras nem no hash', () => {
    expect(dados.tuning['arcade.equilibrio.recuo']).toBe(0);
    expect(dados.tuning['arcade.equilibrio.inclinacao']).toBe(0);
    expect('equilibrio' in compilarArcade(dados).regras).toBe(false);
    expect(comEq(2, 0).regras.equilibrio).toEqual({ recuo: 2, inclinacao: 0, elastico: 0, tetoElastico: 0.1 });
    expect('equilibrio' in comEq(0, 0, 0, 0.5).regras).toBe(false); // o teto sozinho não liga nada
    const corpos = [{ atk: 1.5, def: 0.7, sta: 1.2 }];
    expect(numerosArcade(regrasArcade({ corpos }))).toEqual(numerosArcade(regrasArcade({ corpos, equilibrio: undefined })));
    expect(
      numerosArcade(regrasArcade({ corpos, equilibrio: { recuo: 1, inclinacao: 2, elastico: 3, tetoElastico: 0.2 } }))
    ).toEqual([...numerosArcade(regrasArcade({ corpos })), -13, 1, 2, 3, 0.2]);
  });
  it('β fora de [0, 4] é recusado', () => {
    expect(() => regrasArcade({ equilibrio: { recuo: -1, inclinacao: 0, elastico: 0, tetoElastico: 0 } })).toThrow('equilibrio');
    expect(() => regrasArcade({ equilibrio: { recuo: 0, inclinacao: 5, elastico: 0, tetoElastico: 0 } })).toThrow('equilibrio');
  });
  it('sem o campo e o mesmo choque, bit a bit (o hash não muda)', () => {
    expect(choque(compilarArcade(dados), PESADO, LEVE).hash).toBe(choque(comEq(0, 0), PESADO, LEVE).hash);
  });
});

describe('equilibrio de massa: o fator', () => {
  it('1 com massas iguais ou β = 0; o leve < 1 e o pesado > 1, somando 2; preso em [0,4; 1,6]', () => {
    expect(fatorEquilibrio(3, 40, 40)).toBe(1);
    expect(fatorEquilibrio(0, 37, 50)).toBe(1);
    const l = fatorEquilibrio(2, 37.2, 49.8), p = fatorEquilibrio(2, 49.8, 37.2);
    expect(l).toBeLessThan(1); expect(p).toBeGreaterThan(1); expect(l + p).toBeCloseTo(2, 12);
    expect(fatorEquilibrio(4, 1, 100)).toBe(0.4); expect(fatorEquilibrio(4, 100, 1)).toBe(1.6);
  });
});

describe('equilibrio de massa: no choque', () => {
  it('o recuo: com β > 0 o leve (alvo) sai mais devagar e o pesado (atacante) mais rápido que sem', () => {
    const sem = choque(comEq(0, 0), PESADO, LEVE), com = choque(comEq(3, 0), PESADO, LEVE);
    expect(com.b.v).toBeLessThan(sem.b.v);
    expect(com.a.v).not.toBe(sem.a.v);
  });
  it('a inclinação: com β > 0 o leve (alvo) inclina menos que sem', () => {
    const sem = choque(comEq(0, 0), PESADO, LEVE), com = choque(comEq(0, 3), PESADO, LEVE);
    expect(com.b.tilt).toBeLessThan(sem.b.tilt);
  });
  it('o elástico: quem passa do teto de giro perde giro; dentro do teto, nada; sem a regra, nada', () => {
    const roda = (arc: ReturnType<typeof compilarArcade>, w: [number, number]) => {
      const specs = [PESADO, LEVE].map((id, i) => comArcade(compilarBey(id, dados), arc, i));
      const m = criarMundoDeJogo(
        { chao: criarChaoPlano(), beys: specs, semente: 1, materiais: compilarMateriais(dados), arcade: arc.regras as Partial<RegrasArcade> }
      );
      w.forEach(
        (omega, i) => enfileirar(
          m,
          { tick: 0, tipo: 'lancar', corpo: i, params: { z: 0, inclinacao: 0, omega, alturaQueda: 0, fase: 0, x: i ? 0.1 : -0.1, direcao: 0, velocidade: 0 } }
        )
      );
      for (let t = 0; t < 200; t++) passo(m);
      return m.corpos.map((c) => Math.abs(giro(c)));
    };
    const sem = roda(comEq(0, 0), [500, 300]), com = roda(comEq(0, 0, 4, 0.1), [500, 300]);
    expect(com[0]!).toBeLessThan(sem[0]!); // 500 é 1,67 × o outro: acima do teto
    expect(com[1]!).toBeCloseTo(sem[1]!, 9); // o de menos giro não é tocado
    const igual = roda(comEq(0, 0, 4, 0.1), [400, 380]), igualSem = roda(comEq(0, 0), [400, 380]);
    expect(igual[0]!).toBeCloseTo(igualSem[0]!, 9); // 1,05 × o outro: dentro do teto
  });
});
