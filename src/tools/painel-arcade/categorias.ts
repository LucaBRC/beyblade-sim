// claude---(painel-b)
// O Avançado: a lista curada do que a janela J mostra além do Ajuste fino e do Em teste, em grupos com nome em português.
// claude---(painel-j-limpeza) antes o prefixo da chave decidia e toda chave nova caía aqui; agora a lista é escrita: o que não está nela
// (fórmulas cruas dos atributos, faixas do lançador, o resto do catálogo) fica só no F1. Cada chave precisa de texto em textos.ts.
// Também não entram: o que já é interruptor ou número do Em teste, e as chaves de um controle do Ajuste fino que mexe só nelas (choque,
// cambaleio, velocidade, e a atração desde a trilha opcoes-j) ou que já são interruptor do Em teste (firmeza). Puro.
import type { Slider } from './modelo.ts';

export interface GrupoAvancado { readonly titulo: string; readonly chaves: readonly string[] }

export const GRUPOS_AVANCADO: readonly GrupoAvancado[] = [
  { titulo: 'Giro e duração', chaves: ['arcade.giro.ar', 'arcade.giro.ponta', 'arcade.giro.pancada', 'arcade.vida.hp'] },
  { titulo: 'Dano da batida', chaves: ['arcade.dano.escalaDano', 'arcade.dano.tetoDano', 'arcade.dano.rampa'] },
  { titulo: 'Ponta e lançador', chaves: ['arcade.ponta.tracao', 'fisica.lancadorRpm'] }, // claude---(opcoes-j) a atração é a Facilidade de ring-out
  { titulo: 'Atributos (fórmula de hoje)', chaves: ['arcade.atributos.pisoAtributo', 'arcade.atributos.tetoAtributo'] },
];

/** Os sliders da lista, agrupados e na ordem dela; chave da lista que o catálogo não tem some, chave do catálogo fora da lista também. */
export function agruparPorCategoria(sliders: readonly Slider[]): { categoria: string; sliders: Slider[] }[] {
  return GRUPOS_AVANCADO.map(
    (g) => ({ categoria: g.titulo, sliders: g.chaves.flatMap((k) => sliders.filter((s) => s.chave === k)) })
  ).filter((g) => g.sliders.length > 0);
}
