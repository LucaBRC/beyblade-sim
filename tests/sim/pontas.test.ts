// claude---(testes-sim)
import { describe, it, expect } from 'vitest';
import { v, len, sub, dot } from '../../src/core/vec3.ts';
import { fromAxisAngle } from '../../src/core/quat.ts';
import { criarChaoPlano, criarChaoInclinado } from '../../src/sim/chao.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import { MODELOS } from '../../src/sim/tips/index.ts';
import { specTeste } from './apoio.ts';

const grau = Math.PI / 180;

function corpoEm(forma: 'bola' | 'flat', alturaFundo: number, inclinacaoX = 0) {
  const c = criarCorpo(specTeste({ ponta: { forma, raio: forma === 'bola' ? 0.004 : 0.003, raioGiro: 0.0002 } }));
  // girar +Y em torno de +Z inclina o eixo para −x: u = (−sen θ, cos θ, 0); fundo da ponta em (0, alturaFundo, 0)
  c.q = fromAxisAngle(v(0, 0, 1), inclinacaoX);
  const l = c.spec.l;
  c.p = v(-l * Math.sin(inclinacaoX), alturaFundo + l * Math.cos(inclinacaoX), 0);
  return c;
}

describe('ponta bola', () => {
  it('em pé: toca logo abaixo, com a penetração certa', () => {
    const c = corpoEm('bola', -0.0001);
    const k = MODELOS.bola.contato(c, criarChaoPlano());
    expect(k).not.toBeNull();
    expect(k!.profundidade).toBeCloseTo(0.0001, 12);
    expect(k!.ponto.x).toBeCloseTo(0, 12);
    expect(k!.ponto.y).toBeCloseTo(-0.0001, 12);
  });
  it('acima do chão não toca', () => {
    expect(MODELOS.bola.contato(corpoEm('bola', 0.001), criarChaoPlano())).toBeNull();
  });
  it('inclinada 20°: o apoio sai do eixo e fica sob o centro da esfera', () => {
    const c = corpoEm('bola', 0, 20 * grau);
    const k = MODELOS.bola.contato(c, criarChaoPlano())!;
    // o centro da esfera fica em fundo + R·u, então o apoio anda R·sen(20°) para −x
    expect(k.ponto.x).toBeCloseTo(-0.004 * Math.sin(20 * grau), 12);
    expect(k.profundidade).toBeCloseTo(0.004 - 0.004 * Math.cos(20 * grau), 12);
  });
});

describe('ponta flat', () => {
  it('em pé: apoia o disco inteiro (centro, atrito de giro (2/3)·a)', () => {
    const c = corpoEm('flat', -0.0001);
    const k = MODELOS.flat.contato(c, criarChaoPlano())!;
    expect(k.ponto.x).toBeCloseTo(0, 12);
    expect(k.raioGiro).toBeCloseTo((2 / 3) * 0.003, 12);
    expect(k.profundidade).toBeCloseTo(0.0001, 12);
  });
  it('inclinada 10°: apoia na borda, a 3 mm do eixo, com o atrito de borda', () => {
    const c = corpoEm('flat', 0, 10 * grau);
    const centro = v(0, 0, 0);
    const k = MODELOS.flat.contato(c, criarChaoPlano(0.001))!;
    expect(len(sub(k.ponto, centro))).toBeCloseTo(0.003, 9);
    expect(k.raioGiro).toBeCloseTo(0.0002, 12);
    expect(k.ponto.y).toBeLessThan(centro.y);
  });
  it('em pé numa rampa de 30°: apoia na borda do lado de cima', () => {
    const c = corpoEm('flat', 0);
    const chao = criarChaoInclinado(Math.tan(30 * grau), 0, 0.0005); // sobe para +x
    const k = MODELOS.flat.contato(c, chao)!;
    expect(k.ponto.x).toBeCloseTo(0.003, 9);
    expect(dot(k.normal, v(1, 0, 0))).toBeLessThan(0);
    expect(k.profundidade).toBeGreaterThan(0);
  });
});
