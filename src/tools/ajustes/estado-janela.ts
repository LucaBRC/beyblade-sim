// claude---(ajustes)
// O estado da janela de ajustes (sem DOM): os itens, o que a batalha diz que está em uso, a aba, a busca, os filtros e
// os perfis. Os desenhos (conteudo.ts, inspetor.ts, perfis-vista.ts, topo.ts, rodape.ts) só leem daqui e chamam `Acoes`.
import type { IdAba } from './abas.ts';
import { SEM_FILTRO } from './busca.ts';
import type { Filtros } from './busca.ts';
import { alterado } from './itens.ts';
import type { Etiqueta, Item } from './itens.ts';
import type { Mensagem } from './protocolo.ts';
import type { Sentido } from './restaurar.ts';

export interface Acoes {
  irAba(id: IdAba): void;
  selecionar(chave: string): void;
  /** manda à batalha (SI); vale na próxima rodada */
  mudar(valores: Record<string, number>): void;
  restaurar(itens: readonly Item[], sentido: Sentido): void;
  tecla(code: string): void;
  relancar(repetir: boolean): void;
  par(vermelho: string, azul: string): void;
  fisicaPura(): void;
  salvarDisco(): void;
  descartar(): void;
  buscar(texto: string): void;
  filtro(nome: Etiqueta | 'alterados' | 'salvaveis'): void;
  verPerfil(nome: string | null): void;
  carregarPerfil(nome: string | null): void;
  salvarPerfil(nome: string): void;
  exportarPerfil(): void;
  importarPerfil(): void;
}

export class EstadoJanela {
  readonly itens: readonly Item[];
  readonly porChave: ReadonlyMap<string, Item>;
  /** o valor em uso na batalha (SI); sem batalha, o salvo */
  readonly valores = new Map<string, number>();
  /** as chaves mexidas e não salvas na batalha (o "alterado" do F1) */
  pendentes = new Set<string>();
  perfilBatalha: string | null = null;
  readonly perfis: Map<string, Record<string, number>>;
  /** o perfil que a lista compara com o salvo (clicar não carrega) */
  perfilVisto: string | null;
  aba: IdAba = 'partida';
  selecionado: string | null = null;
  consulta = '';
  filtros: Filtros = SEM_FILTRO;
  conectada = false;
  replay = false;
  semente: number | null = null;
  par: [string, string];
  fisicaPura = false;
  fisicaPuraNaRodada = false;
  mensagem = 'os valores valem na próxima rodada (R, ou Relançar aqui embaixo)';

  constructor(itens: readonly Item[], perfis: ReadonlyMap<string, Record<string, number>>, perfilAtivo: string | null, par: [string, string]) {
    this.itens = itens;
    this.porChave = new Map(itens.map((i) => [i.chave, i]));
    this.perfis = new Map(perfis);
    this.perfilBatalha = perfilAtivo;
    this.perfilVisto = perfilAtivo;
    this.par = par;
    // antes da batalha responder: o salvo com o perfil ativo por cima (o que ela vai usar)
    const p = perfilAtivo ? perfis.get(perfilAtivo) ?? {} : {};
    for (const i of itens) this.valores.set(i.chave, p[i.chave] ?? i.salvoSi);
  }

  atual(chave: string): number | undefined { return this.valores.get(chave); }
  alterado(chave: string): boolean { const i = this.porChave.get(chave); return i ? alterado(i, this.atual(chave)) : false; }
  alterados(): Item[] { return this.itens.filter((i) => this.alterado(i.chave)); }
  /** o que o Salvar no disco grava: alterado, com linha em data/tuning/ e mexido na batalha (o perfil não vai ao disco) */
  salvaveisPendentes(): string[] { return this.alterados().filter((i) => i.selo === 'salva' && this.pendentes.has(i.chave)).map((i) => i.chave); }
  /** a base de uma chave na batalha: o perfil dela, senão o salvo */
  base(chave: string): number | undefined {
    const p = this.perfilBatalha ? this.perfis.get(this.perfilBatalha) : undefined;
    return p?.[chave] ?? this.porChave.get(chave)?.salvoSi;
  }

  /** Aplica o estado que a batalha mandou pelo canal de ajustes. */
  receber(m: Extract<Mensagem, { tipo: 'estado' }>): void {
    this.conectada = true;
    for (const [k, v] of Object.entries(m.valores)) this.valores.set(k, v);
    this.pendentes = new Set(m.pendentes);
    this.perfilBatalha = m.perfil;
    this.replay = m.replay;
  }
}
