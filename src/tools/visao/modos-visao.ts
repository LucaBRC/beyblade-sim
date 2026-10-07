// claude---(sistema-4d)
// O modo escolhido de cada lado na batalha (4D: frame e ponta; dual-spin: o lado). K cicla o do vermelho e Shift+K
// o do azul, antes do lançamento (relança com a mesma semente). Trocar de bey volta ao modo padrão dele.
// As contas são as funções puras de content/modos-bey.ts (as mesmas que a janela arcade usa).
import type { Dados } from '../../content/carregar.ts';
import { descricaoDoModo, nomeDoModo, proximoModo } from '../../content/modos-bey.ts';
import type { TextoAviso } from './aviso-canto.ts'; // claude---(modos-ui)

/** claude---(modos-ui) O aviso do canto para o modo `modo` do `lado` (0 vermelho, 1 azul): o lado e o nome no título, a descrição na linha ('' sem texto). */
export function textoDoModo(lado: 0 | 1, dados: Pick<Dados, 'beys'>, id: string, modo?: string): TextoAviso {
  return { titulo: `${lado === 0 ? 'Vermelho' : 'Azul'}: modo ${nomeDoModo(dados, id, modo)}`, linha: descricaoDoModo(dados, id, modo) };
}

export class ModosDaBatalha {
  private readonly ids: [string | undefined, string | undefined] = [undefined, undefined];
  private readonly modos: [string | undefined, string | undefined] = [undefined, undefined];

  /** O modo de cada lado para o bey `ids[lado]`; trocar de bey zera o modo daquele lado. */
  para(ids: readonly [string, string]): [string?, string?] {
    for (const lado of [0, 1] as const) {
      if (this.ids[lado] !== ids[lado]) { this.ids[lado] = ids[lado]; this.modos[lado] = undefined; }
    }
    return [this.modos[0], this.modos[1]];
  }

  /** Passa o lado ao modo seguinte; false se o bey não tem modos (nada a relançar). */
  ciclar(lado: 0 | 1, dados: Pick<Dados, 'beys'>, id: string): boolean {
    if (this.ids[lado] !== id) { this.ids[lado] = id; this.modos[lado] = undefined; }
    const prox = proximoModo(dados, id, this.modos[lado]);
    if (prox === undefined) return false;
    this.modos[lado] = prox;
    return true;
  }

  /** claude---(modos-ui) O K da batalha: como `ciclar`, e diz no aviso do canto qual modo entrou. A seleção usa `ciclar` (sem aviso). */
  trocar(lado: 0 | 1, dados: Pick<Dados, 'beys'>, id: string, avisar: (t: TextoAviso) => void): boolean {
    if (!this.ciclar(lado, dados, id)) return false;
    avisar(textoDoModo(lado, dados, id, this.modos[lado]));
    return true;
  }

  /** Os nomes dos modos dos dois lados ('' para o bey sem modos), para o HUD. */
  nomes(dados: Pick<Dados, 'beys'>, ids: readonly [string, string]): [string, string] {
    return [nomeDoModo(dados, ids[0], this.para(ids)[0]), nomeDoModo(dados, ids[1], this.para(ids)[1])];
  }
}
