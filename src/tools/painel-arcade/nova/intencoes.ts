// claude---(janela-j)
// As INTENÇÕES do mockup B ("Mais ring-out", "Lutas mais longas"...): cada cartão mexe em várias chaves reais do arcade de uma vez,
// com Menos / Hoje / Mais. "Hoje" = o padrão do preset ativo (`e.padroes`); "Menos" e "Mais" são os valores escritos aqui (SI, dentro da
// faixa de data/arcade.ts: o teste confere). O de→para e o efeito saem das mesmas estimativas marcadas do Ajuste fino. Puro.
import { duracaoEstimada, num, tabela, RINGOUT_POR_FORCA, CAMBALEIO_POR_AMORTECIMENTO } from '../estimativas.ts';
import type { Valores } from '../estimativas.ts';

export type Passo = 'menos' | 'hoje' | 'mais';
export type EstadoIntencao = Passo | 'parcial' | 'travado';

export interface Intencao {
  readonly id: string;
  readonly nome: string;
  readonly frase: string;
  /** uma palavra a mais para a busca (sinônimos) */
  readonly tags?: string;
  /** mexe em itens da seção Em teste (o cartão avisa) */
  readonly teste?: true;
  readonly menos: Readonly<Record<string, number>>;
  readonly mais: Readonly<Record<string, number>>;
  /** o efeito em palavras; `estimativa` = a conta é estimativa, não medida */
  readonly efeito: (v: Valores) => string;
  readonly estimativa?: true;
}

const k = (v: Valores, chave: string): number => v[chave] ?? 0;

export const INTENCOES: readonly Intencao[] = [
  // claude---(opcoes-j) sem a firmeza: ela só tem a linha própria no Em teste (o dono, 58a1e18)
  { id: 'ringout', nome: 'Mais ring-out', frase: 'Os beys saem mais da arena: batida forte, coice no choque, mais atração.', tags: 'sair borda arena coice',
    menos: { 'arcade.atracao.forca': 0, 'arcade.choque.forca': 40, 'arcade.atributos.coiceBase': 1 },
    mais: { 'arcade.atracao.forca': 0.03, 'arcade.choque.forca': 100, 'arcade.atributos.coiceBase': 3 },
    efeito: (v) => `~${num(tabela(RINGOUT_POR_FORCA, k(v, 'arcade.choque.forca')), 0)}% de ring-out no 1º choque`, estimativa: true },
  { id: 'longas', nome: 'Lutas mais longas', frase: 'O giro dura mais: o ar freia menos e o HP rende mais.', tags: 'duracao tempo stamina',
    menos: { 'arcade.giro.ar': 1, 'arcade.vida.hp': 1 }, mais: { 'arcade.giro.ar': 0.4, 'arcade.vida.hp': 1.5 },
    efeito: (v) => `batalha ~${num(duracaoEstimada(v), 0)} s na tela`, estimativa: true },
  { id: 'ataque', nome: 'Ataque mais forte', frase: 'A batida tira mais giro de quem apanha.', tags: 'dano batida',
    menos: { 'arcade.dano.escalaDano': 250, 'arcade.dano.tetoDano': 0.15 }, mais: { 'arcade.dano.escalaDano': 1000, 'arcade.dano.tetoDano': 0.25 },
    efeito: (v) => `dano ×${num(k(v, 'arcade.dano.escalaDano') / 500, 1)} · teto ${num(k(v, 'arcade.dano.tetoDano'), 2)}` },
  { id: 'parelho', nome: 'Mais parelho', frase: 'O leve sofre menos, o pesado mais; quem lidera perde giro.', tags: 'massa equilibrio', teste: true,
    // claude---(opcoes-j) sem o handicap de massa (saiu); o Mais é o conjunto medido da linha Equilíbrio entre beys
    menos: { 'arcade.equilibrio.recuo': 0, 'arcade.equilibrio.inclinacao': 0, 'arcade.equilibrio.elastico': 0 },
    mais: { 'arcade.equilibrio.recuo': 2, 'arcade.equilibrio.inclinacao': 2, 'arcade.equilibrio.elastico': 20 },
    efeito: (v) => `recuo ${num(k(v, 'arcade.equilibrio.recuo'), 1)} · elástico ${num(k(v, 'arcade.equilibrio.elastico'), 0)}/s` },
  { id: 'firme', nome: 'Menos cambaleio', frase: 'O eixo acompanha o giro: o tremor da ponta plana some.', tags: 'tremor eixo estabilidade',
    menos: { 'arcade.estabilidade.amortecimento': 0 }, mais: { 'arcade.estabilidade.amortecimento': 300 },
    efeito: (v) => `cambaleio ~${num(tabela(CAMBALEIO_POR_AMORTECIMENTO, k(v, 'arcade.estabilidade.amortecimento')), 2)}°`, estimativa: true },
  { id: 'rapido', nome: 'Jogo mais rápido', frase: 'Tudo mais veloz na tela, por igual. Não muda a física.', tags: 'velocidade ritmo',
    menos: { 'arcade.jogo.velocidade': 1 }, mais: { 'arcade.jogo.velocidade': 1.5 },
    efeito: (v) => (k(v, 'arcade.jogo.velocidade') <= 1.0001 ? 'tempo real' : `${num(k(v, 'arcade.jogo.velocidade'), 2)}× mais rápido`) },
  { id: 'notas', nome: 'Notas pesam mais', frase: 'Com o Atributos v3, cada ponto de nota pesa mais.', tags: 'atributos nota',
    menos: { 'arcade.atributos.notaK': 0.05 }, mais: { 'arcade.atributos.notaK': 0.15 },
    efeito: (v) => `nota 10 vale ${num(1 + 5 * k(v, 'arcade.atributos.notaK'), 2)}` },
  { id: 'ima', nome: 'Segurar na borda', frase: 'Um ímã puxa para o centro quem corre na parede.', tags: 'ring-out borda parede centro', teste: true,
    menos: { 'arcade.imaCentro.ligado': 0 }, mais: { 'arcade.imaCentro.ligado': 1, 'arcade.imaCentro.aceleracao': 6 },
    efeito: (v) => (k(v, 'arcade.imaCentro.ligado') >= 0.5 ? `ímã ligado · ${num(k(v, 'arcade.imaCentro.aceleracao'), 1)} m/s²` : 'ímã desligado') },
];

