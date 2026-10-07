// claude---(vfx-epico)
// Direção "épico" (opção ?epico=1, desligada): a direção padrão "impacto" (D) não desenha partícula nenhuma, então o choque só se
// sente na câmera e no piso (impacto.ts, ondas e luzes). Esta direção tem a MESMA sigla D: com ela, o look de impacto continua
// inteiro (câmera viva, soco, ondas, poça, luzes, fim de rodada e o fim épico) e ganha matéria por cima:
//   - choque: estrela dourada de borda dura e o flash nas DUAS cores dos beys, faíscas balísticas laranja que caem e quicam
//     (opacas: aditivo claro some no estádio branco, medido no Chromium), e, do forte para cima, onda de choque no piso nas
//     cores dos dois com linhas de impacto em tinta; no fortíssimo, estrela grande, anel dourado, detritos e riscos de separação;
//   - borracha: nuvem nas duas cores e farelo, sem faísca;
//   - atrito metal × metal: jorro de faíscas; parede: faíscas pela tangente e pó; ponta deslizando rápido: riscos de
//     velocidade na cor do bey;
//   - rastro de giro (fita) opaco na cor do bey;
//   - lançamento: rastro colorido e anel no pouso; ring out: estrela, explosão de faíscas e detritos, anel duplo na cor de
//     quem saiu; sleep out: o anel na cor do bey se fecha sobre ele.
// Puro (sem three). Teto de quantidade: o pincel já aplica o preset de qualidade (Q).

import type { Nivel } from '../niveis.ts';
import type { Cor3 } from '../receitas.ts';
import { mistura } from './cores.ts';
import type { Direcao, Lance } from './direcao.ts';
import { CURVA, FORMA } from './particulas.ts';
import type { Pincel, Ponto } from './pincel.ts';

const CIMA = { nx: 0, ny: 1, nz: 0 };
const QUENTE: Cor3 = [1, 0.52, 0.06];
const OURO: Cor3 = [1, 0.78, 0.18];
const BRANCO: Cor3 = [1, 1, 0.96];
const TINTA: Cor3 = [0.07, 0.08, 0.16];
const PO: Cor3 = [0.8, 0.82, 0.88];
const DETRITO: Cor3 = [0.34, 0.34, 0.38];
/** por nível (toque, leve, médio, forte, fortíssimo) */
const FAISCAS = [4, 12, 22, 40, 72];
const ESTRELA = [0.008, 0.017, 0.024, 0.034, 0.048];
const FLASH = [0.005, 0.011, 0.016, 0.024, 0.036];
const TREMOR = [0, 0, 0.0004, 0.0012, 0.0026];
const viva = (c: Cor3): Cor3 => mistura(c, BRANCO, 0.12);
const piso = (l: Lance): Ponto => ({ x: l.x, y: l.piso + 0.0015, z: l.z });

function faiscas(p: Pincel, l: Lance, n: number, vel: number, vida = 0.32, cor: Cor3 = QUENTE): void {
  if (n <= 0) return;
  p.leque(l, l, n, {
    vel, vida, comp: 0.012, larg: 0.0017, abertura: 1.2, subida: 0.3, cor, a: 1, dureza: 1, nucleo: 1,
    grav: 9.8, arrasto: 1.8, quica: 0.38, curva: CURVA.cel, variacao: 0.8,
  }, p.materia);
}

/** O flash nas cores dos dois beys e a estrela dourada por cima (borda dura: aparece no estádio branco). */
function clarao(p: Pincel, l: Lance, n: number, escala = 1): void {
  const f = FLASH[n]! * escala, e = ESTRELA[n]! * escala;
  p.estrela(l, f * 0.4, f * 1.3, 0.07 + 0.02 * n, viva(l.cor), 1, 1, 0.6, FORMA.disco, CURVA.cel, p.frente);
  p.estrela(l, f * 0.3, f, 0.06 + 0.02 * n, viva(l.outra), 1, 1, 0.6, FORMA.disco, CURVA.cel, p.frente);
  p.estrela(l, e * 0.35, e, 0.07 + 0.025 * n, OURO, 1, 1, 1, FORMA.estrela, CURVA.cel, p.frente);
}

