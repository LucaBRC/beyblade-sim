// claude---(vfx-bonitos)
// Direção GM, "Golpe Mangá": o golpe desenhado quadro a quadro (Hit Animation, CC0) no ponto do choque, virado para onde
// a batida empurra, com faíscas douradas de rastro longo. O choque forte abre uma onda de choque na tela e acende o bloom
// só naquele instante; o fortíssimo ganha a estrela de impacto atrás. Tudo cresce com o nível do choque.

import { comOnda } from '../folhas/onda.ts';
import { poolFolhas } from '../folhas/pool.ts';
import { pulsoTela } from '../folhas/pulso.ts';
import type { Nivel } from '../niveis.ts';
import type { Cor3 } from '../receitas.ts';
import { mistura } from './cores.ts';
import type { Direcao, Lance } from './direcao.ts';
import { faiscasRastro, poeiraLeve } from './folhas-pincel.ts';

const OURO: Cor3 = [1, 0.8, 0.3];
const CIMA = { nx: 0, ny: 1, nz: 0 };
/** por nível (toque..fortíssimo): tamanho do golpe (m), faíscas, onda (0..1), bloom extra, tremor (m) */
const GOLPE = [0.03, 0.05, 0.08, 0.12, 0.17];
const FAISCAS = [0, 4, 8, 14, 24];
const ONDA = [0, 0, 0, 0.45, 0.9];
const BRILHO = [0, 0.05, 0.12, 0.25, 0.45];
const TREMOR = [0, 0, 0.0004, 0.0014, 0.003];

function golpe(l: Lance, n: Nivel, sinal: number, cor: Cor3, tinta: number, escala = 1): void {
  poolFolhas.emitir('golpe', {
    x: l.x, y: l.y, z: l.z, dx: l.nx * sinal, dy: 0.25, dz: l.nz * sinal, tam: GOLPE[n]! * escala, vida: 0.2 + 0.05 * n,
    cor, tinta, a: 1,
  });
}

export const GOLPE_MANGA: Direcao = {
  sigla: 'GM',
  nome: 'Golpe Mangá',
  titulo: 'Golpe Mangá',
  descricao: 'Golpe desenhado quadro a quadro no choque, virado para onde a batida empurra, com faíscas douradas; o forte abre onda de choque na tela.',
  palco: { fundo: 0x10131d, hemi: 1.2, sol: 1.5, bloom: comOnda({ forca: 0.3, raio: 0.35, limiar: 1.05 }) },
  fita: { aditiva: true, largura: 0.007, cauda: 0.0006, vida: 0.22, vCheia: 0.6, alfa: 0.45, queda: 1.6, sobe: 0, cor: null, brilho: 1.3 },
  fitaNoPiso: false,

  choque(p, l, n: Nivel) {
    const borracha = l.classe === 'borracha', brilho = 1.05 + 0.06 * n;
    golpe(l, n, 1, [brilho, brilho, brilho], 0);
    if (n >= 3) golpe(l, n, -1, mistura(l.outra, [1, 1, 1], 0.2), 0.85, 0.8);
    if (n >= 4) poolFolhas.emitir('estrela', { x: l.x, y: l.y, z: l.z, tam: GOLPE[n]! * 1.3, vida: 0.4, giro: p.alea() * 6.283, cor: [1.1, 1.0, 0.85] });
    if (!borracha) {
      const f = l.classe === 'metal' ? 1 : 0.55;
      faiscasRastro(p, l, FAISCAS[n]! * f, OURO, 0.8 + 0.12 * n);
      faiscasRastro(p, { ...l, nx: -l.nx, nz: -l.nz }, FAISCAS[n]! * f * 0.5, mistura(l.cor, OURO, 0.4), 0.7 + 0.1 * n);
    } else poeiraLeve(p, l, 2 + n);
    if (ONDA[n]! > 0) pulsoTela.onda(l.x, l.y, l.z, ONDA[n]!);
    pulsoTela.acender(BRILHO[n]!);
    return TREMOR[n]! * (borracha ? 0.7 : 1);
  },

  atrito(p, l) { if (p.alea() < 0.4) faiscasRastro(p, l, 1, OURO, 0.6); },

  parede(p, l, n, dt) {
    if (dt > 0) { if (l.classe !== 'borracha' && p.alea() < 40 * dt) faiscasRastro(p, l, 1, OURO, 0.6); return 0; }
    poolFolhas.emitir('estrela', { x: l.x, y: l.y, z: l.z, tam: 0.02 + 0.008 * n, vida: 0.22, giro: p.alea() * 6.283, cor: [1.1, 1.05, 1] });
    faiscasRastro(p, l, 2 + 2 * n, OURO, 0.8);
    pulsoTela.acender(0.15 * n);
    return n >= 3 ? 0.0006 : 0;
  },

  poeira(p, l, dt) { if (l.vel > 0.5 && p.alea() < Math.min(1, l.vel / 1.2) * 4 * dt) poeiraLeve(p, l, 1); },

  voo() { /* sem efeito no voo do lançador: o golpe é o protagonista */ },

  pouso(p, l) {
    poolFolhas.emitir('estrela', { x: l.x, y: l.y + 0.004, z: l.z, tam: 0.035, vida: 0.25, giro: p.alea() * 6.283, cor: l.cor, tinta: 0.8 });
    p.anel(l, CIMA, 0.008, 0.045, 0.003, 0.22, mistura(l.cor, [1, 1, 1], 0.3), 0.8);
    return 0.0005;
  },

  ringOut(p, l) {
    poolFolhas.emitir('explosao', { x: l.x, y: l.y, z: l.z, tam: 0.16, vida: 1.1, giro: p.alea() * 6.283, cor: [1.3, 1.2, 1.1] });
    golpe(l, 4, 1, [1.5, 1.5, 1.5], 0, 1.2);
    faiscasRastro(p, l, 30, OURO, 1.4);
    pulsoTela.onda(l.x, l.y, l.z, 1); pulsoTela.acender(0.5);
    return 0.003;
  },

  parou(p, l) {
    p.anel({ x: l.x, y: l.piso + 0.001, z: l.z }, CIMA, 0.05, 0.026, 0.003, 0.4, mistura(l.cor, [1, 1, 1], 0.3), 0.7);
    return 0;
  },
};
