// claude---(painel-b)
// As categorias do Avançado: o prefixo da chave decide (nenhum nome de chave escrito aqui, então o grupo Atributos lista o que o
// catálogo trouxer). Chave de prefixo novo cai em "Outros", e o slider aparece do mesmo jeito. Puro.
import type { Slider } from './modelo.ts';

export const CATEGORIAS = ['Choque', 'Giro', 'Vida e dano', 'Atração', 'Estabilidade', 'Atributos', 'Jogo', 'Outros'] as const;
export type Categoria = (typeof CATEGORIAS)[number];

const POR_PREFIXO: Readonly<Record<string, Categoria>> = {
  'arcade.choque.': 'Choque', 'arcade.giro.': 'Giro', 'arcade.vida.': 'Vida e dano', 'arcade.dano.': 'Vida e dano', 'arcade.atracao.': 'Atração',
  'arcade.estabilidade.': 'Estabilidade', 'arcade.ponta.': 'Estabilidade', 'arcade.atributos.': 'Atributos', 'arcade.jogo.': 'Jogo', 'fisica.': 'Jogo',
};

// nomes de reserva do Avançado para chaves sem texto em textos.ts (nenhuma chave de Atributos aqui: o grupo é o que o catálogo trouxer)
const NOMES_RESERVA: Readonly<Record<string, string>> = {
  'arcade.vida.hp': 'Vida (HP) da batalha', 'arcade.dano.escalaDano': 'Dano: escala por batida', 'arcade.dano.tetoDano': 'Dano: teto por batida', 'arcade.dano.rampa': 'Dano: rampa do 1º choque',
};

/** O nome da linha do Avançado: o de textos.ts; sem ele, o de reserva; sem ele, o último segmento da chave em palavras ("escalaDano" → "Escala dano"). */
export function nomeLegivel(s: Slider): string {
  if (s.nome !== s.chave) return s.nome;
  const reserva = NOMES_RESERVA[s.chave];
  if (reserva) return reserva;
  const palavras = (s.chave.split('.').pop() ?? s.chave).replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase();
  return palavras.charAt(0).toUpperCase() + palavras.slice(1);
}

export function categoriaDe(chave: string): Categoria {
  const prefixo = Object.keys(POR_PREFIXO).find((p) => chave.startsWith(p));
  return prefixo ? POR_PREFIXO[prefixo]! : 'Outros';
}

/** Os sliders agrupados na ordem de CATEGORIAS (só as que têm slider); dentro, na ordem em que vieram. */
export function agruparPorCategoria(sliders: readonly Slider[]): { categoria: Categoria; sliders: Slider[] }[] {
  return CATEGORIAS.map((categoria) => ({ categoria, sliders: sliders.filter((s) => categoriaDe(s.chave) === categoria) })).filter((g) => g.sliders.length > 0);
}
