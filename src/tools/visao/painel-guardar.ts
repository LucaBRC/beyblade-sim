// claude---(ux-efeitos)
// O caminho comum de quem escolhe pela tela (a tecla C da seleção, a O e a V da batalha): muda a chave no painel e, se pedido, salva só ela pelo mesmo Salvar
// da J (POST /__painel/salvar no dev, ajustes salvos no app). Devolve o valor que ficou no painel, que pode ser o de antes se a chave não mudou.
import type { Painel } from './painel.ts';

export function guardarNoPainel(painel: Pick<Painel, 'mudar' | 'valorDe' | 'salvar'>, chave: string, valor: number, salvar: boolean): number {
  painel.mudar(chave, valor);
  if (salvar) void painel.salvar((k) => k === chave);
  return painel.valorDe(chave) ?? valor;
}
