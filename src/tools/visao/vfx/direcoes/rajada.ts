// claude---(vfx-opus)
// Funde a rajada de um choque. Na batalha com arcade, o contato bey × bey abre e fecha várias vezes na mesma batida
// (medido: 1 em 4 choques chega menos de 19 ms depois do anterior do mesmo par). Sem fundir, uma batida vira 3 a 5
// efeitos empilhados. Regra: dentro da janela, só passa um choque de nível MAIOR que o último que passou. Puro.

/** janela da rajada, s de sim */
export const JANELA_RAJADA = 0.03;

export class Rajada {
  private readonly t = new Map<number, number>();
  private readonly nivel = new Map<number, number>();

  limpar(): void { this.t.clear(); this.nivel.clear(); }

  /** true = este choque vira efeito. `chave` identifica o par; `t` em s de sim. */
  deixa(chave: number, t: number, nivel: number): boolean {
    const t0 = this.t.get(chave);
    if (t0 !== undefined && t - t0 < JANELA_RAJADA && nivel <= (this.nivel.get(chave) ?? 0)) return false;
    // dentro da janela, o maior estende a rajada; fora dela, começa outra
    this.t.set(chave, t);
    this.nivel.set(chave, nivel);
    return true;
  }
}

/** Chave do par de corpos, sem ordem. */
export const chavePar = (a: number, b: number): number => Math.min(a, b) * 64 + Math.max(a, b);
