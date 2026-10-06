// claude---(vfx-opus)
// O pincel das direções: primitivas de emissão (leque de riscos, anel, estrela, disco, lascas radiais, nuvens) sobre os
// dois pools (luz = aditivo, matéria = normal). Puro: sem three. As direções (anime.ts, transmissao.ts, grafismo.ts) só
// combinam estas primitivas com números próprios.

import { criarPrng, proximo } from '../../../../core/prng.ts';
import type { Prng } from '../../../../core/prng.ts';
import type { Cor3 } from '../receitas.ts';
import { CURVA, FORMA, moldeVazio } from './particulas.ts';
import type { MoldeP, Particulas } from './particulas.ts';

const VAZIO = moldeVazio();

export interface Ponto { readonly x: number; readonly y: number; readonly z: number }
export interface Normal { readonly nx: number; readonly ny: number; readonly nz: number }

/** Opções de um leque de riscos (faíscas, detritos, linhas de velocidade). */
export interface Leque {
  readonly vel: number; readonly vida: number; readonly comp: number; readonly larg: number;
  /** 0 = todos na direção da normal, 1 = hemisfério inteiro */
  readonly abertura: number;
  /** quanto o leque puxa para cima (0..1), além da normal */
  readonly subida: number;
  readonly cor: Cor3; readonly a: number;
  readonly dureza?: number; readonly nucleo?: number; readonly grav?: number; readonly arrasto?: number;
  readonly quica?: number; readonly curva?: number; readonly forma?: number;
  /** variação de velocidade, vida e comprimento (0 = todos iguais) */
  readonly variacao?: number;
}

export class Pincel {
  readonly luz: Particulas;
  readonly materia: Particulas;
  /** por cima de tudo (sem teste de profundidade): o estalo do choque não some atrás dos beys */
  readonly frente: Particulas;
  readonly m: MoldeP = moldeVazio();
  private readonly prng: Prng;
  /** multiplicador de quantidade do preset de qualidade */
  emissao = 1;

  constructor(luz: Particulas, materia: Particulas, frente: Particulas, semente = 23) {
    this.luz = luz; this.materia = materia; this.frente = frente; this.prng = criarPrng(semente);
  }

  alea(): number { return proximo(this.prng); }
  /** quantidade esperada → inteiro (sorteia o resto), já com a emissão */
  contar(x: number): number { const v = x * this.emissao, f = Math.floor(v); return f + (this.alea() < v - f ? 1 : 0); }

  /** Zera o molde no ponto. */
  base(o: Ponto): MoldeP {
    const m = this.m;
    Object.assign(m, VAZIO);
    m.x = o.x; m.y = o.y; m.z = o.z;
    return m;
  }

  private pintar(c: Cor3, a: number): void { const m = this.m; m.r = c[0]; m.g = c[1]; m.b = c[2]; m.a = a; }

  /** Leque de n riscos saindo de `o` em torno da normal. */
  leque(o: Ponto, n: Normal, q: number, l: Leque, alvo: Particulas = this.luz): void {
    const m = this.base(o), va = l.variacao ?? 0.6;
    for (let i = 0, k = this.contar(q); i < k; i++) {
      // direção: normal + abertura × aleatória + subida
      const z = this.alea() * 2 - 1, f = this.alea() * 2 * Math.PI, r = Math.sqrt(1 - z * z);
      let dx = n.nx + l.abertura * r * Math.cos(f), dy = n.ny + l.abertura * Math.abs(z) * 0.5 + l.subida, dz = n.nz + l.abertura * r * Math.sin(f);
      const s = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
      const v = l.vel * (1 - va * 0.5 + this.alea() * va);
      dx /= s; dy /= s; dz /= s;
      m.vx = dx * v; m.vy = dy * v; m.vz = dz * v;
      m.vida = l.vida * (1 - va * 0.5 + this.alea() * va);
      m.tam0 = m.tam1 = l.comp * (1 - va * 0.5 + this.alea() * va);
      m.larg = l.larg; m.forma = (l.forma ?? FORMA.risco) as MoldeP['forma'];
      m.ex = dx; m.ey = dy; m.ez = dz;
      m.dureza = l.dureza ?? 0; m.nucleo = l.nucleo ?? 0; m.grav = l.grav ?? 0; m.arrasto = l.arrasto ?? 0; m.quica = l.quica ?? 0;
      m.curva = l.curva ?? CURVA.linear;
      this.pintar(l.cor, l.a);
      alvo.emitir(m);
    }
  }

