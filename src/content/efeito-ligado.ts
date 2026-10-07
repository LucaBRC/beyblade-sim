// claude---(ux-efeitos)
// As duas chaves de tela do efeito da batalha e da câmera orbital (`arcade.visual.efeito` e `arcade.visual.cameraOrbital`, data/arcade.ts). Só a tela lê:
// sem o grupo em data/, o efeito é o padrão (0) e a câmera fica ligada, como hoje.
// Efeito: 0 = o padrão do jogo (impacto arena, achado pela sigla em src/tools/visao/vfx/efeitos-lista.ts); n ≥ 1 = o n-ésimo da lista da tecla V.
// Câmera: 0/1, ligada a partir de 0,5.
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';

export const CHAVE_EFEITO = 'arcade.visual.efeito';
export const CHAVE_CAMERA_ORBITAL = 'arcade.visual.cameraOrbital';

/** O número guardado do efeito (0 = o padrão), arredondado para o inteiro mais perto. */
export function efeitoEscolhido(dados: Pick<Dados, 'arcade' | 'tuning'>): number {
  const g = dados.arcade?.visual?.efeito;
  return g ? Math.round(resolver(g, CHAVE_EFEITO, dados.tuning)) : 0;
}

/** A câmera orbital (a câmera viva da tecla O): ligada por padrão, como hoje. */
export function cameraOrbitalLigada(dados: Pick<Dados, 'arcade' | 'tuning'>): boolean {
  const g = dados.arcade?.visual?.cameraOrbital;
  return g ? resolver(g, CHAVE_CAMERA_ORBITAL, dados.tuning) >= 0.5 : true;
}
