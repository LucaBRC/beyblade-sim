// claude---(testes-contorno-sim)
// Contorno no sim: raio, raio varrido, normal e material de uma engrenagem sintética; casco do
// perfil; e a borda da roda contra plano reto e inclinado, comparada com a conta fechada.
import { describe, it, expect } from 'vitest';
import { v, len, dot, sub, norm, cross } from '../../src/core/vec3.ts';
import { fromAxisAngle, fromTo, mul } from '../../src/core/quat.ts';
import type { FaixaContorno } from '../../src/sim/bey-spec.ts';
import { raioNoAngulo, raioVarrido, normalNoAngulo, normalNoPonto, materialNoAngulo, cascoDoPerfil } from '../../src/sim/contorno.ts';
import { contatoRodaChao } from '../../src/sim/contato-roda-chao.ts';
import { criarChaoPlano, criarChaoInclinado } from '../../src/sim/chao.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import { contornoDeCilindros } from '../../src/content/contorno-bey.ts';
import { specTeste } from './apoio.ts';

const grau = Math.PI / 180;
// 8 amostras: dentes de 30 mm nos índices pares, vales de 20 mm nos ímpares; dentes de borracha
const ENGRENAGEM: FaixaContorno = {
  y0: 0, y1: 0.001,
  raios: [0.03, 0.02, 0.03, 0.02, 0.03, 0.02, 0.03, 0.02],
  materiais: ['borracha', 'metal', 'borracha', 'metal', 'borracha', 'metal', 'borracha', 'metal'],
};
const passo = (2 * Math.PI) / 8;

describe('contorno: perguntas num ângulo', () => {
  it('raio: igual à amostra nos ângulos dela, linear entre elas, dando a volta', () => {
    expect(raioNoAngulo(ENGRENAGEM, 0)).toBeCloseTo(0.03, 12);
    expect(raioNoAngulo(ENGRENAGEM, passo)).toBeCloseTo(0.02, 12);
    expect(raioNoAngulo(ENGRENAGEM, passo / 4)).toBeCloseTo(0.0275, 12);
    expect(raioNoAngulo(ENGRENAGEM, -passo / 4)).toBeCloseTo(0.0275, 12); // entre a 7 e a 0
    expect(raioNoAngulo(ENGRENAGEM, 2 * Math.PI + passo)).toBeCloseTo(0.02, 12);
  });

  it('raio varrido: a janela que cobre um dente devolve o dente; janela cheia, o máximo', () => {
    expect(raioVarrido(ENGRENAGEM, passo, 0.1 * passo)).toBeCloseTo(raioNoAngulo(ENGRENAGEM, passo - 0.1 * passo), 12);
    expect(raioVarrido(ENGRENAGEM, passo, 0.6 * passo)).toBeCloseTo(0.026, 12); // não chega ao dente
    expect(raioVarrido(ENGRENAGEM, passo, passo)).toBeCloseTo(0.03, 12);
    expect(raioVarrido(ENGRENAGEM, -passo, 1.1 * passo)).toBeCloseTo(0.03, 12);
    expect(raioVarrido(ENGRENAGEM, 0.3, 4)).toBe(0.03);
  });

  it('normal: perpendicular à curva dentro de um segmento; radial no círculo', () => {
    const P = (t: number) => v(raioNoAngulo(ENGRENAGEM, t) * Math.cos(t), 0, raioNoAngulo(ENGRENAGEM, t) * Math.sin(t));
    for (const t of [0.2 * passo, 0.5 * passo, 1.7 * passo]) {
      const tangente = sub(P(t + 1e-6), P(t - 1e-6));
      const n = normalNoAngulo(ENGRENAGEM, t);
      expect(Math.abs(dot(v(n.x, 0, n.z), norm(tangente)))).toBeLessThan(1e-6);
      expect(n.x * Math.cos(t) + n.z * Math.sin(t)).toBeGreaterThan(0); // para fora
    }
    const circulo = contornoDeCilindros([{ raio: 0.02, y0: 0, y1: 0.001, material: 'metal' }])[0]!;
    const n = normalNoAngulo(circulo, 1);
    expect(n.x).toBeCloseTo(Math.cos(1), 9);
    expect(n.z).toBeCloseTo(Math.sin(1), 9);
  });

  it('material: o da amostra mais próxima', () => {
    expect(materialNoAngulo(ENGRENAGEM, 0.4 * passo)).toBe('borracha');
    expect(materialNoAngulo(ENGRENAGEM, 0.6 * passo)).toBe('metal');
  });
});

// claude---(normal-3d) a normal tem a inclinação do perfil: face que estreita para cima olha para cima
describe('normal no ponto (3D)', () => {
  // cone de 1 mm por faixa: r = 30 mm − 0,5·(y − 10 mm), de y = 10 a 30 mm; cilindro de 22 mm por cima
  const cone = Array.from({ length: 20 }, (_, k) => {
    const y0 = 0.01 + k * 0.001, r = 0.03 - 0.5 * (y0 + 0.0005 - 0.01);
    return { raio: r, y0, y1: y0 + 0.001, material: 'metal' as const };
  });
  const spec = specTeste({ contorno: contornoDeCilindros(cone) });

  it('no meio do cone, a normal sobe na inclinação do perfil (dr/dy = −0,5), em qualquer ângulo', () => {
    for (const theta of [0, 1, 2.5]) {
      const n = normalNoPonto(spec, 0.02, theta);
      expect(n.y).toBeCloseTo(0.5 / Math.sqrt(1.25), 6);
      expect(n.x * Math.cos(theta) + n.z * Math.sin(theta)).toBeCloseTo(1 / Math.sqrt(1.25), 6);
      expect(Math.hypot(n.x, n.y, n.z)).toBeCloseTo(1, 12);
    }
  });

  // claude---(coice-falso) a quina de baixo inclinava 60° para baixo pelo raio 0 de fora do contorno. Sem
  // sentido (quina × quina), quem dá a normal é A, horizontal: a face vertical da faixa (decisão do coordenador,
  // rodada 2). A quina de A contra a face de P, que dá a normal de P, está em normal-quina.test.ts.
  it('cilindro: normal horizontal, também na faixa de baixo (sem vizinha embaixo)', () => {
    const cil = specTeste();
    expect(normalNoPonto(cil, 0.019, 0.3).y).toBeCloseTo(0, 12);
    expect(normalNoPonto(cil, 0.0152, 0.3).y).toBeCloseTo(0, 12);
  });
});

