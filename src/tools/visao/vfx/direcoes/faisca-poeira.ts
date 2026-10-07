// claude---(vfx-gemini-b)
// Direção "Faísca e Poeira": resgata a matéria física das primeiras versões do Gemini (faíscas balísticas que
// esfriam do branco incandescente ao vermelho escuro, poeira de piso e borracha, detritos balísticos com quique,
// rastro do lançamento colorido e clarão local no ponto do ring out) e soma os avanços da proposta do Astra
// (ritmo próprio e contrastante entre forte e fortíssimo, acento de câmera curto e sem tremedeira contínua,
// ring out violento vs sleep out silencioso e regras estritas contra poluição visual).
// Hitstop 0, sem bloom, sem aura permanente. Puro: sem Three.js.

import type { Nivel } from '../niveis.ts';
import type { Cor3 } from '../receitas.ts';
import type { Direcao, Lance } from './direcao.ts';
import { CURVA, FORMA } from './particulas.ts';
import type { Pincel } from './pincel.ts';

const CIMA = { nx: 0, ny: 1, nz: 0 };
/** branco-amarelado incandescente (esfria para laranja e vermelho no ar via gravidade em sprites.ts) */
const FAISCA_QUENTE: Cor3 = [1, 0.95, 0.68];
const PO_PISO: Cor3 = [0.82, 0.83, 0.87];
const PO_BORRACHA: Cor3 = [0.18, 0.18, 0.2];
const PO_PLASTICO: Cor3 = [0.88, 0.89, 0.92];
const DETRITO: Cor3 = [0.36, 0.36, 0.39];

/** Acentos curtos de câmera por nível (m), respeitando teto de 4 mm */
const TREMOR = [0, 0, 0, 0.0012, 0.0028];
/** Quantidade de faíscas balísticas */
const QTD_FAISCAS = [0, 4, 12, 28, 52];
/** Raio do núcleo quente de contato (m) */
const RAIO_PONTO = [0, 0.0025, 0.005, 0.009, 0.016];

/** Faíscas balísticas com gravidade e quique; esfriam ao longo da trajetória */
function faiscasBalisticas(p: Pincel, l: Lance, n: number, vel: number, vida = 0.32): void {
  p.leque(l, l, n, {
    vel, vida, comp: 0.009, larg: 0.0008, abertura: 1.25, subida: 0.25,
    cor: FAISCA_QUENTE, a: 1, nucleo: 0.6, grav: 9.8, arrasto: 2.0, quica: 0.36,
    curva: CURVA.linear, variacao: 0.8,
  }, p.luz);
}

/** Ponto quente incandescente no exato ponto de contato */
function pontoQuente(p: Pincel, l: Lance, r: number, fortissimo = false): void {
  p.estrela(l, r * 0.45, r, 0.045, [1, 1, 0.92], 1, 0, 1, FORMA.disco, CURVA.estalo, p.frente);
  p.estrela(l, r * 1.2, r * (fortissimo ? 3.4 : 2.5), fortissimo ? 0.08 : 0.06, [1, 0.6, 0.2], 0.5, 0, 0, FORMA.disco, CURVA.estalo, p.luz);
}

