// claude---(vfx-opus)
// Direção B, "transmissão realista": o que uma câmera de TV pegaria num estádio de verdade. Faíscas físicas (riscos finos
// e quentes, com gravidade e quique no piso, esfriando do branco ao laranja), um ponto quente de 1 quadro no choque,
// poeira de plástico mal visível, borracha que solta pó escuro, marcas de raspão no piso como rastro. Sem anel, sem
// estrela, sem cor de bey nos efeitos. Sem bloom: medido, o bloom custa 3,6 a 4,0 ms de GPU na GTX 1060 (a 1900×990), mais da
// metade do quadro de 164 Hz. O brilho da faísca é um halo aditivo desenhado (disco suave), de custo desprezível.

import type { Nivel } from '../niveis.ts';
import type { Cor3 } from '../receitas.ts';
import { vezes } from './cores.ts';
import type { Direcao, Lance } from './direcao.ts';
import { CURVA, FORMA } from './particulas.ts';
import type { Pincel } from './pincel.ts';

const QUENTE: Cor3 = [1, 0.55, 0.16];
/** a faísca pintada (mistura normal): amarelo-laranja saturado aparece no estádio claro, o branco aditivo sumia */
const FAISCA: Cor3 = [1, 0.7, 0.18];
const PO_PLASTICO: Cor3 = [0.86, 0.87, 0.9];
const PO_BORRACHA: Cor3 = [0.2, 0.19, 0.2];
const CIMA = { nx: 0, ny: 1, nz: 0 };
/** por nível: faíscas, raio do ponto quente (m), tremor (m) */
const FAISCAS = [0, 5, 14, 34, 70];
const PONTO = [0, 0.003, 0.005, 0.008, 0.012];
const TREMOR = [0, 0, 0, 0.0005, 0.0011];

/** Faíscas de verdade: rápidas, finas, caem e quicam; o miolo branco é o metal incandescente. */
function faiscas(p: Pincel, l: Lance, n: number, vel: number, vida = 0.32): void {
  p.leque(l, l, n, { vel, vida, comp: 0.008, larg: 0.0008, abertura: 1.3, subida: 0.25, cor: FAISCA, a: 1,
    nucleo: 0.35, grav: 9.8, arrasto: 2.2, quica: 0.35, curva: CURVA.linear, variacao: 1 }, p.materia);
}

function pontoQuente(p: Pincel, l: Lance, r: number): void {
  p.estrela(l, r * 0.5, r, 0.05, [1, 0.92, 0.6], 1, 0, 1, FORMA.disco, CURVA.estalo, p.frente);
  p.estrela(l, r * 1.5, r * 3.2, 0.09, vezes(QUENTE, 0.9), 0.45, 0, 0, FORMA.disco, CURVA.estalo, p.luz); // o halo (bloom falso)
}