/** Todas as chaves que a intenção mexe (Menos e Mais). */
export const chavesDe = (i: Intencao): string[] => [...new Set([...Object.keys(i.menos), ...Object.keys(i.mais)])];

const igual = (a: number | undefined, b: number | undefined): boolean => (
  a !== undefined && b !== undefined && Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b))
);

/** Os valores que o passo põe: Hoje = o padrão do preset (`padroes`); Menos e Mais, os da intenção. */
export function valoresDoPasso(i: Intencao, passo: Passo, padroes: Valores): Record<string, number> {
  if (passo !== 'hoje') return { ...(passo === 'menos' ? i.menos : i.mais) };
  return Object.fromEntries(chavesDe(i).flatMap((c) => (padroes[c] === undefined ? [] : [[c, padroes[c]!] as const])));
}

/** "Menos" já é o padrão do preset (cartão só de itens em teste: Menos = tudo desligado = Hoje): o cartão mostra só Hoje e Mais. */
export const menosIgualHoje = (i: Intencao, padroes: Valores): boolean => (
  chavesDe(i).every((c) => padroes[c] === undefined || igual(i.menos[c] ?? padroes[c], padroes[c]))
);

/** Os passos que o cartão mostra, na ordem da tela. */
export const passosDe = (i: Intencao, padroes: Valores): readonly Passo[] => (menosIgualHoje(i, padroes) ? ['hoje', 'mais'] : ['menos', 'hoje', 'mais']);

/** Onde o cartão está: só as chaves que o preset tem contam (`desligados` fica de fora); todas desligadas = travado. */
export function estadoDaIntencao(i: Intencao, valores: Valores, padroes: Valores, desligados: ReadonlySet<string>): EstadoIntencao {
  const vivas = chavesDe(i).filter((c) => !desligados.has(c));
  if (vivas.length === 0) return 'travado';
  const bate = (alvo: Readonly<Record<string, number>>): boolean => vivas.every((c) => igual(valores[c], alvo[c] ?? padroes[c]));
  return bate(valoresDoPasso(i, 'hoje', padroes)) ? 'hoje' : bate(i.menos) ? 'menos' : bate(i.mais) ? 'mais' : 'parcial';
}
