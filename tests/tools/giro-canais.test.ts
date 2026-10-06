// claude---(giro-ldrago) o orçamento por canal fecha em giro inicial − final e o contorno do L-Drago aparece nos canais de contorno
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarContexto } from '../../src/tools/visao/batalha.ts';
import { CANAIS } from '../../src/tools/diag/giro-canais/canais.ts';
import { rodarCanais } from '../../src/tools/diag/giro-canais/solo.ts';

const ctx = criarContexto(await carregarDadosNode(), 'bb10');

describe('giro-canais: perda de giro de um bey sozinho', () => {
  for (const arcade of [false, true]) {
    it(`${arcade ? 'Arcade' : 'física pura'}: a soma dos canais fecha em inicial − final (±0,5%)`, () => {
      const s = rodarCanais(ctx, 'l-drago-destroy-f-s', 1, arcade, 4);
      const soma = CANAIS.reduce((a, c) => a + s.canais[c], 0), perda = s.inicial - s.final;
      expect(perda).toBeGreaterThan(50);
      expect(Math.abs(soma - perda)).toBeLessThan(0.005 * s.inicial);
    });
  }

  it('um bey de controle (Libra) não toca o contorno no estádio; o L-Drago, sim, até 8 s', () => {
    const contorno = (id: string) => {
      const c = rodarCanais(ctx, id, 1, false, 8).canais;
      return Math.abs(c.rodaPisoBorracha) + Math.abs(c.rodaPisoPlastico) + Math.abs(c.paredeBorracha) + Math.abs(c.paredePlastico);
    };
    expect(contorno('flame-libra-t125es')).toBe(0);
    expect(contorno('l-drago-destroy-f-s')).toBeGreaterThan(100);
  });
});