  /** Anel que abre de r0 a r1 no plano da normal; `larg` = espessura da banda, m. */
  anel(
    o: Ponto, n: Normal, r0: number, r1: number, larg: number, vida: number, cor: Cor3, a: number, dureza = 0, curva: number = CURVA.estalo,
    alvo: Particulas = this.luz
  ): void {
    const m = this.base(o);
    m.forma = FORMA.anel; m.ex = n.nx; m.ey = n.ny; m.ez = n.nz; m.tam0 = r0; m.tam1 = r1; m.larg = larg; m.vida = vida;
    m.dureza = dureza; m.curva = curva; m.nucleo = dureza > 0.5 ? 0.5 : 0.3;
    this.pintar(cor, a);
    alvo.emitir(m);
  }

  /** Estrela de 4 pontas (ou disco, `forma` = FORMA.disco) de frente para a câmera, de t0 a t1. */
  estrela(
    o: Ponto, t0: number, t1: number, vida: number, cor: Cor3, a: number, dureza = 0, nucleo = 1, forma: number = FORMA.estrela, curva: number = CURVA.estalo,
    alvo: Particulas = this.luz
  ): void {
    const m = this.base(o);
    m.forma = forma as MoldeP['forma']; m.tam0 = t0; m.tam1 = t1; m.vida = vida; m.dureza = dureza; m.nucleo = nucleo; m.curva = curva;
    this.pintar(cor, a);
    alvo.emitir(m);
  }

  /** Lascas radiais deitadas no piso (linhas de impacto do anime, marcas de grafismo): n linhas de r0 até r1. */
  lascas(
    o: Ponto, q: number, r0: number, r1: number, comp: number, larg: number, vida: number, cor: Cor3, a: number, dureza = 1, alvo: Particulas = this.luz
  ): void {
    const m = this.base(o), k = this.contar(q), fase = this.alea() * 2 * Math.PI;
    for (let i = 0; i < k; i++) {
      const th = fase + (i + this.alea() * 0.5) * (2 * Math.PI / k), c = Math.cos(th), s = Math.sin(th);
      const v = (r1 - r0) / vida;
      m.x = o.x + c * r0; m.y = o.y; m.z = o.z + s * r0;
      m.vx = c * v; m.vy = 0; m.vz = s * v; m.arrasto = 0; m.grav = 0;
      m.ex = c; m.ey = 0; m.ez = s; m.forma = FORMA.lasca;
      m.tam0 = comp * (0.7 + this.alea() * 0.6); m.tam1 = m.tam0 * 0.4; m.larg = larg * (0.7 + this.alea() * 0.6);
      m.vida = vida; m.dureza = dureza; m.nucleo = 0; m.curva = CURVA.cel;
      this.pintar(cor, a);
      alvo.emitir(m);
    }
  }

  /** Nuvens de poeira (matéria): saem devagar em torno da normal e incham. */
  nuvens(o: Ponto, n: Normal, q: number, tam: number, vel: number, vida: number, cor: Cor3, a: number, dureza = 0, alvo: Particulas = this.materia): void {
    const m = this.base(o);
    for (let i = 0, k = this.contar(q); i < k; i++) {
      const z = this.alea() * 2 - 1, f = this.alea() * 2 * Math.PI, r = Math.sqrt(1 - z * z), v = vel * (0.4 + this.alea() * 0.9);
      m.x = o.x; m.y = o.y; m.z = o.z;
      m.vx = (r * Math.cos(f) + n.nx * 0.8) * v; m.vy = (Math.abs(z) * 0.4 + n.ny * 0.5) * v + 0.004; m.vz = (r * Math.sin(f) + n.nz * 0.8) * v;
      m.arrasto = 3; m.grav = 0; m.forma = FORMA.disco;
      m.tam0 = tam * 0.4; m.tam1 = tam * (0.8 + this.alea() * 0.6); m.larg = 0; m.vida = vida * (0.7 + this.alea() * 0.6);
      m.dureza = dureza; m.nucleo = 0; m.curva = dureza > 0.5 ? CURVA.cel : CURVA.fumaca;
      const t = 0.92 + this.alea() * 0.16;
      this.pintar([cor[0] * t, cor[1] * t, cor[2] * t], a);
      alvo.emitir(m);
    }
  }
}
