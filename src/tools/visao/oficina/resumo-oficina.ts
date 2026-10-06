// claude---(oficina-tela)
// O rodapé da Oficina como dado (sem DOM): massa, altura, ATK/DEF/STA e o selo do encaixe, todos do `montarCombo` (a compilação
// do jogo). A barra usa a escala piso–teto de data/arcade.ts, como a seleção (selecao/atributos.ts).
import type { Dados } from '../../../content/carregar.ts';
import { compilarParamsAtributos } from '../../../content/atributos-arcade.ts';
import { montarCombo } from '../../../content/oficina-combo.ts';
import type { ResultadoCombo } from '../../../content/oficina-combo.ts';
import type { PecasDoCombo } from '../../../content/oficina-encaixe.ts';

export interface BarraOficina { readonly chave: 'atk' | 'def' | 'sta'; readonly rotulo: string; readonly texto: string; readonly fracao: number }
export interface ResumoOficina {
  /** g e mm; null se o combo não monta */
  readonly massaG: number | null;
  readonly alturaMm: number | null;
  readonly barras: readonly BarraOficina[];
  /** ok = "Encaixe ok"; aviso = monta, mas a montagem não foi medida; erro = não monta */
  readonly selo: { readonly tipo: 'ok' | 'aviso' | 'erro'; readonly texto: string; readonly detalhe: string };
  readonly combo: ResultadoCombo;
}

const num = (x: number, casas = 1): string => x.toFixed(casas).replace('.', ',');

export function resumoDaBancada(dados: Dados, pecas: PecasDoCombo): ResumoOficina {
  const combo = montarCombo(dados, pecas, { id: 'combo-bancada', nome: 'Bancada' });
  if (!combo.ok) return { massaG: null, alturaMm: null, barras: [], combo, selo: { tipo: 'erro', texto: 'Não encaixa', detalhe: combo.erros.join('\n') } };
  const k = compilarParamsAtributos(dados);
  const barras = (['atk', 'def', 'sta'] as const).map((chave) => {
    const v = combo.atributos[chave];
    return { chave, rotulo: chave.toUpperCase(), texto: num(v, 2), fracao: k ? Math.min(1, Math.max(0, (v - k.piso) / (k.teto - k.piso))) : 0 };
  });
  const aviso = combo.avisos.some((a) => !a.startsWith('alturaDaRoda estimada')); // a altura estimada é nota, não aviso (todo combo novo tem)
  return {
    massaG: combo.resumo.massa * 1000, alturaMm: combo.resumo.alturaTotal * 1000, barras, combo,
    selo: aviso ? {
      tipo: 'aviso', texto: 'Encaixe ok (com aviso)', detalhe: combo.avisos.join('\n')
    } : { tipo: 'ok', texto: 'Encaixe ok', detalhe: 'monta como um bey de fábrica' },
  };
}

export const textoMassa = (r: ResumoOficina): string => (r.massaG === null ? '—' : `${num(r.massaG)} g`);
export const textoAltura = (r: ResumoOficina): string => (r.alturaMm === null ? '—' : `${num(r.alturaMm)} mm`);
