// claude---(vfx-opus)
// Direção A, "anime limpo" (Metal Fight): pintura cel, sem luz nem bloom. Formas opacas de borda dura com contorno num
// tom mais escuro (sprites-shader.ts), miolo branco, cores saturadas que aparecem no estádio branco. O choque é uma
// estrela dourada que estala; o forte ganha linhas de impacto em tinta escura deitadas no piso (mangá). Borracha não solta
// faísca: solta nuvem cel de duas cores. Tudo dura de 0,1 a 0,3 s; nada fica aceso.

import type { Nivel } from '../niveis.ts';
import type { Cor3 } from '../receitas.ts';
import { mistura } from './cores.ts';
import type { Direcao, Lance } from './direcao.ts';
import { CURVA, FORMA } from './particulas.ts';
import type { Pincel } from './pincel.ts';

const OURO: Cor3 = [1, 0.78, 0.18];
const TINTA: Cor3 = [0.07, 0.08, 0.16];
const POEIRA: Cor3 = [0.7, 0.73, 0.84];
const BORRACHA: Cor3 = [0.42, 0.4, 0.5];
const CIMA = { nx: 0, ny: 1, nz: 0 };
/** por nível: tamanho da estrela (m), faíscas, linhas de impacto, tremor (m) */
const ESTRELA = [0, 0.01, 0.018, 0.03, 0.042];
const FAISCAS = [0, 3, 6, 10, 16];
const LINHAS = [0, 0, 0, 14, 22];
const TREMOR = [0, 0, 0.0004, 0.0012, 0.0022];
const viva = (c: Cor3): Cor3 => mistura(c, [1, 1, 1], 0.12);

function faiscas(p: Pincel, l: Lance, n: number, cor: Cor3, escala = 1): void {
  p.leque(l, l, n, { vel: 0.85 * escala, vida: 0.15, comp: 0.012 * escala, larg: 0.0022 * escala, abertura: 1.1, subida: 0.35,
    cor, a: 1, dureza: 1, nucleo: 1, arrasto: 7, curva: CURVA.cel, variacao: 0.7 }, p.materia);
}

/** Linhas de velocidade de um mangá, radiais no piso, em tinta escura. */
function linhas(p: Pincel, o: { x: number; y: number; z: number }, n: number, r0: number, r1: number): void {
  p.lascas({ x: o.x, y: o.y + 0.0004, z: o.z }, n, r0, r1, 0.03, 0.0016, 0.13, TINTA, 0.9, 1, p.materia);
}

