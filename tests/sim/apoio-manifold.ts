// claude---(manifold)
// Cenas dos testes do manifold e do warm start: a cena congelada do hash do desligado (tigela, contorno com
// dentes e borracha em faixas de 1 mm) e a moagem (dois beys apertados um contra o outro no chão plano).
import { v, norm, add, sub, scale } from '../../src/core/vec3.ts';
import type { FaixaContorno, Material } from '../../src/sim/bey-spec.ts';
import type { Chao } from '../../src/sim/chao.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { criarMundo, enfileirar, passo, DT } from '../../src/sim/mundo.ts';
import type { OpcoesMundo } from '../../src/sim/mundo.ts';
import { tabelaUniforme } from '../../src/sim/materiais.ts';
import { specTeste } from './apoio.ts';

/** y = k·(x² + z²) */
export function tigela(k = 4): Chao {
  return { altura: (x, z) => k * (x * x + z * z), normal: (x, z) => norm(v(-2 * k * x, 1, -2 * k * z)) };
}

/** Faixas de 1 mm de 15 a 23 mm; 8 dentes de 0,5 mm; borracha nos dentes das 3 faixas de cima.
 * CONGELADO: o hash do desligado (manifold.test.ts) foi medido com este contorno antes do manifold. */
export function contornoDentado(): FaixaContorno[] {
  const n = 128;
  return Array.from({ length: 8 }, (_, k) => {
    const y0 = 0.015 + k * 0.001;
    const raios = Array.from({ length: n }, (_, i) => 0.022 + 0.0005 * Math.cos((8 * 2 * Math.PI * i) / n));
    const materiais = raios.map((r): Material => (k >= 5 && r > 0.0222 ? 'borracha' : 'metal'));
    return { y0, y1: y0 + 0.001, raios, materiais };
  });
}

/** Dois beys dentados lançados encostados na tigela, giros opostos, inclinados 3°: batem, raspam a roda
 * no chão e se afastam. CONGELADA: os hashes de desligado foram medidos com ela antes do manifold. */
export function cenaHashDesligado(contato?: OpcoesMundo['contato']) {
  const ponta = { forma: 'flat' as const, raio: 0.003, atrito: 0.3, raioGiro: 0.0003 };
  const m = criarMundo({
    chao: tigela(),
    beys: [specTeste({ contorno: contornoDentado(), ponta }), specTeste({ contorno: contornoDentado(), ponta, sentido: -1 })],
    semente: 1,
    materiais: tabelaUniforme({ atrito: 0.3, restituicao: 0.3 }),
    ...(contato ? { contato } : {}),
  });
  const base = { z: 0, inclinacao: 3 * Math.PI / 180, velocidade: 0.1, omega: 500, alturaQueda: 0.001 };
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...base, x: -0.0222, direcao: 0 } });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 1, params: { ...base, x: 0.0222, direcao: Math.PI } });
  return m;
}

/** Contorno de 8 faixas de 1 mm (15 a 23 mm) com 8 dentes de `amp` de altura. */
export function contornoMoagem(amp: number): FaixaContorno[] {
  return Array.from({ length: 8 }, (_, k) => {
    const y0 = 0.015 + k * 0.001;
    const raios = Array.from({ length: 128 }, (_, i) => 0.022 + amp * Math.cos((16 * Math.PI * i) / 128));
    return { y0, y1: y0 + 0.001, raios, materiais: raios.map((): Material => 'metal') };
  });
}

/**
 * Moagem: dois beys dentados (0,1 mm) em pé no chão plano, giros opostos, apertados um contra o outro por uma
 * força horizontal F de fora (o papel da rampa do estádio). Devolve o desvio-padrão da penetração do ponto
 * mais fundo nos ticks com impulso no par e o da variação de um tick para o outro (µm).
 */
export function rodarMoagem(contato: OpcoesMundo['contato'], F: number, fase: number, ticks = 2000) {
  const ponta = { forma: 'flat' as const, raio: 0.002, atrito: 0.3, raioGiro: 0.0003 };
  const m = criarMundo({
    chao: criarChaoPlano(0), semente: 1, materiais: tabelaUniforme({ atrito: 0.2, restituicao: 0.2 }), ...(contato ? { contato } : {}),
    beys: [specTeste({ contorno: contornoMoagem(0.0001), ponta }), specTeste({ contorno: contornoMoagem(0.0001), ponta, sentido: -1 })],
  });
  const base = { z: 0, inclinacao: 0, velocidade: 0, omega: 400, alturaQueda: 0.0002 };
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...base, x: -0.0222, direcao: 0, fase } });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 1, params: { ...base, x: 0.0222, direcao: Math.PI, fase: 1.7 * fase } });
  passo(m);
  const pen: number[] = [], delta: number[] = [];
  let antes: number | null = null;
  for (let i = 0; i < ticks; i++) {
    const [a, b] = m.corpos as [Corpo, Corpo];
    if (a.ativo && b.ativo) {
      const u = norm(v(b.p.x - a.p.x, 0, b.p.z - a.p.z));
      a.v = add(a.v, scale(u, (F / a.spec.massa) * DT));
      b.v = sub(b.v, scale(u, (F / b.spec.massa) * DT));
    }
    passo(m);
    const { coleta, impulsos } = m.ultimoPasso!;
    const par = coleta.pares[0];
    let fundo = -Infinity, jn = 0;
    if (par) for (let k = par.inicio; k < par.fim; k++) { fundo = Math.max(fundo, coleta.contatos[k]!.profundidade); jn += impulsos[k]!; }
    if (jn > 0) { pen.push(fundo); if (antes !== null) delta.push(fundo - antes); antes = fundo; } else antes = null;
  }
  const dp = (xs: number[]): number => {
    const media = xs.reduce((s, x) => s + x, 0) / xs.length;
    return 1e6 * Math.sqrt(xs.reduce((s, x) => s + (x - media) ** 2, 0) / xs.length);
  };
  return { ticksComImpulso: pen.length, dp: dp(pen), dpDelta: dp(delta) };
}
