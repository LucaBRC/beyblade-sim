// claude---(vfx-gemini-a)
// Direção "Corte Metal Fight" (redesign dos efeitos para mais emoção):
// - Anime chapado: cortes brancos com borda de tinta escura, lâminas em leque na ruptura, linhas locais de impacto.
// - Rastro do lançamento (commit 2685ca8 em cel) e sopro de poeira no pouso da ponta.
// - Ring out com poeira densa, detritos balísticos e clarão branco na borda (commit 0580144).
// - Sleep out com arco cel que se fecha sob o derrotado e baforada suave (encenação diferente do ring out).
// - Sem aura permanente, hitstop 0 e sem bloom.

import type { Nivel } from '../niveis.ts';
import type { Cor3 } from '../receitas.ts';
import { mistura } from './cores.ts';
import type { Direcao, Lance } from './direcao.ts';
import { CURVA, FORMA } from './particulas.ts';
import type { Normal, Pincel } from './pincel.ts';

const BRANCO: Cor3 = [1, 1, 1];
const OURO: Cor3 = [1, 0.82, 0.2];
const TINTA: Cor3 = [0.05, 0.06, 0.12];
const POEIRA: Cor3 = [0.72, 0.75, 0.86];
const BORRACHA: Cor3 = [0.42, 0.4, 0.5];
const DETRITO: Cor3 = [0.35, 0.35, 0.38];
const CIMA = { nx: 0, ny: 1, nz: 0 };
const viva = (c: Cor3): Cor3 => mistura(c, [1, 1, 1], 0.2);

function lamina(
  p: Pincel, o: { x: number; y: number; z: number }, dir: { x: number; y: number; z: number }, comp: number, larg: number, vida: number, cor: Cor3 = BRANCO,
  nucleo = 1, alvo = p.frente
): void {
  const m = p.base(o);
  m.forma = FORMA.lasca;
  m.ex = dir.x; m.ey = dir.y; m.ez = dir.z;
  m.tam0 = comp; m.tam1 = comp * 0.25; m.larg = larg;
  m.vida = vida; m.dureza = 1; m.nucleo = nucleo; m.curva = CURVA.cel;
  m.r = cor[0]; m.g = cor[1]; m.b = cor[2]; m.a = 1;
  alvo.emitir(m);
}

function fragmentos(p: Pincel, l: Lance, n: Normal, q: number, cor: Cor3, vel = 1.2, comp = 0.012, larg = 0.0026): void {
  p.leque(l, n, q, { vel, vida: 0.18, comp, larg, abertura: 0.8, subida: 0.25, cor, a: 1, dureza: 1, nucleo: 0.8, arrasto: 5, curva: CURVA.cel }, p.materia);
}

function linhasContato(p: Pincel, o: { x: number; y: number; z: number }, q: number, r0: number, r1: number, vida = 0.048): void {
  p.lascas({ x: o.x, y: o.y + 0.0004, z: o.z }, q, r0, r1, 0.022, 0.002, vida, TINTA, 1, 1, p.materia);
}

