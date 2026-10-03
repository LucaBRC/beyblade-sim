// claude---(arena-lab)
// A medida que decidiu a parede do estádio de laboratório: o contato da roda com o chão (campo de altura,
// contato-roda-chao.ts e manifold-roda.ts) numa parede de 80–89° contra a conta exata do cone.
//   node src/tools/diag/parede-campo.ts
// Parede: pé em Rw = 280 mm, face a β da horizontal, topo plano em H (ou sem topo). Roda: cilindro de 22 mm
// entre 15 e 23 mm acima do fundo da ponta, em pé, centrada em (d, 0). Exato: δ = (d + R − Rw)·senβ − y·cosβ no
// círculo de baixo (y = 15 mm), normal (−senβ, cosβ, 0).

import { v } from '../../core/vec3.ts';
import type { Vec3 } from '../../core/vec3.ts';
import type { BeySpec } from '../../sim/bey-spec.ts';
import type { Chao } from '../../sim/chao.ts';
import { criarCorpo } from '../../sim/corpo.ts';
import { contatoRodaChao } from '../../sim/contato-roda-chao.ts';
import { contatosRodaChao } from '../../sim/manifold-roda.ts';
import { CONTATO_PADRAO } from '../../sim/manifold.ts';
import { contornoDeCilindros } from '../../content/contorno-bey.ts';

const RW = 0.28, R = 0.022, Y = 0.015, L = 0.02;
const grau = Math.PI / 180;

const spec: BeySpec = {
  id: 'diag', nome: 'diag', sentido: 1, massa: 0.04, I1: 6e-6, I3: 1e-5, l: L,
  roda: { raio: R, alturaBase: Y }, contorno: contornoDeCilindros([{ raio: R, y0: Y, y1: 0.023, material: 'metal' }]),
  ar: { c: 0 }, restituicao: 0, // claude---(ponta-johnson) ponta afiada: rigidezInclinacao não se usa
  ponta: { forma: 'afiada', raio: 0.0005, atrito: 0, raioGiro: 0, rigidezInclinacao: 0, solta: false, atritoInterno: 0, raioInterno: 0 },
};

/** Parede cônica num campo de altura: h = clamp((r − Rw)·tanβ, 0, H), normal exata de cada face. */
function chaoParede(beta: number, H: number): Chao {
  const t = Math.tan(beta), s = Math.sin(beta), c = Math.cos(beta);
  return {
    altura: (x, z) => Math.min(H, Math.max(0, (Math.hypot(x, z) - RW) * t)),
    normal: (x, z): Vec3 => {
      const r = Math.hypot(x, z), h = (r - RW) * t;
      if (h <= 0 || h >= H) return v(0, 1, 0);
      return v((-s * x) / r, c, (-s * z) / r);
    },
  };
}

console.log('β    H      δ exato   δ 1 ponto  ny 1 ponto   δ manifold  ny manifold   face (mm)');
for (const b of [80, 85, 89]) {
  for (const H of [0.03, Infinity]) {
    const chao = chaoParede(b * grau, H);
    const face = (H - Y) / Math.tan(b * grau);
    for (const delta of [0.00005, 0.0002, 0.0005, 0.001, 0.002]) {
      const d = RW - R + (delta + Y * Math.cos(b * grau)) / Math.sin(b * grau);
      const corpo = criarCorpo(spec);
      corpo.p = v(d, L, 0);
      const um = contatoRodaChao(corpo, chao);
      const mf = contatosRodaChao(corpo, chao, CONTATO_PADRAO)[0] ?? null;
      const f = (x: number | undefined, k = 1000, n = 4) => (x === undefined ? '—' : (x * k).toFixed(n)).padStart(10);
      console.log(`${b}° ${(H === Infinity ? '∞' : `${H * 1000}`).padStart(3)}  ${f(delta)} ${f(um?.profundidade)} ${f(um?.normal.y, 1)}  ${f(mf?.profundidade)} ${f(mf?.normal.y, 1)}   ${f(face, 1000, 2)}` +
        `   (exato ny ${Math.cos(b * grau).toFixed(4)})`);
    }
  }
}