/** Onda de choque no piso nas cores dos dois (e linhas de impacto deitadas). */
function ondaNoPiso(p: Pincel, l: Lance, n: number): void {
  const o = piso(l), r = 0.025 + 0.02 * (n - 2);
  p.anel(o, CIMA, 0.004, r, 0.0035, 0.26, viva(l.cor), 1, 1, CURVA.cel, p.materia);
  p.anel(o, CIMA, 0.002, r * 0.7, 0.0028, 0.22, viva(l.outra), 1, 1, CURVA.cel, p.materia);
  p.lascas(o, 10 + 6 * (n - 3), 0.02, r * 1.5, 0.026, 0.0015, 0.14, TINTA, 0.9, 1, p.materia);
}

export const EPICO: Direcao = {
  sigla: 'D',
  nome: 'impacto épico',
  titulo: 'Impacto épico', // claude---(ux-efeitos)
  descricao: 'O impacto da arena com matéria por cima: estrela dourada, faíscas que quicam, onda no piso e detritos nos choques fortes.',
  palco: { fundo: 0x15171c, hemi: 1.2, sol: 1.5, bloom: null }, // o do impacto (D): só as partículas mudam
  fita: { aditiva: false, largura: 0.012, cauda: 0.0008, vida: 0.35, vCheia: 0.45, alfa: 0.8, queda: 1.3, sobe: 0.001, cor: null, brilho: 1 },
  fitaNoPiso: false,

  choque(p, l, n: Nivel) {
    if (n === 0) { // o toque: só metal, um estalo pequeno (a maioria dos choques da tela é deste nível)
      if (l.classe === 'metal' || l.classe === 'misto') { clarao(p, l, 0, 0.8); faiscas(p, l, FAISCAS[0]!, 0.45, 0.2); }
      return 0;
    }
    if (l.classe === 'borracha') {
      p.nuvens(l, l, 3 + 3 * n, 0.006 + 0.002 * n, 0.08 + 0.04 * n, 0.45, viva(l.cor), 0.45);
      p.nuvens(l, l, 2 + 2 * n, 0.005 + 0.002 * n, 0.07 + 0.04 * n, 0.4, viva(l.outra), 0.4);
      p.leque(
        l, l, 2 * n,
        {
          vel: 0.8, vida: 0.4, comp: 0.0018, larg: 0.0014, abertura: 1.1, subida: 0.35, cor: DETRITO, a: 1, forma: FORMA.disco, grav: 9.8, quica: 0.25,
          dureza: 1
        },
        p.materia
      );
      if (n >= 3) ondaNoPiso(p, l, n);
      return TREMOR[n]! * 0.7;
    }
    const metal = l.classe === 'metal' ? 1 : 0.6;
    clarao(p, l, n, metal === 1 ? 1 : 0.8);
    faiscas(p, l, FAISCAS[n]! * metal, 0.5 + 0.25 * n, 0.24 + 0.04 * n);
    faiscas(p, l, FAISCAS[n]! * 0.25, 0.4 + 0.2 * n, 0.2, viva(l.cor)); // umas na cor de quem bateu
    if (n >= 2) p.nuvens(l, l, n, 0.004, 0.04 + 0.02 * n, 0.3, PO, 1, 1);
    if (n >= 3) ondaNoPiso(p, l, n);
    if (n === 4) {
      p.estrela(l, 0.02, 0.07, 0.18, viva(l.cor), 1, 1, 1, FORMA.estrela, CURVA.cel, p.frente);
      p.anel(piso(l), CIMA, 0.012, 0.08, 0.004, 0.2, OURO, 1, 1, CURVA.cel, p.materia);
      p.leque(
        l, l, 10,
        {
          vel: 1.2, vida: 0.5, comp: 0.0022, larg: 0.0016, abertura: 1.2, subida: 0.45, cor: DETRITO, a: 1, forma: FORMA.disco, grav: 9.8, quica: 0.3, dureza: 1
        },
        p.materia
      );
      p.leque(
        l, l, 8, { vel: 2, vida: 0.12, comp: 0.024, larg: 0.0014, abertura: 0.45, subida: 0.1, cor: TINTA, a: 0.9, dureza: 1, grav: 0, curva: CURVA.cel },
        p.materia
      );
    }
    return TREMOR[n]!;
  },

  atrito(p, l, dt) {
    faiscas(p, l, 40 * dt, 0.75, 0.24);
    if (p.alea() < 20 * dt) p.estrela(l, 0.003, 0.008, 0.06, OURO, 1, 1, 1, FORMA.estrela, CURVA.cel, p.frente);
  },

  parede(p, l, n, dt) {
    const metal = l.classe === 'metal' || l.classe === 'misto';
    const tangente = { ...l, nx: l.nx * 0.4 + l.vx, ny: l.ny * 0.4 + 0.2, nz: l.nz * 0.4 + l.vz };
    if (dt > 0) {
      if (metal) faiscas(p, tangente, 80 * dt, 0.75, 0.22);
      else p.nuvens(l, l, 14 * dt, 0.003, 0.03, 0.45, PO, 0.2);
      return 0;
    }
    if (metal) { clarao(p, l, n, 0.7); faiscas(p, tangente, FAISCAS[n]! * 0.6, 0.8 + 0.25 * n); }
    p.nuvens(l, l, 3 + 2 * n, 0.005, 0.06, 0.4, PO, 0.24);
    return n >= 3 ? 0.0007 : 0;
  },

  poeira(p, l, dt) {
    p.nuvens(l, CIMA, Math.min(1.5, l.vel) * 8 * dt, 0.0035, 0.024, 0.45, PO, 0.14);
    if (l.vel < 0.8) return; // correndo: riscos de velocidade na cor do bey, para trás
    const q = p.contar(30 * Math.min(2, l.vel - 0.6) * dt);
    if (q > 0) p.leque(
      { x: l.x, y: l.y + 0.004, z: l.z }, { nx: -l.vx, ny: 0.05, nz: -l.vz }, q,
      {
        vel: l.vel * 0.5, vida: 0.14, comp: 0.022, larg: 0.0014, abertura: 0.3, subida: 0.02, cor: viva(l.cor), a: 0.9, dureza: 1, grav: 0, arrasto: 2,
        curva: CURVA.cel
      },
      p.materia
    );
  },

  voo(p, l, forca, dt) {
    if (forca < 0.03 || l.vel < 0.15) return;
    const k = forca * forca, q = p.contar(26 * k * dt * 60);
    if (q > 0) p.leque(
      l, { nx: -l.vx, ny: 0.15, nz: -l.vz }, q,
      {
        vel: l.vel * 0.7, vida: 0.2 + 0.1 * forca, comp: 0.02 + 0.01 * forca, larg: 0.0015, abertura: 0.35, subida: 0.05, cor: viva(l.cor), a: 0.95 * k,
        dureza: 1, grav: 0, arrasto: 1.5, curva: CURVA.cel
      },
      p.materia
    );
  },

  pouso(p, l) {
    p.anel(piso(l), CIMA, 0.006, 0.045, 0.0035, 0.3, viva(l.cor), 1, 1, CURVA.cel, p.materia);
    p.nuvens(piso(l), CIMA, 8, 0.006, 0.12, 0.35, PO, 1, 1);
    return 0.0006;
  },

  ringOut(p, l) {
    p.estrela(l, 0.02, 0.08, 0.24, viva(l.cor), 1, 1, 1, FORMA.estrela, CURVA.cel, p.frente);
    p.estrela(l, 0.01, 0.04, 0.16, OURO, 1, 1, 1, FORMA.estrela, CURVA.cel, p.frente);
    p.anel(l, l, 0.01, 0.12, 0.005, 0.3, viva(l.cor), 1, 1, CURVA.cel, p.materia);
    p.anel(l, l, 0.005, 0.08, 0.0035, 0.24, OURO, 1, 1, CURVA.cel, p.materia);
    p.lascas(l, 20, 0.03, 0.11, 0.03, 0.0016, 0.16, TINTA, 0.9, 1, p.materia);
    faiscas(p, l, 50, 1.4, 0.45);
    faiscas(p, l, 24, 1.1, 0.4, viva(l.cor));
    p.nuvens(l, l, 12, 0.009, 0.18, 0.45, PO, 1, 1);
    p.leque(
      l, l, 14,
      {
        vel: 1.2, vida: 0.55, comp: 0.0022, larg: 0.0016, abertura: 0.95, subida: 0.55, cor: DETRITO, a: 1, forma: FORMA.disco, grav: 9.8, arrasto: 0.8,
        quica: 0.32, dureza: 1
      },
      p.materia
    );
    return 0.002;
  },

  parou(p, l) {
    p.anel(piso(l), CIMA, 0.06, 0.024, 0.0035, 0.45, viva(l.cor), 1, 1, CURVA.cel, p.materia);
    p.anel(piso(l), CIMA, 0.04, 0.016, 0.0025, 0.4, OURO, 1, 1, CURVA.cel, p.materia);
    p.nuvens(piso(l), CIMA, 6, 0.006, 0.04, 0.5, PO, 1, 1);
    return 0;
  },
};
