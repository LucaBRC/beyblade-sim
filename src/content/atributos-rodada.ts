// claude---(arcade-regras)
// O arcade de UMA rodada: as regras da batalha (compilarArcade) com os atributos efetivos de cada lado (medidos das peças
// no modo escolhido + o ajuste do dono). É o que vai para o mundo (OpcoesMundo.arcade) e para o replay (Replay.arcade).
import type { Dados } from './carregar.ts';
import { compilarBey } from './compilar-bey.ts';
import type { ArcadeDaBatalha } from './compilar-arcade.ts';
import { atributosDoBey, compilarParamsAtributos } from './atributos-arcade.ts';
import { mesclarAjuste, type AjusteAtributos } from './ajuste-atributos.ts';
import type { AtributosArcade } from '../regras/arcade.ts';
import { atributosDoModelo } from './atributos-status.ts'; // claude---(arcade-status)
import { pesosDeBusca } from './busca-familia.ts'; // claude---(busca-familia)

/** Atributos efetivos de um bey (no modo dado). Sem o grupo `atributos` em data/arcade.ts: todos 1. */
export function atributosEfetivos(dados: Dados, id: string, modo?: string, ajuste?: AjusteAtributos): AtributosArcade {
  const k = compilarParamsAtributos(dados), bey = dados.beys.get(id);
  if (!k || !bey) return { atk: 1, def: 1, sta: 1 };
  return mesclarAjuste(atributosDoBey(compilarBey(id, dados, modo), bey.tipo, k), ajuste?.[id], k);
}

/** A base da batalha com `regras.corpos` = os atributos efetivos de cada bey (no índice do corpo). */
export function arcadeDaRodada(
  dados: Dados, base: ArcadeDaBatalha, beys: readonly string[], modos: readonly (string | undefined)[] = [], ajuste?: AjusteAtributos,
): ArcadeDaBatalha {
  // claude---(atributos-v3) o v3 precisa de pas e da conversão nota → mult claude---(opcoes-j) o statusModelo saiu: só o v3
  const k = base.regras.atributosV3 ? compilarParamsAtributos(dados) : null;
  const busca = base.buscaFamilia ? { buscaPorCorpo: pesosDeBusca(dados, beys, modos) } : {}; // claude---(busca-familia) só com o toggle
  return {
    ...base,
    regras: {
      ...base.regras,
      // claude---(atributos-v4) T5: com o v4, o notaKSta próprio da STA
      corpos: beys.map((id, i) => (
        k ? atributosDoModelo(dados, id, k, modos[i], ajuste, base.regras.v4?.notaKSta) : atributosEfetivos(dados, id, modos[i], ajuste)
      )), ...busca
    }
  };
}
