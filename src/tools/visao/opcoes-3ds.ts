// claude---(leva-efeitos-sons)
// As duas opções do jogo do 3DS (regra do dono: função nova atrás de opção, DESLIGADA até ele testar e aprovar):
//   efeitos (`arcade.ds3.efeitos`, janela J > Em teste · `?efeitos3ds=1`): os 13 efeitos do 3DS por cima do look de impacto;
//   sons (`arcade.ds3.sons`, janela J > Em teste · `?sons3ds=1`): o conjunto de sons do 3DS no lugar dos 23 do Gemini.
// Módulo com estado (como a escolha de look): o main lê o painel a cada rodada e as camadas leem daqui. Sem nada ligado, nada muda.

export const CHAVE_EFEITOS_3DS = 'arcade.ds3.efeitos';
export const CHAVE_SONS_3DS = 'arcade.ds3.sons';

export interface Opcoes3ds { efeitos: boolean; sons: boolean }

/** o estado vivo (começa desligado) */
export const opcoes3ds: Opcoes3ds = { efeitos: false, sons: false };

/** Liga pelo valor do painel (>= 0,5, como os outros interruptores) ou pela URL (`?efeitos3ds=1`, `?sons3ds=1`). */
export function lerOpcoes3ds(valorDe: (chave: string) => number | undefined, busca: URLSearchParams, alvo: Opcoes3ds = opcoes3ds): void {
  alvo.efeitos = (valorDe(CHAVE_EFEITOS_3DS) ?? 0) >= 0.5 || busca.get('efeitos3ds') === '1';
  alvo.sons = (valorDe(CHAVE_SONS_3DS) ?? 0) >= 0.5 || busca.get('sons3ds') === '1';
}
