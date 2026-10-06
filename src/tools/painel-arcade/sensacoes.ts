// claude---(painel-b)
// As sensações prontas: cada uma é um jogo de valores das chaves arcade (SI, dentro das faixas de data/arcade.ts) e as quatro
// mini-barras (duração, batidas, dano, ritmo) saem desses valores, não de número escrito à mão. Puro.
import { duracaoEstimada } from './estimativas.ts';
import type { Valores } from './estimativas.ts';

export interface Sensacao { readonly id: string; readonly nome: string; readonly resumo: string; readonly valores: Readonly<Record<string, number>> }

export const SENSACOES: readonly Sensacao[] = [
  { id: 'duelo', nome: 'Duelo clássico', resumo: 'equilibrado, o jogo de hoje', valores: { // = data/tuning/arcade.ts
    'arcade.choque.forca': 45, 'arcade.giro.ar': 0.6, 'arcade.giro.ponta': 0.6, 'arcade.giro.pancada': 0.6, 'arcade.vida.hp': 1, 'arcade.dano.escalaDano': 500,
    'arcade.dano.tetoDano': 0.2, 'arcade.jogo.velocidade': 1, 'arcade.estabilidade.firmeza': 3, 'arcade.estabilidade.amortecimento': 100,
    'arcade.atracao.forca': 0.02 } },
  { id: 'torneio', nome: 'Torneio longo', resumo: 'o giro dura, ganha a stamina', valores: {
    'arcade.choque.forca': 45, 'arcade.giro.ar': 0.4, 'arcade.giro.ponta': 0.4, 'arcade.giro.pancada': 0.4, 'arcade.vida.hp': 1.5,
    'arcade.dano.escalaDano': 400,
    'arcade.dano.tetoDano': 0.2, 'arcade.jogo.velocidade': 1, 'arcade.estabilidade.firmeza': 3, 'arcade.estabilidade.amortecimento': 100,
    'arcade.atracao.forca': 0.02 } },
  { id: 'porrada', nome: 'Porrada', resumo: 'curto e violento, ring-out cedo', valores: {
    'arcade.choque.forca': 110, 'arcade.giro.ar': 0.6, 'arcade.giro.ponta': 0.6, 'arcade.giro.pancada': 0.8, 'arcade.vida.hp': 1,
    'arcade.dano.escalaDano': 1000,
    'arcade.dano.tetoDano': 0.3, 'arcade.jogo.velocidade': 1, 'arcade.estabilidade.firmeza': 1, 'arcade.estabilidade.amortecimento': 100,
    'arcade.atracao.forca': 0.04 } },
  { id: 'rapido', nome: 'Arcade rápido', resumo: 'tudo veloz, dano forte', valores: {
    'arcade.choque.forca': 45, 'arcade.giro.ar': 0.8, 'arcade.giro.ponta': 0.8, 'arcade.giro.pancada': 0.6, 'arcade.vida.hp': 1, 'arcade.dano.escalaDano': 800,
    'arcade.dano.tetoDano': 0.2, 'arcade.jogo.velocidade': 1.5, 'arcade.estabilidade.firmeza': 3, 'arcade.estabilidade.amortecimento': 100,
    'arcade.atracao.forca': 0.02 } },
  { id: 'calmo', nome: 'Treino calmo', resumo: 'devagar e firme, para ver o bey', valores: {
    'arcade.choque.forca': 40, 'arcade.giro.ar': 0.4, 'arcade.giro.ponta': 0.4, 'arcade.giro.pancada': 0.4, 'arcade.vida.hp': 1.5,
    'arcade.dano.escalaDano': 250,
    'arcade.dano.tetoDano': 0.15, 'arcade.jogo.velocidade': 1, 'arcade.estabilidade.firmeza': 6, 'arcade.estabilidade.amortecimento': 300,
    'arcade.atracao.forca': 0 } },
];

/** O que a sensação aplica no modo: as chaves que o preset não desliga. */
export const aplicaveis = (s: Sensacao, desligados: ReadonlySet<string>): [string, number][] => Object.entries(s.valores).filter(([k]) => !desligados.has(k));

export interface Barras { readonly duracao: number; readonly batidas: number; readonly dano: number; readonly ritmo: number }
const cortar = (x: number): number => Math.min(1, Math.max(0, x));

/** As quatro barras (0 a 1) dos valores que a sensação aplica no modo: duração pela estimativa (60 s = cheia), batidas pela força do choque
 * (40–125 N), dano pelo dano por batida (0–2000; vazio se o modo não tem dano), ritmo pela velocidade e pela firmeza. */
export function barras(s: Sensacao, desligados: ReadonlySet<string> = new Set()): Barras {
  const v: Valores = Object.fromEntries(aplicaveis(s, desligados));
  const g = (k: string, padrao: number): number => v[k] ?? padrao;
  const firmeza = g('arcade.estabilidade.firmeza', 0);
  return {
    duracao: cortar(duracaoEstimada(v, desligados.has('arcade.vida.hp'), desligados.has('arcade.dano.escalaDano')) / 60),
    batidas: cortar((g('arcade.choque.forca', 75) - 40) / 85),
    dano: desligados.has('arcade.dano.escalaDano') ? 0 : cortar(g('arcade.dano.escalaDano', 0) / 2000),
    ritmo: cortar(0.6 * ((g('arcade.jogo.velocidade', 1) - 1) / 0.5) + 0.4 * (1 - firmeza / 6)),
  };
}

const IGUAL = 1e-6;
/** Qual sensação os valores atuais representam: a que bate em todas as chaves que ela aplica no modo (`id`), senão a última escolhida
 * com `ajustes` (mexeram depois), senão nenhuma. */
export function sensacaoAtual(valores: Valores, desligados: ReadonlySet<string>, ultima: string | null): { id: string | null; ajustes: boolean } {
  const bate = (s: Sensacao): boolean => {
    const a = aplicaveis(s, desligados); return a.length > 0 && a.every(([k, x]) => Math.abs((valores[k] ?? Infinity) - x) < IGUAL);
  };
  const u = SENSACOES.find((s) => s.id === ultima);
  const igual = u && bate(u) ? u : SENSACOES.find(bate);
  if (igual) return { id: igual.id, ajustes: false };
  return u && aplicaveis(u, desligados).length > 0 ? { id: u.id, ajustes: true } : { id: null, ajustes: false };
}

/** O texto da sensação ativa: "Duelo clássico", "Duelo clássico + ajustes" ou "Personalizado". */
export function rotuloSensacao(a: { id: string | null; ajustes: boolean }): string {
  const s = SENSACOES.find((x) => x.id === a.id);
  return s ? (a.ajustes ? `${s.nome} + ajustes` : s.nome) : 'Personalizado';
}
