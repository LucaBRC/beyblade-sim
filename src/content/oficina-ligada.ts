// claude---(oficina-tela)
// O toggle da Oficina de combos (`arcade.oficina.ligado`, data/arcade.ts): 0/1, ligado a partir de 0,5 (como os outros toggles).
// Só a tela lê; sem o grupo em data/, desligado.
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';

export const CHAVE_OFICINA = 'arcade.oficina.ligado';

export function oficinaLigada(dados: Pick<Dados, 'arcade' | 'tuning'>): boolean {
  const g = dados.arcade?.oficina?.ligado;
  return g ? resolver(g, CHAVE_OFICINA, dados.tuning) >= 0.5 : false;
}
