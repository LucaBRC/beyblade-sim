// claude---(vfx-astra)
// Metal sob pressão: matéria baixa, formas orientadas pela normal e nenhum brilho permanente.
import type { Direcao, Lance } from './direcao.ts';
import type { Pincel } from './pincel.ts';
import { CURVA, FORMA } from './particulas.ts';
import type { Cor3 } from '../receitas.ts';

const BRANCO: Cor3 = [1, 0.97, 0.91];
const PO: Cor3 = [0.57, 0.55, 0.51];

/** Crescente no piso: eixo horizontal aponta para fora do contato, nunca para a câmera. */
export function crescente(p: Pincel, l: Lance, sinal: number, raio: number, vida: number, contrair = false): void {
  const m = p.base({ x: l.x, y: l.piso + 0.0015, z: l.z });
  const h = Math.hypot(l.nx, l.nz) || 1;
  m.forma = FORMA.crescente; m.ex = sinal * l.nx / h; m.ey = 0; m.ez = sinal * l.nz / h;
  m.vx = contrair ? 0 : m.ex * 0.24; m.vz = contrair ? 0 : m.ez * 0.24;
  m.tam0 = contrair ? raio : raio * 0.45; m.tam1 = contrair ? raio * 0.45 : raio;
  m.larg = 0.002; m.vida = vida; m.a = 0.85; m.curva = CURVA.linear;
  [m.r, m.g, m.b] = l.cor.map((c) => 0.55 + c * 0.45) as [number, number, number];
  p.materia.emitir(m);
}

/** Cunha estreita; o núcleo fortíssimo é comprimido transversalmente, sem cobrir os dois beys. */
export function contatoMetal(p: Pincel, l: Lance, forte: boolean): void {
  const m = p.base(l), h = Math.hypot(l.nx, l.nz) || 1;
  m.forma = forte ? FORMA.nucleo : FORMA.lasca; m.ex = -l.nz / h; m.ey = 0; m.ez = l.nx / h;
  m.tam0 = forte ? 0.014 : 0.013; m.tam1 = forte ? 0.005 : 0.018;
  m.larg = forte ? 0.006 : 0.002; m.vida = forte ? 0.04 : 0.025;
  m.a = 0.95; m.curva = CURVA.estalo; m.dureza = 0.7;
  [m.r, m.g, m.b] = BRANCO; p.luz.emitir(m);
}

export function rupturaMetal(p: Pincel, l: Lance, maximo: boolean): void {
  crescente(p, l, 1, maximo ? 0.05 : 0.032, maximo ? 0.18 : 0.1);
  crescente(p, { ...l, cor: l.outra }, -1, maximo ? 0.05 : 0.032, maximo ? 0.18 : 0.1);
  // Nuvens junto ao piso, baixa velocidade vertical; fim da poeira até 450 ms.
  p.nuvens({ ...l, y: l.piso + 0.001 }, { ...l, ny: 0 }, maximo ? 14 : 6,
    0.009, 0.045, maximo ? 0.28 : 0.23, PO, 0.3);
  if (maximo) for (const sinal of [-1, 1]) p.leque(l, { nx: l.nx * sinal, ny: 0, nz: l.nz * sinal }, 4,
    { vel: 0.5, vida: 0.12, comp: 0.023, larg: 0.0008, abertura: 0.45, subida: 0,
      cor: sinal > 0 ? l.cor : l.outra, a: 0.6, variacao: 0, forma: FORMA.lasca }, p.materia);
}

// Porte da receita ORIGINAL 0580144: poeira, grãos cinza e clarão na borda, sem anéis ou faíscas coloridas.
export function saidaMetal(p: Pincel, l: Lance): void {
  p.nuvens(l, l, 24, 0.009, 0.15, 0.42, PO, 0.45);
  p.leque(l, l, 8, { vel: 0.6, vida: 0.35, comp: 0.003, larg: 0.0015, abertura: 0.5, subida: 0.3,
    cor: [0.3, 0.3, 0.3], a: 0.8, grav: 9.8, quica: 0.3, forma: FORMA.lasca, variacao: 0.3 }, p.materia);
  p.estrela(l, 0.009, 0.022, 0.04, BRANCO, 0.8, 0, 0, FORMA.disco);
}

export const METAL: Direcao = {
  sigla: 'M', nome: 'Metal sob pressão',
  titulo: 'Metal sob pressão', // claude---(ux-efeitos)
  descricao: 'Estalo branco curto no choque forte, riscos de faísca no lançamento e poeira cinza no pouso e na saída; nada fica aceso.',
  palco: { fundo: 0x11151b, hemi: 1.1, sol: 1.55, bloom: null },
  fita: { aditiva: false, largura: 0.008, cauda: 0.001, vida: 0.12, vCheia: 0.5,
    alfa: 0.45, queda: 1.5, sobe: 0.001, cor: null, brilho: 1 }, fitaNoPiso: false,
  choque(p, l, n) { if (n >= 2) contatoMetal(p, l, n === 4); return 0; },
  atrito() {}, parede() { return 0; }, poeira() {},
  // Porte de 2685ca8: riscos contra a velocidade, decaimento quadrático no primeiro meio segundo.
  voo(p, l, forca, dt) {
    if (l.vel < 0.2) return;
    p.leque(l, { nx: -l.vx, ny: 0, nz: -l.vz }, Math.min(8, 1200 * forca * forca * dt),
      { vel: l.vel * 0.8, vida: 0.25, comp: 0.018, larg: 0.0007, abertura: 0.1, subida: 0,
        cor: l.cor, a: 0.45, variacao: 0.3, forma: FORMA.lasca }, p.materia);
  },
  pouso(p, l) { p.nuvens(l, { nx: 0, ny: 0, nz: 0 }, 25, 0.007, 0.07, 0.45, PO, 0.32); return 0; },
  ringOut(p, l) { saidaMetal(p, l); return 0; },
  parou(p, l) { p.nuvens({ ...l, y: l.piso + 0.001 }, { nx: 0, ny: 0, nz: 0 }, 4, 0.006, 0.025, 0.3, PO, 0.25); return 0; },
};