describe('casco do perfil', () => {
  it('fica só com as bordas convexas: o degrau de dentro some', () => {
    const spec = specTeste({
      contorno: contornoDeCilindros([
        { raio: 0.01, y0: 0.005, y1: 0.015, material: 'plastico' }, // track
        { raio: 0.022, y0: 0.015, y1: 0.023, material: 'metal' }, // roda
        { raio: 0.019, y0: 0.023, y1: 0.025, material: 'plastico' }, // clear wheel, por dentro
      ]),
    });
    const casco = cascoDoPerfil(spec).map((c) => [c.y, c.raio]);
    expect(casco).toEqual([[0.005, 0.01], [0.015, 0.022], [0.023, 0.022], [0.025, 0.019]]);
  });
});

/** Bey de teste com o fundo da ponta em `fundo`, eixo u, girado `fase` em torno do próprio eixo. */
function posto(fundo: ReturnType<typeof v>, u: ReturnType<typeof v>, fase = 0) {
  const c = criarCorpo(specTeste());
  c.q = mul(fromTo(v(0, 1, 0), u), fromAxisAngle(v(0, 1, 0), fase));
  c.p = { x: fundo.x + u.x * c.spec.l, y: fundo.y + u.y * c.spec.l, z: fundo.z + u.z * c.spec.l };
  return c;
}

describe('roda × chão', () => {
  it('em pé não toca; inclinado 40°, a borda de baixo da roda entra o que a conta diz', () => {
    const chao = criarChaoPlano(0);
    expect(contatoRodaChao(posto(v(0, 0, 0), v(0, 1, 0)), chao)).toBeNull();
    const a = 40 * grau;
    for (const fase of [0, 0.1, 1.3, 2.9]) {
      const k = contatoRodaChao(posto(v(0, 0, 0), v(Math.sin(a), Math.cos(a), 0), fase), chao)!;
      expect(k.profundidade).toBeCloseTo(0.022 * Math.sin(a) - 0.015 * Math.cos(a), 12);
      expect(k.ponto.x).toBeCloseTo(0.015 * Math.sin(a) + 0.022 * Math.cos(a), 12);
      expect(k.ponto.z).toBeCloseTo(0, 12);
      expect(k.normal).toEqual(v(0, 1, 0));
      expect(k.material).toBe('metal');
    }
  });

  it('plano inclinado: a profundidade é a da borda ao longo da normal do plano', () => {
    const chao = criarChaoInclinado(0.3, -0.2, 0.01);
    const n = chao.normal(0, 0);
    const lado = norm(cross(n, v(0, 0, 1))); // perpendicular à normal
    const a = 50 * grau;
    const u = norm(v(n.x * Math.cos(a) + lado.x * Math.sin(a), n.y * Math.cos(a) + lado.y * Math.sin(a), n.z * Math.cos(a) + lado.z * Math.sin(a)));
    const fundo = v(0.01, chao.altura(0.01, -0.02), -0.02);
    const k = contatoRodaChao(posto(fundo, u, 0.7), chao)!;
    expect(k.profundidade).toBeCloseTo(0.022 * Math.sin(a) - 0.015 * Math.cos(a), 9);
    expect(len(sub(k.normal, n))).toBeLessThan(1e-12);
  });

  // claude---(roda-chao-tangencia) no chão curvo, a normal do contato tem que ser perpendicular à
  // tangente da borda no ponto: senão a velocidade da borda girando (~11 m/s) vira aproximação na
  // normal, e um toque de raspão arranca giro e joga o bey para cima
  it('tigela: a normal do contato é perpendicular à tangente da borda, em várias fases do giro', () => {
    const k2 = 4; // y = k2·(x² + z²): a 0,14 m a rampa tem ~48°
    const tigela = {
      altura: (x: number, z: number) => k2 * (x * x + z * z),
      normal: (x: number, z: number) => norm(v(-2 * k2 * x, 1, -2 * k2 * z)),
    };
    const fundo = v(0.13, tigela.altura(0.13, 0.01), 0.01);
    const u = norm(v(0.15, 1, 0.08)); // quase em pé, encostando a roda na rampa
    let tocou = 0;
    for (let i = 0; i < 24; i++) {
      const c = posto(fundo, u, (i * 2 * Math.PI) / 24 + 0.05);
      const k = contatoRodaChao(c, tigela);
      if (!k) continue;
      tocou++;
      const eixoDoBey = norm(sub(c.p, fundo));
      const centro = v(c.p.x, c.p.y, c.p.z);
      const tangente = norm(cross(eixoDoBey, sub(k.ponto, centro)));
      expect(Math.abs(dot(k.normal, tangente))).toBeLessThan(1e-9);
    }
    expect(tocou).toBeGreaterThan(0);
  });
});