export const FAISCA_POEIRA: Direcao = {
  sigla: 'FP',
  nome: 'Faísca e Poeira',
  titulo: 'Faísca e poeira', // claude---(ux-efeitos)
  descricao: 'Faíscas que esfriam do branco ao vermelho, poeira de piso e de borracha e detritos que quicam; ring-out violento, sleep-out calmo.',
  palco: { fundo: 0x0e1015, hemi: 1.15, sol: 1.55, bloom: null },
  fita: { aditiva: false, largura: 0.0024, cauda: 0.0012, vida: 1.5, vCheia: 0.5, alfa: 0.28, queda: 1.2, sobe: 0.0003, cor: [0.15, 0.15, 0.18], brilho: 1 },
  fitaNoPiso: true,

  choque(p, l, n: Nivel) {
    if (l.classe === 'borracha') {
      p.nuvens(l, l, 4 + 4 * n, 0.006 + 0.002 * n, 0.1 + 0.04 * n, 0.5, PO_BORRACHA, 0.6);
      p.leque(
        l, l, 2 * n,
        {
          vel: 0.7, vida: 0.4, comp: 0.0018, larg: 0.0014, abertura: 1.1, subida: 0.35, cor: PO_BORRACHA, a: 1, forma: FORMA.disco, grav: 9.8, quica: 0.25,
          dureza: 1
        },
        p.materia
      );
      return TREMOR[n]! * 0.7;
    }

    const fatorMetal = l.classe === 'metal' ? 1 : 0.5;
    const rPonto = RAIO_PONTO[n]! * (l.classe === 'metal' ? 1 : 0.7);
    pontoQuente(p, l, rPonto, n === 4);

    if (n === 4) {
      // FORTÍSSIMO: Ritmo próprio em duas fases
      // Fase 1: explosão de faíscas balísticas quentes e poeira rente ao piso
      faiscasBalisticas(p, l, QTD_FAISCAS[4]! * fatorMetal, 1.45, 0.38);
      p.nuvens(l, l, 10, 0.007, 0.14, 0.42, PO_PISO, 0.32);
      // Fase 2: detritos que voam e quicam, com riscos de velocidade na separação
      p.leque(
        l, l, 10,
        {
          vel: 1.1, vida: 0.48, comp: 0.002, larg: 0.0015, abertura: 1.2, subida: 0.45, cor: DETRITO, a: 1, forma: FORMA.disco, grav: 9.8, quica: 0.3, dureza: 1
        },
        p.materia
      );
      p.leque(
        l, l, 6, { vel: 1.8, vida: 0.12, comp: 0.016, larg: 0.0009, abertura: 0.4, subida: 0.1, cor: FAISCA_QUENTE, a: 0.9, grav: 0, curva: CURVA.estalo },
        p.luz
      );
      return TREMOR[4]!;
    }

    if (n === 3) {
      // FORTE: batida direcional com faíscas balísticas e sopro no piso
      faiscasBalisticas(p, l, QTD_FAISCAS[3]! * fatorMetal, 0.85, 0.3);
      p.nuvens(l, l, 5, 0.005, 0.08, 0.32, PO_PISO, 0.25);
      if (l.classe === 'misto') p.nuvens(l, l, 3, 0.005, 0.05, 0.25, PO_PLASTICO, 0.2);
      return TREMOR[3]!;
    }

    if (n > 0) {
      faiscasBalisticas(p, l, QTD_FAISCAS[n]! * fatorMetal, 0.45 + 0.15 * n, 0.22);
      if (n === 2) p.nuvens(l, l, 2, 0.004, 0.04, 0.2, PO_PISO, 0.18);
    }
    return 0;
  },

  atrito(p, l, dt) {
    faiscasBalisticas(p, l, 32 * dt, 0.7, 0.24);
  },

  parede(p, l, n, dt) {
    const metal = l.classe === 'metal' || l.classe === 'misto';
    const tangente = { ...l, nx: l.nx * 0.4 + l.vx, ny: l.ny * 0.4 + 0.2, nz: l.nz * 0.4 + l.vz };
    if (dt > 0) {
      if (metal) faiscasBalisticas(p, tangente, 90 * dt, 0.75, 0.22);
      else p.nuvens(l, l, 16 * dt, 0.003, 0.03, 0.45, PO_PLASTICO, 0.2);
      return 0;
    }
    if (metal) {
      pontoQuente(p, l, RAIO_PONTO[n]! * 0.75);
      faiscasBalisticas(p, tangente, QTD_FAISCAS[n]! * 0.5, 0.8 + 0.25 * n);
    }
    p.nuvens(l, l, 3 + 2 * n, 0.005, 0.06, 0.4, PO_PLASTICO, 0.24);
    return n >= 3 ? 0.0006 : 0;
  },

  poeira(p, l, dt) {
    p.nuvens(l, CIMA, Math.min(1.5, l.vel) * 10 * dt, 0.0035, 0.024, 0.5, PO_PISO, 0.16);
  },

  voo(p, l, forca, dt) {
    // Rastro do lançamento (commit 2685ca8): riscos na cor do bey caindo com forca²
    if (forca < 0.03 || l.vel < 0.15) return;
    const intensidade = forca * forca;
    const q = p.contar(22 * intensidade * dt * 60);
    if (q <= 0) return;
    const dirOposta = { nx: -l.vx, ny: 0.15, nz: -l.vz };
    p.leque(l, dirOposta, q, {
      vel: l.vel * 0.7, vida: 0.18 + 0.1 * forca, comp: 0.012 + 0.01 * forca, larg: 0.001,
      abertura: 0.35, subida: 0.05, cor: l.cor, a: 0.85 * intensidade,
      grav: 0, arrasto: 1.5, curva: CURVA.estalo,
    }, p.luz);
  },

  pouso(p, l) {
    // Primeiro pouso: sopro de poeira radial que abre no piso (commit 2685ca8)
    const k = p.contar(16);
    for (let i = 0; i < k; i++) {
      const a = (i / k) * 2 * Math.PI;
      const px = l.x + Math.cos(a) * 0.012;
      const pz = l.z + Math.sin(a) * 0.012;
      p.nuvens({ x: px, y: l.y + 0.001, z: pz }, { nx: Math.cos(a), ny: 0.22, nz: Math.sin(a) }, 1, 0.0055, 0.11, 0.5, PO_PISO, 0.24);
    }
    return 0.0005;
  },

  ringOut(p, l) {
    // Ring Out: clarão no ponto da saída, poeira e detritos (commit 0580144)
    pontoQuente(p, l, 0.014, true);
    p.nuvens(l, l, 24, 0.0075, 0.18, 0.55, PO_PISO, 0.32);
    p.leque(
      l, l, 14,
      {
        vel: 1.15, vida: 0.55, comp: 0.0022, larg: 0.0016, abertura: 0.95, subida: 0.55, cor: DETRITO, a: 1, forma: FORMA.disco, grav: 9.8, arrasto: 0.8,
        quica: 0.32, dureza: 1
      },
      p.materia
    );
    if (l.classe === 'metal' || l.classe === 'misto') {
      faiscasBalisticas(p, l, 22, 1.3, 0.35);
    }
    return 0.0018;
  },

  parou(p, l) {
    // Sleep out: sem explosão, clarão ou tremor. Sopro suave de poeira rente ao piso
    p.nuvens({ x: l.x, y: l.piso + 0.001, z: l.z }, CIMA, 5, 0.0045, 0.028, 0.5, PO_PISO, 0.2);
    return 0;
  },
};
