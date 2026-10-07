// claude---(vfx-opus)
// Direção C, "grafismo de transmissão" (minha): a realidade aumentada das transmissões de esporte (Hawk-Eye, F1 na TV).
// Grafismo chapado deitado no estádio, de borda nítida: o rastro é uma linha fina na cor do bey colada no piso; o choque
// vira um alvo amarelo que abre no piso com um pino vertical (o tamanho diz o nível); a parede ganha um arco no plano
// dela; o raspão deixa uma linha pontilhada; o ring-out, um marcador na saída; o sleep-out, um alvo que se fecha.
// Física só no mínimo (poucas faíscas brancas). Sem bloom, sem luz: o grafismo é informação, não brilho.

import type { Nivel } from '../niveis.ts';
import type { Cor3 } from '../receitas.ts';
import { BRANCO, mistura } from './cores.ts';
import type { Direcao, Lance } from './direcao.ts';
import { CURVA, FORMA } from './particulas.ts';
import type { Pincel, Ponto } from './pincel.ts';

const AMARELO: Cor3 = [1, 0.84, 0.1];
const CINZA: Cor3 = [0.5, 0.52, 0.62];
const CIMA = { nx: 0, ny: 1, nz: 0 };
const RAIO = [0, 0.016, 0.026, 0.04, 0.055];
const viva = (c: Cor3): Cor3 => mistura(c, BRANCO, 0.1);

/** Pino vertical (haste + cabeça em losango) sobre o ponto, por cima de tudo. */
function pino(p: Pincel, o: Ponto, altura: number, cor: Cor3, vida: number): void {
  const m = p.base(o); // a lasca vai da cabeça (o piso) para trás do eixo: eixo para baixo = cresce para cima
  m.forma = FORMA.lasca; m.ex = 0; m.ey = -1; m.ez = 0; m.tam0 = altura * 0.3; m.tam1 = altura; m.larg = 0.0018;
  m.vida = vida; m.dureza = 1; m.curva = CURVA.cel; m.r = cor[0]; m.g = cor[1]; m.b = cor[2]; m.a = 1;
  p.frente.emitir(m);
  p.estrela({ x: o.x, y: o.y + altura, z: o.z }, 0.003, 0.0065, vida, cor, 1, 1, 0.4, FORMA.estrela, CURVA.cel, p.frente);
}

/** Pontos parados (linha pontilhada, rastro do voo, anel de pontos). */
function ponto(p: Pincel, o: Ponto, r: number, cor: Cor3, vida: number, vx = 0, vz = 0): void {
  const m = p.base(o);
  m.forma = FORMA.disco; m.tam0 = m.tam1 = r; m.vida = vida; m.dureza = 1; m.curva = CURVA.cel; m.vx = vx; m.vz = vz;
  m.r = cor[0]; m.g = cor[1]; m.b = cor[2]; m.a = 1;
  p.materia.emitir(m);
}

function alvo(p: Pincel, o: Ponto, r: number, cor: Cor3, ticks: number, vida: number, fecha = false): void {
  const piso = { x: o.x, y: o.y + 0.0005, z: o.z };
  p.anel(piso, CIMA, fecha ? r * 1.8 : r * 0.25, r, 0.0016, vida, cor, 1, 1, CURVA.cel, p.materia);
  if (ticks > 0) p.lascas(piso, ticks, fecha ? r * 1.9 : r * 0.6, fecha ? r * 1.15 : r * 1.25, r * 0.3, 0.0013, vida * 0.8, cor, 1, 1, p.materia);
}

export const GRAFISMO: Direcao = {
  sigla: 'C',
  nome: 'C · grafismo de transmissão',
  titulo: 'Grafismo de transmissão', // claude---(ux-efeitos)
  descricao: 'Desenhos chapados no piso, como a realidade aumentada do esporte: rastro em linha, alvo amarelo no choque e arco na parede.',
  palco: { fundo: 0x0b0e14, hemi: 1.25, sol: 1.5, bloom: null },
  fita: { aditiva: false, largura: 0.0032, cauda: 0.0008, vida: 0.9, vCheia: 0.3, alfa: 0.95, queda: 1, sobe: 0.0006, cor: null, brilho: 1 },
  fitaNoPiso: true,

  choque(p, l, n: Nivel) {
    const piso = { x: l.x, y: l.piso, z: l.z };
    if (l.classe === 'borracha') { // anel de pontos cinza: não é metal
      for (let i = 0, k = 6 + 2 * n; i < k; i++) {
        const a = (i / k) * 2 * Math.PI, v = RAIO[n]! / 0.3;
        ponto(p, { x: l.x, y: l.piso + 0.0006, z: l.z }, 0.0016, CINZA, 0.3, Math.cos(a) * v, Math.sin(a) * v);
      }
    } else alvo(p, piso, RAIO[n]!, AMARELO, n >= 2 ? 4 * (n - 1) : 0, 0.32);
    if (n >= 3) {
      alvo(p, piso, RAIO[n]! * 0.6, viva(l.cor), 0, 0.28);
      pino(p, piso, 0.03 + 0.012 * (n - 3), l.classe === 'borracha' ? CINZA : AMARELO, 0.45);
    }
    if (l.classe !== 'borracha') p.leque(
      l, l, [0, 2, 4, 7, 11][n]!,
      { vel: 0.7, vida: 0.14, comp: 0.006, larg: 0.0009, abertura: 1, subida: 0.3, cor: BRANCO, a: 1, dureza: 1, arrasto: 6, curva: CURVA.cel }, p.materia
    );
    return n >= 3 ? 0.0004 * (n - 2) : 0;
  },

  atrito() { /* o grafismo marca as batidas, não o atrito */ },

  parede(p, l, n, dt) {
    if (dt > 0) { if (p.alea() < 30 * dt) ponto(p, l, 0.0014, AMARELO, 0.5); return 0; } // linha pontilhada do raspão
    p.anel(l, l, 0.004, 0.012 + 0.006 * n, 0.0016, 0.35, AMARELO, 1, 1, CURVA.cel, p.frente);
    if (n >= 3) pino(p, { x: l.x, y: l.piso, z: l.z }, 0.03, AMARELO, 0.45);
    return 0;
  },

  poeira(p, l, dt) { if (p.alea() < Math.min(1, l.vel) * 6 * dt) ponto(p, { x: l.x, y: l.piso + 0.0005, z: l.z }, 0.0011, CINZA, 0.4); },

  voo(p, l, forca, dt) { if (p.alea() < 70 * dt * Math.max(0.3, forca)) ponto(p, l, 0.0013, viva(l.cor), 0.7); },

  pouso(p, l) { alvo(p, l, 0.022, viva(l.cor), 4, 0.5); return 0; },

  ringOut(p, l) { // marcador na saída: alvo no piso na cor de quem saiu, anel amarelo e pino alto
    const piso = { x: l.x, y: l.piso, z: l.z };
    alvo(p, piso, 0.045, viva(l.cor), 8, 0.7);
    alvo(p, piso, 0.022, AMARELO, 0, 0.5);
    pino(p, piso, 0.06, viva(l.cor), 0.9);
    return 0.0008;
  },

  parou(p, l) { alvo(p, { x: l.x, y: l.piso, z: l.z }, 0.03, viva(l.cor), 4, 0.9, true); return 0; },
};