export const TRANSMISSAO: Direcao = {
  sigla: 'B',
  nome: 'B · transmissão realista',
  titulo: 'Transmissão realista', // claude---(ux-efeitos)
  descricao: 'O que uma câmera de TV pegaria: riscos finos de faísca que caem e quicam, pó escuro e marcas de raspão no piso.',
  palco: { fundo: 0x0e1014, hemi: 1.15, sol: 1.6, bloom: null },
  fita: { aditiva: false, largura: 0.0026, cauda: 0.0012, vida: 1.8, vCheia: 0.5, alfa: 0.32, queda: 1.2, sobe: 0.0003, cor: [0.16, 0.16, 0.19], brilho: 1 },
  fitaNoPiso: true,

  choque(p, l, n: Nivel) {
    if (l.classe === 'borracha') { // borracha: pó escuro e farelo; nenhum brilho
      p.nuvens(l, l, 3 + 3 * n, 0.006 + 0.002 * n, 0.1 + 0.05 * n, 0.7, PO_BORRACHA, 0.55); // claude---(vfx-opus) mais legível
      p.nuvens(l, l, 2 + n, 0.009 + 0.002 * n, 0.06 + 0.03 * n, 0.9, PO_PLASTICO, 0.3);
      p.leque(l, l, 3 * n, { vel: 0.6, vida: 0.45, comp: 0.0016, larg: 0.0013, abertura: 1.2, subida: 0.4, cor: PO_BORRACHA, a: 1,
        forma: FORMA.disco, grav: 9.8, arrasto: 1, quica: 0.25, dureza: 1 }, p.materia);
      return TREMOR[n]! * 0.6;
    }
    const fator = l.classe === 'metal' ? 1 : 0.35;
    pontoQuente(p, l, PONTO[n]! * (l.classe === 'metal' ? 1 : 0.6));
    faiscas(p, l, FAISCAS[n]! * fator, 0.55 + 0.22 * n, 0.22 + 0.03 * n);
    if (l.classe === 'misto') p.nuvens(l, l, n, 0.004, 0.06, 0.4, PO_PLASTICO, 0.25);
    return TREMOR[n]!;
  },

  atrito(p, l) { faiscas(p, l, 0.6, 0.6, 0.22); },

  parede(p, l, n, dt) {
    const metal = l.classe === 'metal' || l.classe === 'misto';
    const tangente = { ...l, nx: l.nx * 0.4 + l.vx, ny: l.ny * 0.4 + 0.2, nz: l.nz * 0.4 + l.vz };
    if (dt > 0) { // raspão: chuvinha de faíscas para trás do movimento, ou pó de plástico
      if (metal) faiscas(p, tangente, 120 * dt, 0.7, 0.25);
      else p.nuvens(l, l, 18 * dt, 0.003, 0.03, 0.5, PO_PLASTICO, 0.22);
      return 0;
    }
    if (metal) { pontoQuente(p, l, PONTO[n]! * 0.8); faiscas(p, tangente, FAISCAS[n]! * 0.6, 0.8 + 0.3 * n); }
    p.nuvens(l, l, 2 + 2 * n, 0.004, 0.05, 0.6, PO_PLASTICO, 0.25);
    return n >= 3 ? 0.0005 : 0;
  },

  poeira(p, l, dt) {
    p.nuvens(l, CIMA, Math.min(1.5, l.vel) * 12 * dt, 0.0035, 0.025, 0.7, PO_PLASTICO, 0.16);
  },

  voo() { /* no ar não há o que ver além do bey */ },

  pouso(p, l) { // o pó do piso abre num anel baixo
    for (let i = 0, k = p.contar(14); i < k; i++) {
      const a = (i / k) * 2 * Math.PI;
      p.nuvens(
        { x: l.x + Math.cos(a) * 0.012, y: l.y + 0.002, z: l.z + Math.sin(a) * 0.012 }, { nx: Math.cos(a), ny: 0.2, nz: Math.sin(a) }, 1, 0.006, 0.12, 0.6,
        PO_PLASTICO, 0.22
      );
    }
    return 0.0004;
  },

  ringOut(p, l) { // batida na borda: pó, farelo de plástico e, se metal, faísca
    pontoQuente(p, l, 0.006);
    faiscas(p, l, 40, 1.4);
    p.nuvens(l, l, 16, 0.008, 0.16, 0.8, PO_PLASTICO, 0.3);
    p.leque(l, l, 10, { vel: 0.9, vida: 0.6, comp: 0.0018, larg: 0.0015, abertura: 1, subida: 0.6, cor: [0.9, 0.9, 0.92], a: 1,
      forma: FORMA.disco, grav: 9.8, arrasto: 0.5, dureza: 1, quica: 0.3 }, p.materia);
    return 0.0015;
  },

  parou(p, l) { p.nuvens({ x: l.x, y: l.piso + 0.001, z: l.z }, CIMA, 6, 0.005, 0.03, 0.7, PO_PLASTICO, 0.18); return 0; },
};
