// claude---(sfx-bonitos)
// O banco de sons escolhido (`arcade.som.banco`, janela J > Som · `?bancosom=1`): 0 = os sons de hoje (padrão), 1 = o banco CC0 da Kenney.
// Módulo com estado, como as opções do 3DS (opcoes-3ds.ts): o main lê o painel a cada rodada e o `Sfx` lê daqui. Sem nada ligado, nada muda.
import { CHAVE_BANCO_SOM } from '../../../content/banco-som.ts';

export interface BancoSom { cc0: boolean }

/** o estado vivo (começa nos sons de hoje) */
export const bancoSom: BancoSom = { cc0: false };

/** Liga o banco CC0 pelo valor do painel (>= 0,5, como os outros interruptores) ou pela URL (`?bancosom=1`). */
export function lerBancoSom(valorDe: (chave: string) => number | undefined, busca: URLSearchParams, alvo: BancoSom = bancoSom): void {
  alvo.cc0 = (valorDe(CHAVE_BANCO_SOM) ?? 0) >= 0.5 || busca.get('bancosom') === '1';
}
