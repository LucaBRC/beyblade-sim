// claude---(quina-pontas)
import { describe, it, expect } from 'vitest';
import type { Par } from '../../pipeline/quina/ajuste.ts';
import { ajustarCirculo, perfilInferior, quinaDoPerfil } from '../../pipeline/quina/ajuste.ts';
import { rhoDeTheta, thetaAutoconsistente, thetaFechado, thetaFixo } from '../../pipeline/quina/contato.ts';
import { cobertura, suporte } from '../../pipeline/quina/face.ts';
import { medirPonta } from '../../pipeline/quina/medir.ts';
import { raioExterno, verticesUnicos } from '../../pipeline/quina/vertices.ts';
import { perfilSintetico, revolver } from './quina-malha.ts';

const A = 2, RQ = 0.5;
const fina = revolver(perfilSintetico(A, RQ, 89), 96, 5, 7, -3); // eixo fora da origem e base em y = 5
const grossa = revolver(perfilSintetico(A, RQ, 0), 96);

describe('ajustarCirculo', () => {
  it('recupera centro e raio de pontos sobre um arco', () => {
    const pts = Array.from({ length: 12 }, (_, i) => [1 + 0.8 * Math.cos(0.3 * i), 2 + 0.8 * Math.sin(0.3 * i)] as const);
    const c = ajustarCirculo(pts)!;
    expect(c.R).toBeCloseTo(0.8, 9);
    expect(c.cr).toBeCloseTo(1, 9);
    expect(c.cy).toBeCloseTo(2, 9);
    expect(c.rms).toBeLessThan(1e-9);
  });
  it('menos de 3 pontos não ajusta', () => expect(ajustarCirculo([[0, 0], [1, 1]])).toBeNull());
});

describe('malha sintética fina (a = 2, r_q = 0,5)', () => {
  const { v } = verticesUnicos(fina, 'caixa');
  it('o eixo vem do centro da caixa e a base vira y = 0', () => {
    expect(Math.min(...v.map((p) => p.y))).toBe(0);
    expect(raioExterno(v, 1)).toBeCloseTo(A + RQ, 6);
  });
  it('a_face por azimute fica entre a e a + o trecho do arco dentro da tolerância', () => {
    const s = suporte(v, 0.005, 5);
    const maximo = A + Math.sqrt(2 * RQ * 0.005) * 1.05; // y = x²/(2·r_q) para o arco perto da tangência
    expect(s.min).toBeGreaterThanOrEqual(A - 1e-6);
    expect(s.max).toBeLessThanOrEqual(maximo);
    expect(s.max - s.min).toBeLessThan(0.01); // revolução: igual em todo azimute
  });
  it('a cobertura é total dentro da face e nula na quina', () => {
    const [dentro, fora] = cobertura(fina, { x: 7, z: -3 }, 5, 0.005, [[0.2, 1.8], [2.2, 2.5]]);
    expect(dentro).toBe(1);
    expect(fora).toBe(0);
  });
  it('o círculo ajustado na quina dá r_q, com resíduo mínimo, e a quina é resolvida', () => {
    const q = quinaDoPerfil(perfilInferior(v, 1), v, raioExterno(v, 1));
    expect(q.resolvida).toBe(true);
    expect(q.rExt).toBeCloseTo(A + RQ, 3);
    const [estreita, larga] = q.janelas;
    expect(estreita!.circulo!.R).toBeCloseTo(RQ, 2);
    expect(estreita!.circulo!.rms).toBeLessThan(1e-3);
    // a janela de 0,8 mm passa de r_q (0,5) e pega o trecho plano: o ajuste piora e o raio incha
    expect(larga!.circulo!.rms).toBeGreaterThan(estreita!.circulo!.rms);
    expect(larga!.circulo!.R).toBeGreaterThan(RQ);
    expect(q.concordam).toBe(true); // 0,5 contra ~0,54: dentro de 25%
  });
  it('ρ(θ) da malha segue a + r_q·senθ e o θ* autoconsistente bate com a fórmula fechada', () => {
    const az = [0];
    for (const g of [5, 12, 20]) {
      const t = (g * Math.PI) / 180;
      expect(rhoDeTheta(v, t, az).media).toBeCloseTo(A + RQ * Math.sin(t), 2);
    }
    const k = 0.5, l = 18;
    const auto = thetaAutoconsistente(v, k, l, az)!;
    expect(auto.theta).toBeCloseTo(thetaFechado(k, A, RQ, l), 2); // 0,02° de passo
    expect(auto.theta).toBeGreaterThan(thetaFixo(k, A, l)); // a quina empurra o apoio para fora
  });
  it('medirPonta junta tudo e acha a face, a quina e θ* consistentes', () => {
    const r = medirPonta(fina, 'caixa', true, { I1: 5, I3: 10, l: 0.018, raio: 0.0025 });
    expect(r.rExt).toBeCloseTo(2.5, 3);
    expect(r.quina.janelas[0]!.circulo!.R).toBeCloseTo(RQ, 2);
    expect(r.quina.concordam).toBe(true);
    expect(r.theta!.fechado!.a).toBeCloseTo(A, 2); // tangência do círculo, não o a_face(tol), que já inclui parte do arco
    expect(r.theta!.fechado!.rq).toBeCloseTo(RQ, 2);
    expect(r.theta!.auto!.graus).toBeCloseTo(r.theta!.fechado!.graus, 1);
    expect(r.theta!.auto!.graus).toBeCloseTo((thetaFechado(0.5, A, RQ, 18) * 180) / Math.PI, 1);
    expect(r.theta!.comRaioSpec).toBeGreaterThan(r.theta!.auto!.graus); // o raio externo superestima o cone
  });
});

describe('perfil que não é um arco só', () => {
  it('dois arcos tangentes (R = 1,2 e depois 0,3) dão R diferente em cada janela: não concordam', () => {
    const perfil: Par[] = [];
    const t1 = 0.5;
    for (let i = 0; i <= 60; i++) { const t = (t1 * i) / 60; perfil.push([1.2 * Math.sin(t), 1.2 * (1 - Math.cos(t))]); }
    const [r1, y1] = perfil[60]!;
    const c2r = r1 - 0.3 * Math.sin(t1), c2y = y1 + 0.3 * Math.cos(t1); // centro do 2º arco: P1 + R2·(−senθ, cosθ)
    for (let i = 1; i <= 60; i++) { const t = t1 + ((Math.PI / 2 - t1) * i) / 60; perfil.push([c2r + 0.3 * Math.sin(t), c2y - 0.3 * Math.cos(t)]); }
    const rExt = perfil[perfil.length - 1]![0];
    const v = [...perfil, [rExt, 2]].map(([r, y]) => ({ x: r!, z: 0, y: y!, r: r!, fi: 0 }));
    const q = quinaDoPerfil(perfil, v, rExt, [0.12, 0.8]);
    expect(q.janelas[0]!.circulo!.R).toBeCloseTo(0.3, 1);
    expect(q.janelas[1]!.circulo!.R).toBeGreaterThan(0.6);
    expect(q.concordam).toBe(false);
  });
});

describe('malha sintética grossa (quina de uma só corda, passo > r_q)', () => {
  it('diz "quina não resolvida" e dá um limite superior de pelo menos r_q', () => {
    const { v } = verticesUnicos(grossa, 'origem');
    const q = quinaDoPerfil(perfilInferior(v, 1), v, raioExterno(v, 1));
    expect(q.resolvida).toBe(false);
    expect(q.limiteSup).toBeGreaterThanOrEqual(RQ);
    expect(q.concordam).toBe(false);
  });
});
