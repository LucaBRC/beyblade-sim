// claude---(testes-colisao)
// Portão analítico 4: choque bey × bey em voo (sem chão por perto).
// O impulso de contato é interno ao par: conserva o momento linear horizontal e a componente
// vertical do momento angular total (a gravidade não muda nenhum dos dois), e não cria energia.
import { describe, it, expect } from 'vitest';
import { cross } from '../../src/core/vec3.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { energiaCinetica, omega } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { criarMundo, enfileirar, passo } from '../../src/sim/mundo.ts';
import type { Fato } from '../../src/sim/comandos.ts';
import { tabelaUniforme } from '../../src/sim/materiais.ts';
import { contornoDeCilindros } from '../../src/content/contorno-bey.ts';
import { specTeste, lancamentoParado } from './apoio.ts';

/** Dois beys a 60 mm, um indo contra o outro, 1 m acima do chão (só caem; o chão não chega). */
/** Faixa centrada no centro de massa (l = 20 mm): o choque frontal é central, sem torque. */
const CENTRADO = contornoDeCilindros([{ raio: 0.022, y0: 0.016, y1: 0.024, material: 'metal' }]);

function emVoo(opcoes: { atrito: number; restituicao: number; omegaA: number; omegaB: number; sentidoB?: 1 | -1; central?: boolean }) {
  const contorno = opcoes.central ? { contorno: CENTRADO } : {};
  const m = criarMundo({
    chao: criarChaoPlano(-1),
    beys: [specTeste(contorno), specTeste({ ...contorno, sentido: opcoes.sentidoB ?? 1 })],
    semente: 1,
    materiais: tabelaUniforme({ atrito: opcoes.atrito, restituicao: opcoes.restituicao }),
  });
  const base = { ...lancamentoParado(0), alturaQueda: 1 };
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...base, x: -0.03, direcao: 0, velocidade: 1, omega: opcoes.omegaA } });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 1, params: { ...base, x: 0.03, direcao: Math.PI, velocidade: 1, omega: opcoes.omegaB } });
  return m;
}

const momentoHorizontal = (cs: readonly Corpo[]) =>
  cs.reduce((s, c) => ({ x: s.x + c.spec.massa * c.v.x, z: s.z + c.spec.massa * c.v.z }), { x: 0, z: 0 });
/** componente vertical do momento angular total em torno da origem */
const momentoAngularY = (cs: readonly Corpo[]) =>
  cs.reduce((s, c) => s + c.L.y + c.spec.massa * cross(c.p, c.v).y, 0);
/** energia sem a parte vertical da translação (a gravidade só mexe nela) */
const energiaSemQueda = (cs: readonly Corpo[]) =>
  cs.reduce((s, c) => s + energiaCinetica(c) - 0.5 * c.spec.massa * c.v.y * c.v.y, 0);

function rodar(m: ReturnType<typeof emVoo>, ticks: number): Fato[] {
  const fatos: Fato[] = [];
  for (let i = 0; i < ticks; i++) fatos.push(...passo(m));
  return fatos;
}

