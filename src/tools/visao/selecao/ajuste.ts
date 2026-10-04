// claude---(painel-j)
// O ajuste do dono sobre ATK/DEF/STA de cada bey (botões − / + / padrão da seleção). Um dono só: a seleção muda por aqui e
// todo lançamento (tecla R, K, E, 1–9, janela J, LANÇAR) lê `atual()` para a rodada. Fica lembrado por bey no localStorage
// (mesma guarda do preset: try/catch, nada lança). O valor guardado é sempre `{ valor }` arredondado em 0,01 e preso em
// [limiteMin, limiteMax] de data/arcade.ts: o validarAjuste rejeita o objeto inteiro se um `valor` sair da faixa.
import type { Dados } from '../../../content/carregar.ts';
import { compilarParamsAtributos } from '../../../content/atributos-arcade.ts';
import { atributosEfetivos } from '../../../content/atributos-rodada.ts';
import { exportarAjuste, importarAjuste } from '../../../content/ajuste-atributos.ts';
import type { AjusteAtributos, AjusteBey } from '../../../content/ajuste-atributos.ts';
import { guardaDoNavegador } from '../preset-guardado.ts';
import type { Guarda } from '../preset-guardado.ts';

export const CHAVE_AJUSTE = 'beyblade.ajuste-atributos';
export const PASSO = 0.05;
export type Atributo = 'atk' | 'def' | 'sta';
export type AcaoAtributo = 'menos' | 'mais' | 'padrao';

export class AjusteDoDono {
  private ajuste: Record<string, AjusteBey> = {};
  private readonly dados: Dados;
  private readonly guarda: Guarda | null;

  constructor(dados: Dados, guarda: Guarda | null = guardaDoNavegador()) {
    this.dados = dados;
    this.guarda = guarda;
    const k = compilarParamsAtributos(dados);
    try {
      const texto = guarda?.getItem(CHAVE_AJUSTE);
      const r = texto && k ? importarAjuste(texto, k, new Set(dados.beys.keys())) : null;
      if (r?.ajuste) this.ajuste = { ...r.ajuste };
    } catch { /* guarda bloqueada: começa sem ajuste */ }
  }

  /** O ajuste em vigor (o que vai para a rodada); undefined sem nenhum, para o caminho de sempre. */
  atual(): AjusteAtributos | undefined { return Object.keys(this.ajuste).length > 0 ? this.ajuste : undefined; }

  /** − / + (±0,05 a partir do valor efetivo, no modo `modo`) ou padrão (volta ao das peças). Devolve se algo mudou. */
  mudar(id: string, modo: string | undefined, chave: Atributo, acao: AcaoAtributo): boolean {
    const k = compilarParamsAtributos(this.dados);
    if (!k) return false;
    const efetivo = atributosEfetivos(this.dados, id, modo, this.ajuste)[chave], medido = atributosEfetivos(this.dados, id, modo)[chave];
    const alvo = acao === 'padrao' ? medido : Math.round((efetivo + (acao === 'mais' ? PASSO : -PASSO)) * 100) / 100;
    const novo = Math.min(k.limiteMax, Math.max(k.limiteMin, alvo));
    const bey = { ...this.ajuste[id] };
    if (acao === 'padrao' || Math.abs(novo - medido) < 1e-9) delete bey[chave];
    else if (novo === efetivo) return false;
    else bey[chave] = { valor: novo };
    if (Object.keys(bey).length === 0) delete this.ajuste[id]; else this.ajuste[id] = bey;
    try { this.guarda?.setItem(CHAVE_AJUSTE, exportarAjuste(this.ajuste)); } catch { /* sem onde guardar: vale só nesta aba */ }
    return true;
  }
}
