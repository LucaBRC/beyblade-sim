// claude---(a1-colunas)
// O que a tela da Oficina recebe de fora (saiu de tela-oficina.ts pelo limite de 200 linhas).
import type { Dados } from '../../../content/carregar.ts';
import type { PecasDoCombo } from '../../../content/oficina-encaixe.ts';
import type { ComboSalvo, Resposta } from '../../oficina/cliente-combos.ts';

export interface LigacaoOficina {
  readonly dados: Dados;
  combos(): readonly ComboSalvo[];
  salvar(nome: string, pecas: PecasDoCombo): Promise<Resposta>;
  renomear(id: string, nome: string): Promise<Resposta>;
  apagar(id: string): Promise<Resposta>;
  /** leva a bancada para a seleção, já escolhida no lado do jogador */
  batalhar(pecas: PecasDoCombo): void;
  fechar(): void;
}
