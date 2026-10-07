// claude---(selecao-c)
// Os grupos da grade do layout C: as variações da mesma besta (linhagem.ts) num cartão só, automático para qualquer bey que entrar. Puro: só ids.
import { linhagemDoBey, nomeDaLinhagem, REPRESENTANTES } from '../../../../content/linhagem.ts';
import { semAcento } from './filtros-c.ts';

export interface Grupo {
  readonly chave: string;
  /** "Pegasus", "L-Drago", "Striker/Unicorno" */
  readonly nome: string;
  /** o representante primeiro, depois a ordem alfabética do id */
  readonly ids: readonly string[];
}

export interface DadosDoBey { readonly face: string | undefined; readonly nome: string }

const ehVersao = (id: string): boolean => /-v\d+$/.test(id);

/**
 * O representante do grupo (a cara do cartão): o da tabela REPRESENTANTES se estiver no grupo; senão o de fábrica (não `combo-*`), sem `-vN` no id,
 * com a face igual à chave, e por fim o primeiro na ordem alfabética do id.
 */
export function representanteDe(chave: string, ids: readonly string[], faceDe: (id: string) => string | undefined): string {
  const tabela = REPRESENTANTES[chave];
  if (tabela !== undefined && ids.includes(tabela)) return tabela;
  const nota = (id: string): number => (id.startsWith('combo-') ? 4 : 0) + (ehVersao(id) ? 2 : 0) + (faceDe(id) === chave ? 0 : 1);
  return [...ids].sort((a, b) => nota(a) - nota(b) || (a < b ? -1 : a > b ? 1 : 0))[0]!;
}

/** Todo id cai em exatamente um grupo; os grupos saem em ordem alfabética do nome da besta (sem acento). */
export function agruparPorLinhagem(ids: readonly string[], dado: (id: string) => DadosDoBey): Grupo[] {
  const por = new Map<string, string[]>();
  for (const id of ids) {
    const d = dado(id), chave = linhagemDoBey(d.face, d.nome);
    por.set(chave, [...(por.get(chave) ?? []), id]);
  }
  const grupos = [...por].map(([chave, membros]): Grupo => {
    const rep = representanteDe(chave, membros, (id) => dado(id).face);
    return { chave, nome: nomeDaLinhagem(chave), ids: [rep, ...membros.filter((id) => id !== rep).sort()] };
  });
  return grupos.sort((a, b) => (semAcento(a.nome) < semAcento(b.nome) ? -1 : semAcento(a.nome) > semAcento(b.nome) ? 1 : 0));
}

/** claude---(variacoes-grade) "Soltas": cada bey no seu cartão (grupo de um só), na ordem da grade agrupada (besta, representante primeiro, depois o id). */
export const soltas = (grupos: readonly Grupo[]): Grupo[] => (
  grupos.flatMap((g) => g.ids.map((id): Grupo => ({ chave: `${g.chave}:${id}`, nome: g.nome, ids: [id] })))
);

/**
 * Quem aparece no cartão: o bey escolhido (1P ou 2P) se está no grupo e passa nos filtros; senão o representante, se passa; senão o primeiro que passa.
 * `passam` são os membros que passam nos filtros e na busca; vazio = o grupo está escondido (devolve undefined).
 */
export function rostoDoGrupo(g: Grupo, passam: ReadonlySet<string>, escolhidos: readonly string[]): string | undefined {
  return escolhidos.find((id) => passam.has(id) && g.ids.includes(id)) ?? g.ids.find((id) => passam.has(id));
}
