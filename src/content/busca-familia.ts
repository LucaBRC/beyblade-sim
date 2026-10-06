// claude---(busca-familia)
// O peso da atração (data/arcade.ts, `atracao.familia`) de cada bey, pela forma da ponta: quem procura a briga. Com o ímã igual
// nos dois (o de hoje), todos os pares de tipo duram ~10 s na tela (medida: docs/agentes/diagnostico-batalhas.md); com a busca
// pela ponta, o ataque vai atrás e o stamina segura o lugar, como no real (RF, R2F, LF correm; S, ES, WD, B ficam).
// As famílias são as da calibração (src/tools/calibrar/alvos-pontas.ts: flat de borracha, flat de plástico, bola, stamina), aqui
// pela forma do modelo da ponta, a fonte que o content tem (o content não importa tools).
import type { FormaPonta } from '../sim/bey-spec.ts';
import type { Dados } from './carregar.ts';
import { compilarBey } from './compilar-bey.ts';

/** peso da busca por forma (design): 1 = a atração inteira (a de hoje), 0 = não procura */
export const PESO_BUSCA: Readonly<Record<FormaPonta, number>> = { borracha: 1, flat: 1, bola: 0.25, afiada: 0.25 };

/** Os pesos dos beys da rodada (no índice do corpo), no modo de cada um. */
export const pesosDeBusca = (dados: Dados, beys: readonly string[], modos: readonly (string | undefined)[] = []): number[] =>
  beys.map((id, i) => PESO_BUSCA[compilarBey(id, dados, modos[i]).ponta.forma]);