describe('choque bey × bey em voo (portão 4)', () => {
  it('conserva o momento linear horizontal e o momento angular vertical, com giro e atrito', () => {
    const m = emVoo({ atrito: 0.4, restituicao: 0.5, omegaA: 500, omegaB: 400, sentidoB: -1 });
    passo(m); // lançamento
    const P0 = momentoHorizontal(m.corpos), Ly0 = momentoAngularY(m.corpos), E0 = energiaSemQueda(m.corpos);
    const fatos = rodar(m, 80);
    expect(fatos.some((f) => f.tipo === 'choque')).toBe(true);
    const P1 = momentoHorizontal(m.corpos), Ly1 = momentoAngularY(m.corpos);
    const escalaP = 0.04 * 1; // m·v de um bey
    expect(Math.abs(P1.x - P0.x) / escalaP).toBeLessThan(1e-12);
    expect(Math.abs(P1.z - P0.z) / escalaP).toBeLessThan(1e-12);
    expect(Math.abs(Ly1 - Ly0) / Math.abs(Ly0)).toBeLessThan(1e-12);
    expect(energiaSemQueda(m.corpos)).toBeLessThanOrEqual(E0 * (1 + 1e-9));
  });

  it('sem atrito, a velocidade relativa de separação é e vezes a de aproximação', () => {
    // Choque central (faixa centrada no centro de massa): com o ponto fora da altura do centro, parte
    // do impulso vira rotação e a conta fechada não vale. Giro pequeno só para não contar como parado
    // (GIRO_MINIMO); sem atrito, o giro não entra no impulso normal.
    for (const e of [0, 0.5, 0.9]) {
      const m = emVoo({ atrito: 0, restituicao: e, omegaA: 10, omegaB: 10, central: true });
      rodar(m, 80);
      const [a, b] = m.corpos as [Corpo, Corpo];
      const separacao = b.v.x - a.v.x; // antes: −2 m/s
      expect(separacao).toBeGreaterThan(0 - 1e-9);
      expect(separacao).toBeCloseTo(2 * e, 2);
      expect(a.v.z).toBeCloseTo(0, 9);
    }
  });

  it('giro oposto com atrito: o mais rápido perde giro e o mais lento ganha (troca de giro)', () => {
    // A gira 500 horário, B gira 200 anti-horário: no ponto de contato as bordas andam no mesmo
    // sentido e o atrito puxa as duas para a mesma velocidade.
    const m = emVoo({ atrito: 0.8, restituicao: 0.3, omegaA: 500, omegaB: 200, sentidoB: -1 });
    passo(m);
    const [a, b] = m.corpos as [Corpo, Corpo];
    const giroA0 = Math.abs(omega(a).y), giroB0 = Math.abs(omega(b).y);
    rodar(m, 80);
    expect(Math.abs(omega(a).y)).toBeLessThan(giroA0);
    expect(Math.abs(omega(b).y)).toBeGreaterThan(giroB0);
  });

  it('giro igual com atrito: os dois perdem giro e o coice lateral aparece', () => {
    const m = emVoo({ atrito: 0.8, restituicao: 0.3, omegaA: 500, omegaB: 500, sentidoB: 1 });
    passo(m);
    const [a, b] = m.corpos as [Corpo, Corpo];
    const giroA0 = Math.abs(omega(a).y), giroB0 = Math.abs(omega(b).y);
    rodar(m, 80);
    expect(Math.abs(omega(a).y)).toBeLessThan(giroA0);
    expect(Math.abs(omega(b).y)).toBeLessThan(giroB0);
    // o atrito no ponto de contato empurra os dois de lado, em sentidos opostos
    expect(Math.abs(a.v.z)).toBeGreaterThan(0.05);
    expect(Math.sign(a.v.z)).toBe(-Math.sign(b.v.z));
  });
});

// claude---(normal-3d) upper: a face inclinada da roda de baixo levanta o bey de cima; cilindro contra
// cilindro, não levanta
describe('choque bey × bey: a inclinação da face decide para onde vai', () => {
  const rampa = contornoDeCilindros(Array.from({ length: 12 }, (_, k) => {
    const y0 = 0.012 + k * 0.001;
    return { raio: 0.026 - (2 / 3) * (y0 + 0.0005 - 0.012), y0, y1: y0 + 0.001, material: 'metal' as const };
  }));
  const alto = contornoDeCilindros([{ raio: 0.022, y0: 0.022, y1: 0.03, material: 'metal' }]);
  const reto = contornoDeCilindros([{ raio: 0.022, y0: 0.012, y1: 0.03, material: 'metal' }]);
  function vyDoAlvo(atacante: typeof rampa): number {
    const m = criarMundo({
      chao: criarChaoPlano(-1),
      beys: [specTeste({ contorno: atacante }), specTeste({ contorno: alto })],
      semente: 1,
      materiais: tabelaUniforme({ atrito: 0, restituicao: 0.5 }),
    });
    const base = { ...lancamentoParado(0), alturaQueda: 1 };
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...base, x: -0.025, direcao: 0, velocidade: 1, omega: 10 } });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 1, params: { ...base, x: 0.025, direcao: Math.PI, velocidade: 0, omega: 10 } });
    passo(m);
    const vy0 = m.corpos[1]!.v.y - m.corpos[0]!.v.y;
    const fatos = rodar(m, 60);
    expect(fatos.some((f) => f.tipo === 'choque')).toBe(true);
    return m.corpos[1]!.v.y - m.corpos[0]!.v.y - vy0; // relativo: a queda livre é igual nos dois
  }

  it('rampa embaixo levanta o alvo; parede reta não', () => {
    expect(vyDoAlvo(rampa)).toBeGreaterThan(0.1);
    expect(Math.abs(vyDoAlvo(reto))).toBeLessThan(0.05);
  });
});
