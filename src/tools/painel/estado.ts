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
  /** claude---(ajustes) o perfil ativo (data/tuning/perfis/): uma camada entre o disco e o que o dono mexeu. Não é
   * "alterado": o Salvar do F1 e da J não o leva para data/tuning/ */
  private perfil: Record<string, number> = {};
  private nomePerfil: string | null = null;

  constructor(parametros: readonly Parametro[], tuningDoDisco: Readonly<Record<string, number>>) {
    for (const p of parametros) if (p.calibravel) this.base.set(p.chave, p.valor);
    this.disco = { ...tuningDoDisco };
    this.aplicado = this.assinatura();
  }

  /** Muda um valor (SI). `false` se nada mudou (igual ao atual) ou se a chave não é calibrável. */
  mudar(chave: string, si: number): boolean {
    if (!this.base.has(chave) || !Number.isFinite(si)) return false;
    if (si === this.valorDe(chave)) return false;
    if (si === this.baseDe(chave)) this.alterados.delete(chave); // claude---(ajustes) a base já com o perfil
    else this.alterados.set(chave, si);
    return true;
  }

  valorDe(chave: string): number | undefined {
    return this.alterados.get(chave) ?? this.baseDe(chave);
  }

  // claude---(ajustes) a referência de cada chave: o perfil ativo, senão o disco
  private baseDe(chave: string): number | undefined { return this.perfil[chave] ?? this.base.get(chave); }

  /** claude---(ajustes) Troca o perfil ativo (null = nenhum). Só entram chaves calibráveis com número finito; o que o dono
   * tinha mexido nessas chaves dá lugar ao perfil. Vale na próxima rodada, como um slider (`precisaAplicar`). */
  definirPerfil(nome: string | null, valores: Readonly<Record<string, number>>): void {
    this.nomePerfil = nome;
    this.perfil = {};
    if (nome !== null) for (const [k, v] of Object.entries(valores)) if (this.base.has(k) && Number.isFinite(v)) this.perfil[k] = v;
    for (const k of Object.keys(this.perfil)) this.alterados.delete(k);
    for (const [k, v] of [...this.alterados]) if (v === this.baseDe(k)) this.alterados.delete(k);
  }
  perfilAtivo(): { nome: string | null; valores: Readonly<Record<string, number>> } { return { nome: this.nomePerfil, valores: this.perfil }; }

  /** Alterados e não salvos. */
  pendentes(): ReadonlyMap<string, number> { return this.alterados; }
  alterada(chave: string): boolean { return this.alterados.has(chave); }

  /** claude---(configs-livres) Descarta só estas chaves (o perfil que saiu do preset ativo, o Padrão); devolve as que voltaram. */
  descartarChaves(chaves: readonly string[]): string[] {
    return chaves.filter((k) => this.alterados.delete(k));
  }

  /** O tuning para compilar: o de disco mais só o que o dono mexeu. */
  tuning(): Record<string, number> {
    return { ...this.disco, ...this.perfil, ...Object.fromEntries(this.alterados) }; // claude---(ajustes) disco ⊕ perfil ⊕ mexido
  }
  /** `Dados` novo com o tuning em memória; o original não é tocado. */
  dados(original: Dados): Dados { return { ...original, tuning: this.tuning() }; }

  /** Salvou a chave: o valor vira o do disco (e a referência de "original"). */
  marcarSalvo(chave: string): void {
    const v = this.alterados.get(chave);
    if (v === undefined) return;
    this.disco[chave] = v;
    this.base.set(chave, v);
    delete this.perfil[chave]; // claude---(ajustes) agora mora no disco: o valor em uso não muda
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
