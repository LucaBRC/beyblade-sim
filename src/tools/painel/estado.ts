// claude---(painel)
// O que o dono mexeu no painel e ainda não salvou. Puro.
// Regra: o tuning em memória só ganha a chave de quem o dono mexeu de fato. Nunca se preenche com o valor de todos os
// sliders (a ida e volta rpm/mm/g/° ↔ SI pode errar 1 ulp, e isso mudaria a física sem ninguém tocar em nada).
import type { Dados } from '../../content/carregar.ts';
import type { Parametro } from '../../content/parametros.ts';

export class EstadoPainel {
  /** valor de referência (SI) de cada chave: o efetivo no disco, o que "voltar ao original" restaura */
  private readonly base = new Map<string, number>();
  /** tuning de disco (já salvo) */
  private readonly disco: Record<string, number>;
  /** chave → valor SI alterado e não salvo */
  private readonly alterados = new Map<string, number>();
  private aplicado = '';

  constructor(parametros: readonly Parametro[], tuningDoDisco: Readonly<Record<string, number>>) {
    for (const p of parametros) if (p.calibravel) this.base.set(p.chave, p.valor);
    this.disco = { ...tuningDoDisco };
    this.aplicado = this.assinatura();
  }

  /** Muda um valor (SI). `false` se nada mudou (igual ao atual) ou se a chave não é calibrável. */
  mudar(chave: string, si: number): boolean {
    if (!this.base.has(chave) || !Number.isFinite(si)) return false;
    if (si === this.valorDe(chave)) return false;
    if (si === this.base.get(chave)) this.alterados.delete(chave);
    else this.alterados.set(chave, si);
    return true;
  }

  valorDe(chave: string): number | undefined {
    return this.alterados.get(chave) ?? this.base.get(chave);
  }

  /** Alterados e não salvos. */
  pendentes(): ReadonlyMap<string, number> { return this.alterados; }
  alterada(chave: string): boolean { return this.alterados.has(chave); }

  /** O tuning para compilar: o de disco mais só o que o dono mexeu. */
  tuning(): Record<string, number> {
    return { ...this.disco, ...Object.fromEntries(this.alterados) };
  }
  /** `Dados` novo com o tuning em memória; o original não é tocado. */
  dados(original: Dados): Dados { return { ...original, tuning: this.tuning() }; }

  /** Salvou a chave: o valor vira o do disco (e a referência de "original"). */
  marcarSalvo(chave: string): void {
    const v = this.alterados.get(chave);
    if (v === undefined) return;
    this.disco[chave] = v;
    this.base.set(chave, v);
    this.alterados.delete(chave); // o tuning em uso não muda (só passa a estar no disco): `precisaAplicar` fica como está
  }

  /** Descarta o que não foi salvo; devolve as chaves que voltaram. */
  descartar(): string[] {
    const chaves = [...this.alterados.keys()];
    this.alterados.clear();
    return chaves;
  }

  /** O tuning mudou desde a última compilação (precisa de R)? */
  precisaAplicar(): boolean { return this.assinatura() !== this.aplicado; }
  marcarAplicado(): void { this.aplicado = this.assinatura(); }

  private assinatura(): string {
    return JSON.stringify(Object.entries(this.tuning()).sort(([a], [b]) => (a < b ? -1 : 1)));
  }
}
