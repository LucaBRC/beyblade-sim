// claude---(vfx-bonitos)
// Direção EN, "Choque de Energia": cada batida solta duas estrelas de impacto (Hit Animation 2, CC0) tingidas nas cores
// dos dois beys, uma de cada lado do contato, e faíscas nas mesmas cores. O forte ganha o golpe branco e a onda de
// choque; o fortíssimo e o ring-out explodem (2D Explosion Animations #2, CC0). Bloom aceso só no choque.

import { comOnda } from '../folhas/onda.ts';
import { poolFolhas } from '../folhas/pool.ts';
import { pulsoTela } from '../folhas/pulso.ts';
import type { Nivel } from '../niveis.ts';
import type { Cor3 } from '../receitas.ts';
import { mistura } from './cores.ts';
import type { Direcao, Lance } from './direcao.ts';
import { faiscasRastro, poeiraLeve } from './folhas-pincel.ts';

const CIMA = { nx: 0, ny: 1, nz: 0 };
/** por nível (toque..fortíssimo): tamanho da estrela (m), faíscas, onda (0..1), bloom extra, tremor (m) */
const ESTRELA = [0.03, 0.045, 0.07, 0.1, 0.14];
const FAISCAS = [0, 3, 6, 10, 18];
const ONDA = [0, 0, 0, 0.55, 1];
const BRILHO = [0, 0.06, 0.15, 0.3, 0.5];
const TREMOR = [0, 0, 0.0005, 0.0016, 0.0032];
/** a cor do bey acesa (acima de 1 alimenta o bloom) */
const acesa = (c: Cor3, k: number): Cor3 => { const m = mistura(c, [1, 1, 1], 0.1); return [m[0] * k, m[1] * k, m[2] * k]; };

function estrela(p: { alea(): number }, l: Lance, n: Nivel, sinal: number, cor: Cor3): void {
  const d = ESTRELA[n]! * 0.18 * sinal;
  poolFolhas.emitir('estrela', {
    x: l.x + l.nx * d, y: l.y, z: l.z + l.nz * d, tam: ESTRELA[n]!, vida: 0.24 + 0.05 * n, giro: p.alea() * 6.283,
    cor: acesa(cor, 0.95 + 0.07 * n), tinta: 0.9,
  });
}

export const ENERGIA: Direcao = {
  sigla: 'EN',
  nome: 'Choque de Energia',
  titulo: 'Choque de Energia',
  descricao: 'Estrelas de impacto nas cores dos dois beys e faíscas coloridas; o forte abre onda de choque na tela; o fortíssimo e o ring-out explodem.',
  palco: { fundo: 0x0b0d16, hemi: 1.1, sol: 1.45, bloom: comOnda({ forca: 0.4, raio: 0.45, limiar: 1.05 }) },
  fita: { aditiva: true, largura: 0.009, cauda: 0.0008, vida: 0.3, vCheia: 0.6, alfa: 0.55, queda: 1.5, sobe: 0, cor: null, brilho: 1.6 },
  fitaNoPiso: false,

  choque(p, l, n: Nivel) {
    const borracha = l.classe === 'borracha';
    estrela(p, l, n, 1, l.cor);
    estrela(p, l, n, -1, l.outra);
    if (n >= 3) poolFolhas.emitir('golpe', { x: l.x, y: l.y, z: l.z, dx: l.nx, dy: 0.2, dz: l.nz, tam: ESTRELA[n]! * 1.1, vida: 0.3, cor: [1.1, 1.1, 1.15] });
    if (n >= 4) poolFolhas.emitir('explosao', { x: l.x, y: l.y, z: l.z, tam: 0.09, vida: 0.75, giro: p.alea() * 6.283, cor: acesa(l.outra, 1.2), tinta: 0.35 });
    if (!borracha) {
      faiscasRastro(p, l, FAISCAS[n]! * 0.5, acesa(l.cor, 1.3), 0.8 + 0.12 * n);
      faiscasRastro(p, { ...l, nx: -l.nx, nz: -l.nz }, FAISCAS[n]! * 0.5, acesa(l.outra, 1.3), 0.8 + 0.12 * n);
    } else poeiraLeve(p, l, 2 + n);
    if (ONDA[n]! > 0) pulsoTela.onda(l.x, l.y, l.z, ONDA[n]!);
    pulsoTela.acender(BRILHO[n]!);
    return TREMOR[n]! * (borracha ? 0.7 : 1);
  },

  atrito(p, l) { if (p.alea() < 0.35) faiscasRastro(p, l, 1, acesa(p.alea() < 0.5 ? l.cor : l.outra, 1.3), 0.6); },

  parede(p, l, n, dt) {
    if (dt > 0) { if (l.classe !== 'borracha' && p.alea() < 30 * dt) faiscasRastro(p, l, 1, acesa(l.cor, 1.2), 0.6); return 0; }
    poolFolhas.emitir('estrela', { x: l.x, y: l.y, z: l.z, tam: 0.018 + 0.007 * n, vida: 0.22, giro: p.alea() * 6.283, cor: acesa(l.cor, 1.2), tinta: 0.9 });
    faiscasRastro(p, l, 1 + 2 * n, acesa(l.cor, 1.3), 0.8);
    pulsoTela.acender(0.2 * n);
    return n >= 3 ? 0.0006 : 0;
  },

  poeira(p, l, dt) { if (l.vel > 0.5 && p.alea() < Math.min(1, l.vel / 1.2) * 4 * dt) poeiraLeve(p, l, 1); },

  voo() { /* o lançamento fica limpo: a energia é do choque */ },

  pouso(p, l) {
    p.anel(l, CIMA, 0.008, 0.05, 0.003, 0.25, acesa(l.cor, 1.4), 0.9);
    return 0.0005;
  },

  ringOut(p, l) {
    poolFolhas.emitir('explosao', { x: l.x, y: l.y, z: l.z, tam: 0.18, vida: 1.2, giro: p.alea() * 6.283, cor: [1.3, 1.2, 1.1] });
    estrela(p, l, 4, 1, l.cor);
    faiscasRastro(p, l, 26, acesa(l.cor, 1.4), 1.4);
    pulsoTela.onda(l.x, l.y, l.z, 1); pulsoTela.acender(0.55);
    return 0.003;
  },

  parou(p, l) {
    p.anel({ x: l.x, y: l.piso + 0.001, z: l.z }, CIMA, 0.05, 0.026, 0.003, 0.4, acesa(l.cor, 1.2), 0.7);
    return 0;
  },
};
