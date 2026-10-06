// claude---(leva-efeitos-sons)
// O pool dos efeitos do 3DS: vagas fixas por efeito (`vagas` do catálogo), sem alocar por quadro. Puro (sem three): a direção
// 3DS põe os pedidos (`criar`), a camada lê o estado e desenha. O relógio é o do render (`atualizar(dt)`; pausado, dt = 0).

import type { Cor3 } from '../receitas.ts';
import { EFEITOS, NOMES_EFEITO } from './catalogo.ts';
import type { NomeEfeito } from './catalogo.ts';

export interface PedidoEfeito {
  readonly x: number; readonly y: number; readonly z: number;
  /** giro em torno de Y, rad (orientação 'atras': +Z aponta para (sen yaw, cos yaw)) */
  readonly yaw?: number;
  /** multiplicador de tamanho (o nível do choque) */
  readonly mult?: number;
  /** a cor do bey (a tinta do catálogo mistura com ela) */
  readonly cor?: Cor3;
  /** o efeito acompanha a pose desse bey (aura) */
  readonly segue?: number;
}

const BRANCO: Cor3 = [1, 1, 1];

export class PoolDs3 {
  readonly nome: NomeEfeito[] = [];
  readonly n: number;
  readonly idade: Float32Array; readonly x: Float32Array; readonly y: Float32Array; readonly z: Float32Array;
  readonly yaw: Float32Array; readonly mult: Float32Array; readonly cor: Float32Array;
  readonly vivo: Uint8Array; readonly segue: Int8Array;
  /** s do render desde a rodada */
  relogio = 0;
  private readonly primeira = new Map<NomeEfeito, number>();
  private readonly proximo = new Float64Array(NOMES_EFEITO.length * 4);

  constructor() {
    for (const nome of NOMES_EFEITO) {
      this.primeira.set(nome, this.nome.length);
      for (let k = 0; k < EFEITOS[nome].vagas; k++) this.nome.push(nome);
    }
    const n = this.n = this.nome.length;
    this.idade = new Float32Array(n); this.x = new Float32Array(n); this.y = new Float32Array(n); this.z = new Float32Array(n);
    this.yaw = new Float32Array(n); this.mult = new Float32Array(n); this.cor = new Float32Array(n * 3);
    this.vivo = new Uint8Array(n); this.segue = new Int8Array(n).fill(-1);
  }

  /** Põe um efeito numa vaga livre do tipo; sem vaga livre, toma a do mais velho. Devolve a vaga. */
  criar(nome: NomeEfeito, p: PedidoEfeito): number {
    const ini = this.primeira.get(nome) ?? 0, vagas = EFEITOS[nome].vagas;
    let alvo = ini;
    for (let k = 0; k < vagas; k++) {
      const i = ini + k;
      if (!this.vivo[i]) { alvo = i; break; }
      if ((this.idade[i] as number) > (this.idade[alvo] as number)) alvo = i;
    }
    const c = p.cor ?? BRANCO;
    this.vivo[alvo] = 1; this.idade[alvo] = 0;
    this.x[alvo] = p.x; this.y[alvo] = p.y; this.z[alvo] = p.z;
    this.yaw[alvo] = p.yaw ?? 0; this.mult[alvo] = p.mult ?? 1; this.segue[alvo] = p.segue ?? -1;
    this.cor[alvo * 3] = c[0]; this.cor[alvo * 3 + 1] = c[1]; this.cor[alvo * 3 + 2] = c[2];
    return alvo;
  }

  /** Limite de frequência por efeito e bey: true se já passou `intervalo` s do último que liberou (e marca este). */
  liberar(nome: NomeEfeito, lado: number, intervalo: number): boolean {
    const k = NOMES_EFEITO.indexOf(nome) * 4 + (lado & 3);
    if (this.relogio < (this.proximo[k] as number)) return false;
    this.proximo[k] = this.relogio + intervalo;
    return true;
  }

  atualizar(dt: number): void {
    if (dt <= 0) return;
    this.relogio += dt;
    for (let i = 0; i < this.n; i++) {
      if (!this.vivo[i]) continue;
      this.idade[i] = (this.idade[i] as number) + dt;
      if ((this.idade[i] as number) >= EFEITOS[this.nome[i] as NomeEfeito].vida) this.vivo[i] = 0;
    }
  }

  vivos(): number { let q = 0; for (let i = 0; i < this.n; i++) q += this.vivo[i] as number; return q; }

  limpar(): void { this.vivo.fill(0); this.proximo.fill(0); this.relogio = 0; }
}

export const poolDs3 = new PoolDs3();
