// claude---(leva-efeitos-sons)
// Os toggles do jogo do 3DS (`arcade.ds3.efeitos` e `arcade.ds3.sons`, data/arcade.ts): 0/1, ligados a partir de 0,5 (como os outros).
// Só a tela e o som leem; sem o grupo em data/, desligados. As chaves moram aqui para o catálogo as marcar como usadas.
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';

export const CHAVE_EFEITOS_DS3 = 'arcade.ds3.efeitos';
export const CHAVE_SONS_DS3 = 'arcade.ds3.sons';

type DadosDs3 = Pick<Dados, 'arcade' | 'tuning'>;

export function efeitosDs3Ligados(dados: DadosDs3): boolean {
  const g = dados.arcade?.ds3?.efeitos;
  return g ? resolver(g, CHAVE_EFEITOS_DS3, dados.tuning) >= 0.5 : false;
}

export function sonsDs3Ligados(dados: DadosDs3): boolean {
  const g = dados.arcade?.ds3?.sons;
  return g ? resolver(g, CHAVE_SONS_DS3, dados.tuning) >= 0.5 : false;
}

/** Resolve as duas chaves (o catálogo as marca como usadas); devolve se algo do 3DS está ligado. */
export function ds3Ligado(dados: DadosDs3): boolean { const e = efeitosDs3Ligados(dados), s = sonsDs3Ligados(dados); return e || s; }
