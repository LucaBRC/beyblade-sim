// claude---(a2-ganchos)
// Os ganchos que o sim declara e quem monta a partida preenche (a regra de jogo mora fora do sim: src/regras/). O sim chama cada
// um no ponto fixo do passo (ordem em mundo.ts, passo) e não sabe o que ele faz. Sem ganchos, a física pura: nada é chamado, nenhuma
// conta, nada no hash. Cada gancho é opcional. Quem registra (src/regras/mundo.ts) devolve UM objeto com a ordem dele dentro de cada
// gancho; o sim não itera lista nenhuma (determinismo: a ordem é a do código de quem registra).
// Ordem do passo: comandos do tick → gravidade → antesDoSolver → coleta (ponta, parBeys) → solver (ganchoDoSolver) →
// fatos de choque → depoisDoSolver → corpos (arrasto, posição, fim) → depoisDosCorpos → correção de posição.
import type { Comando } from './comandos.ts';
import type { ContatoImpulso, GanchosLaco } from './impulsos.ts';
import type { ParDoPasso } from './contatos-passo.ts';

/** O que o gancho do solver devolve: se o sim guarda o impulso pedido sem o teto de cada ponto (`livres`, vira `impulsoLivre` no fato
 * `choque`) e o gancho que roda com todos os contatos resolvidos, antes de integrar. */
export interface GanchoDoSolver {
  readonly livres: boolean;
  readonly depois?: GanchosLaco['depois'];
}

/** O que o sim entrega depois do solver: os pares em contato antes e agora (já com `m.emContato = agora`), os pares do passo e o impulso de cada ponto. */
export interface FimDoSolver {
  readonly antes: ReadonlySet<number>;
  readonly agora: ReadonlySet<number>;
  readonly pares: readonly ParDoPasso[];
  readonly impulsos: readonly number[];
}

export interface Ganchos {
  /** `enfileirar`: recusa o comando malformado (lança). Sem este gancho, o sim recusa o comando `golpe`. */
  readonly validarComando?: (c: Comando) => void;
  /** Começo do tick, no lugar do comando que o sim não conhece (`golpe`), na ordem da fila. */
  readonly aplicarComando?: (c: Comando) => void;
  /** Depois da gravidade, antes de coletar os contatos (forças de jogo, regras de posição, retratos do v e do L). */
  readonly antesDoSolver?: () => void;
  /** Contato da ponta de `corpo`, depois do par da mesa: devolve o contato (o mesmo objeto, ou outro com campos a mais). */
  readonly ponta?: (k: ContatoImpulso, corpo: number) => ContatoImpulso;
  /** Pontos de bey × bey de (i, j) em `contatos[inicio..]`, `n` = número de corpos: pode trocar os objetos de lugar (teto do par). */
  readonly parBeys?: (contatos: ContatoImpulso[], inicio: number, i: number, j: number, n: number) => void;
  /** Depois da coleta, antes do solver: criado a cada tick (pode guardar o retrato do estado de antes do solver). */
  readonly ganchoDoSolver?: () => GanchoDoSolver;
  /** Depois do solver e dos fatos de choque, antes de integrar. */
  readonly depoisDoSolver?: (f: FimDoSolver) => void;
  /** Depois de integrar todos os corpos, antes da correção de posição. */
  readonly depoisDosCorpos?: () => void;
  /** Números do estado das regras no hash, depois do passo `dt` e antes do pós-rodada. Vazio = nada. */
  readonly numerosDoEstado?: () => number[];
  /** Números das regras do cenário (a arena) no hash, depois do pós-rodada. Vazio = nada. */
  readonly numerosDoCenario?: () => number[];
}

/** Sem regras de jogo. */
export const SEM_GANCHOS: Ganchos = {};