export const CORTE_METAL_FIGHT: Direcao = {
  sigla: 'CMF',
  nome: 'Corte Metal Fight',
  titulo: 'Corte Metal Fight', // claude---(ux-efeitos)
  descricao: 'Anime chapado: cortes brancos de borda escura e lâminas em leque nas rupturas; ring-out com poeira densa e clarão na borda.',
  palco: { fundo: 0x0c0f1e, hemi: 1.35, sol: 1.5, bloom: null },
  fita: { aditiva: false, largura: 0.013, cauda: 0.001, vida: 0.28, vCheia: 0.45, alfa: 0.85, queda: 1.4, sobe: 0.001, cor: null, brilho: 1 },
  fitaNoPiso: false,

  choque(p, l, n: Nivel): number {
    const piso = { x: l.x, y: l.piso + 0.0004, z: l.z };
    if (l.classe === 'borracha') {
      p.estrela(l, 0.008, 0.024 + 0.006 * n, 0.10 + 0.02 * n, viva(l.outra), 1, 1, 0.7, FORMA.disco, CURVA.cel, p.frente);
      p.nuvens(l, l, 2 + n * 2, 0.006 + 0.0015 * n, 0.07 + 0.03 * n, 0.28, BORRACHA, 1, 1);
      p.anel(piso, CIMA, 0.008, 0.02 + 0.008 * n, 0.003, 0.16, viva(l.cor), 1, 1, CURVA.cel, p.materia);
      return n >= 3 ? (n === 4 ? 0.0022 : 0.0011) : 0;
    }

    const tx = -l.nz, tz = l.nx; // tangente do contato no plano horizontal
    if (n === 1) { // toque/leve: sinal local discreto
      lamina(p, l, { x: tx, y: 0, z: tz }, 0.016, 0.0018, 0.08, BRANCO, 0.8, p.materia);
      return 0;
    }
    if (n === 2) { // médio: sinal local curto <= 120 ms, sem tremor
      lamina(p, l, { x: tx, y: 0, z: tz }, 0.028, 0.0024, 0.10, BRANCO, 1, p.materia);
      fragmentos(p, l, l, 2, viva(l.cor), 0.9, 0.01, 0.002);
      fragmentos(p, l, { nx: -l.nx, ny: l.ny, nz: -l.nz }, 2, viva(l.outra), 0.9, 0.01, 0.002);
      return 0;
    }
    if (n === 3) { // forte: corte branco com borda escura, dois fragmentos na normal, 4 lascas e 1 nuvem
      lamina(p, l, { x: tx, y: 0.002, z: tz }, 0.052, 0.0038, 0.16, BRANCO, 1, p.frente);
      lamina(p, l, { x: tx * 0.88 + l.nx * 0.45, y: 0.003, z: tz * 0.88 + l.nz * 0.45 }, 0.038, 0.003, 0.14, BRANCO, 1, p.frente);
      p.estrela(l, 0.006, 0.022, 0.08, OURO, 1, 1, 1, FORMA.estrela, CURVA.cel, p.frente);
      fragmentos(p, l, l, 2, viva(l.cor), 1.3, 0.016, 0.003);
      fragmentos(p, l, { nx: -l.nx, ny: l.ny, nz: -l.nz }, 2, viva(l.outra), 1.3, 0.016, 0.003);
      linhasContato(p, piso, 4, 0.012, 0.038, 0.14);
      p.nuvens(l, l, 1, 0.0055, 0.05, 0.24, POEIRA, 0.9, 1);
      return 0.0014;
    }

    // fortíssimo: ruptura com corte duplo, 6 lâminas, 6 linhas curtas, 12 fragmentos e nuvens
    p.anel(piso, CIMA, 0.008, 0.045, 0.0035, 0.18, TINTA, 1, 1, CURVA.cel, p.materia);
    p.estrela(l, 0.012, 0.042, 0.10, BRANCO, 1, 1, 1, FORMA.estrela, CURVA.cel, p.frente);
    lamina(p, l, { x: tx, y: 0.004, z: tz }, 0.078, 0.0055, 0.22, BRANCO, 1, p.frente);
    lamina(p, l, { x: -tx * 0.7 + l.nx * 0.7, y: 0.005, z: -tz * 0.7 + l.nz * 0.7 }, 0.062, 0.0048, 0.20, BRANCO, 1, p.frente);
    p.leque(
      l, l, 3,
      {
        vel: 1.5, vida: 0.22, comp: 0.024, larg: 0.0032, abertura: 0.5, subida: 0.2, cor: viva(l.cor), a: 1, dureza: 1, nucleo: 1, arrasto: 6, curva: CURVA.cel
      },
      p.frente
    );
    p.leque(
      l, { nx: -l.nx, ny: l.ny, nz: -l.nz }, 3,
      {
        vel: 1.5, vida: 0.22, comp: 0.024, larg: 0.0032, abertura: 0.5, subida: 0.2, cor: viva(l.outra), a: 1, dureza: 1, nucleo: 1, arrasto: 6,
        curva: CURVA.cel
      },
      p.frente
    );
    linhasContato(p, piso, 6, 0.016, 0.048, 0.048);
    fragmentos(p, l, l, 6, viva(l.cor), 1.7, 0.014, 0.0028);
    fragmentos(p, l, { nx: -l.nx, ny: l.ny, nz: -l.nz }, 6, viva(l.outra), 1.7, 0.014, 0.0028);
    lamina(p, l, { x: l.nx * 0.4 + tx * 0.9, y: 0.002, z: l.nz * 0.4 + tz * 0.9 }, 0.042, 0.003, 0.32, OURO, 0.8, p.materia);
    p.nuvens(l, l, 3, 0.0075, 0.07, 0.32, POEIRA, 1, 1);
    return 0.0028;
  },

  atrito(p, l): void {
    if (p.alea() < 0.4) fragmentos(p, l, l, 1, viva(l.cor), 0.75, 0.009, 0.002);
  },

  parede(p, l, n, dt): number {
    if (dt > 0) {
      if (l.classe === 'metal' || l.classe === 'misto') {
        const dir = { nx: l.nx + l.vx * 1.5, ny: 0.2, nz: l.nz + l.vz * 1.5 };
        if (p.alea() < 70 * dt) fragmentos(p, l, dir, 1, viva(l.cor), 0.8, 0.01, 0.002);
      } else if (p.alea() < 14 * dt) p.nuvens(l, l, 1, 0.003, 0.05, 0.25, POEIRA, 1, 1);
      return 0;
    }
    lamina(p, l, { x: -l.nz, y: 0, z: l.nx }, 0.028, 0.0025, 0.10, BRANCO, 1, p.frente);
    fragmentos(p, l, l, 3 + n, viva(l.cor), 1, 0.011, 0.0024);
    return n >= 3 ? 0.0008 : 0;
  },

  poeira(p, l, dt): void {
    if (l.vel > 0.4 && p.alea() < Math.min(1, l.vel / 1.1) * 7 * dt) p.nuvens(l, CIMA, 1, 0.0048, 0.04, 0.32, POEIRA, 0.9, 1);
  },

  voo(p, l, forca, dt): void {
    // Rastro do lançamento (commit 2685ca8): riscos rápidos na cor do bey contra o movimento
    const intensidade = forca * forca;
    if (intensidade < 0.01 || l.vel < 0.2) return;
    const quant = p.contar(28 * intensidade * dt * 60);
    for (let i = 0; i < quant; i++) {
      const comp = 0.014 + p.alea() * 0.016;
      const dx = -l.vx + (p.alea() - 0.5) * 0.25;
      const dz = -l.vz + (p.alea() - 0.5) * 0.25;
      const rx = l.x + (p.alea() - 0.5) * 0.018;
      const ry = l.y + (p.alea() - 0.3) * 0.012;
      const rz = l.z + (p.alea() - 0.5) * 0.018;
      const m = p.base({ x: rx, y: ry, z: rz });
      m.forma = FORMA.risco;
      m.vx = dx * l.vel * 0.75; m.vy = 0; m.vz = dz * l.vel * 0.75;
      m.ex = dx; m.ey = 0; m.ez = dz;
      m.tam0 = comp; m.tam1 = comp * 0.3; m.larg = 0.002;
      m.vida = 0.22 + p.alea() * 0.12; m.dureza = 1; m.nucleo = 0.8; m.curva = CURVA.cel;
      const cor = p.alea() < 0.65 ? viva(l.cor) : BRANCO;
      m.r = cor[0]; m.g = cor[1]; m.b = cor[2]; m.a = 0.95;
      p.frente.emitir(m);
    }
  },

  pouso(p, l): number {
    // Sopro de poeira no primeiro toque (commit 2685ca8)
    p.nuvens(l, CIMA, 20, 0.0075, 0.12, 0.36, POEIRA, 1, 1);
    p.anel(l, CIMA, 0.007, 0.042, 0.003, 0.22, viva(l.cor), 1, 1, CURVA.cel, p.materia);
    linhasContato(p, l, 6, 0.01, 0.035, 0.14);
    return 0.0006;
  },

  ringOut(p, l): number {
    // Ring out com poeira, detritos e clarão no ponto da saída (commit 0580144)
    p.nuvens(l, l, 45, 0.0085, 0.22, 0.45, POEIRA, 1, 1);
    p.leque(
      l, l, 22,
      { vel: 1.25, vida: 0.35, comp: 0.009, larg: 0.0026, abertura: 0.7, subida: 0.5, cor: DETRITO, a: 1, dureza: 1, arrasto: 5, grav: 12, curva: CURVA.cel },
      p.materia
    );
    p.estrela(l, 0.015, 0.052, 0.18, BRANCO, 1, 1, 1, FORMA.estrela, CURVA.cel, p.frente);
    p.estrela(l, 0.008, 0.032, 0.14, viva(l.cor), 1, 1, 1, FORMA.estrela, CURVA.cel, p.frente);
    lamina(p, l, { x: l.nx, y: l.ny, z: l.nz }, 0.065, 0.004, 0.20, viva(l.cor), 1, p.frente);
    return 0.0035;
  },

  parou(p, l): number {
    // Sleep out: encenação suave com arco que se fecha e nuvens baixas
    const piso = { x: l.x, y: l.piso + 0.001, z: l.z };
    p.anel(piso, CIMA, 0.052, 0.012, 0.0032, 0.38, viva(l.cor), 1, 1, CURVA.cel, p.materia);
    p.nuvens(piso, CIMA, 5, 0.0065, 0.03, 0.45, POEIRA, 0.85, 1, p.materia);
    return 0;
  },
};