export const ANIME: Direcao = {
  sigla: 'A',
  nome: 'A · anime limpo (cel)',
  titulo: 'Anime limpo', // claude---(ux-efeitos)
  descricao: 'Pintura de anime: estrela dourada no choque, linhas de impacto em tinta nos fortes, nuvens de duas cores; nada fica aceso.',
  palco: { fundo: 0x10152a, hemi: 1.3, sol: 1.5, bloom: null },
  fita: { aditiva: false, largura: 0.012, cauda: 0.0008, vida: 0.4, vCheia: 0.4, alfa: 0.8, queda: 1.3, sobe: 0, cor: null, brilho: 1 },
  fitaNoPiso: false,

  choque(p, l, n: Nivel) {
    const borracha = l.classe === 'borracha', piso = { x: l.x, y: l.piso + 0.0004, z: l.z }, M = p.materia;
    if (borracha) {
      p.estrela(l, ESTRELA[n]! * 0.3, ESTRELA[n]! * 0.8, 0.08 + 0.02 * n, viva(l.outra), 1, 1, 0.8, FORMA.estrela, CURVA.cel, p.frente);
      p.nuvens(l, l, 2 + n, 0.005 + 0.0015 * n, 0.08 + 0.03 * n, 0.32, BORRACHA, 1, 1);
      p.anel(piso, CIMA, 0.006, 0.014 + 0.008 * n, 0.0028, 0.18, viva(l.cor), 1, 1, CURVA.cel, M);
    } else {
      p.estrela(l, ESTRELA[n]! * 0.35, ESTRELA[n]!, 0.07 + 0.025 * n, OURO, 1, 1, 1, FORMA.estrela, CURVA.cel, p.frente);
      const fator = l.classe === 'metal' ? 1 : 0.5;
      faiscas(p, l, FAISCAS[n]! * fator * 0.35, viva(l.cor));
      faiscas(p, { ...l, nx: -l.nx, nz: -l.nz }, FAISCAS[n]! * fator * 0.35, viva(l.outra));
      faiscas(p, l, FAISCAS[n]! * fator * 0.5, OURO, 0.8);
    }
    if (LINHAS[n]! > 0) linhas(p, piso, LINHAS[n]!, 0.028, 0.07 + 0.015 * (n - 3));
    if (n >= 4) p.anel(piso, CIMA, 0.012, 0.06, 0.003, 0.16, OURO, 1, 1, CURVA.cel, M);
    return TREMOR[n]!;
  },

  atrito(p, l) { if (p.alea() < 0.35) faiscas(p, l, 1, OURO, 0.6); },

  parede(p, l, n, dt) {
    if (dt > 0) { // raspão: uma faísca ou nuvenzinha de vez em quando
      if (l.classe === 'metal' || l.classe === 'misto') {
        if (p.alea() < 70 * dt) faiscas(p, { ...l, nx: l.nx + l.vx * 1.5, nz: l.nz + l.vz * 1.5 }, 1, p.alea() < 0.5 ? OURO : viva(l.cor), 0.8);
      }
      else if (p.alea() < 14 * dt) p.nuvens(l, l, 1, 0.0028, 0.05, 0.25, POEIRA, 1, 1);
      return 0;
    }
    p.estrela(l, 0.003, 0.007 + 0.004 * n, 0.09, OURO, 1, 1, 1, FORMA.estrela, CURVA.cel, p.frente);
    faiscas(p, l, 2 + 2 * n, OURO, 0.8);
    return n >= 3 ? 0.0006 : 0;
  },

  poeira(p, l, dt) {
    if (l.vel > 0.5 && p.alea() < Math.min(1, l.vel / 1.2) * 6 * dt) p.nuvens(l, CIMA, 1, 0.0045, 0.04, 0.3, POEIRA, 1, 1);
  },

  voo(p, l, forca, dt) { // linhas de velocidade atrás do bey: tinta e a cor dele
    for (let i = 0, k = p.contar(55 * forca * dt); i < k; i++) {
      const lado = (p.alea() - 0.5) * 0.04, o = { x: l.x - l.vz * lado, y: l.y + (p.alea() - 0.3) * 0.012, z: l.z + l.vx * lado };
      const m = p.base(o), c = p.alea() < 0.5 ? viva(l.cor) : TINTA;
      m.forma = FORMA.lasca; m.ex = -l.vx; m.ey = 0; m.ez = -l.vz; m.tam0 = 0.03 + p.alea() * 0.02; m.tam1 = 0.012; m.larg = 0.0014;
      m.vx = -l.vx * 0.2; m.vz = -l.vz * 0.2; m.vida = 0.13; m.dureza = 1; m.curva = CURVA.cel;
      m.r = c[0]; m.g = c[1]; m.b = c[2]; m.a = 0.9;
      p.materia.emitir(m);
    }
  },

  pouso(p, l) {
    p.anel(l, CIMA, 0.008, 0.04, 0.003, 0.2, viva(l.cor), 1, 1, CURVA.cel, p.materia);
    p.nuvens(l, CIMA, 6, 0.007, 0.14, 0.3, POEIRA, 1, 1);
    return 0.0005;
  },

  ringOut(p, l) {
    const M = p.materia;
    p.estrela(l, 0.012, 0.045, 0.2, viva(l.cor), 1, 1, 1, FORMA.estrela, CURVA.cel, p.frente);
    p.estrela(l, 0.006, 0.024, 0.12, OURO, 1, 1, 1, FORMA.estrela, CURVA.cel, p.frente);
    p.anel(l, l, 0.01, 0.065, 0.004, 0.24, viva(l.cor), 1, 1, CURVA.cel, M);
    faiscas(p, l, 14, viva(l.cor), 1.4);
    faiscas(p, l, 8, OURO, 1.2);
    linhas(p, { x: l.x, y: l.y, z: l.z }, 18, 0.03, 0.09);
    p.nuvens(l, l, 6, 0.009, 0.16, 0.4, POEIRA, 1, 1);
    return 0.0028;
  },

  parou(p, l) { // o anel na cor do bey se fecha sobre ele e a nuvem assenta
    const piso = { x: l.x, y: l.piso + 0.001, z: l.z };
    p.anel(piso, CIMA, 0.05, 0.026, 0.003, 0.4, viva(l.cor), 1, 1, CURVA.cel, p.materia);
    p.nuvens(piso, CIMA, 4, 0.007, 0.04, 0.5, POEIRA, 1, 1);
    return 0;
  },
};
