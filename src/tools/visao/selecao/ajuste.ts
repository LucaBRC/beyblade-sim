// claude---(painel-j)
// O ajuste do dono sobre ATK/DEF/STA de cada bey (botões − / + / padrão da seleção). Um dono só: a seleção muda por aqui e
// todo lançamento (tecla R, K, E, janela J, LANÇAR; claude---(selecao-teclas)) lê `atual()` para a rodada. Fica lembrado por bey no localStorage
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
export const CHAVE_AJUSTE_V3 = 'beyblade.ajuste-atributos-v3'; // claude---(atributos-v3) não reinterpreta multiplicadores antigos como notas
export const PASSO = 0.05;
export const PASSO_NOTA = 0.25; // claude---(j-ajustes) na nota 0–10 o − / + anda 0,25 (a mesma fração da faixa que 0,05 tinha na de 0–2)
export const passoDe = (k: { readonly modelo: boolean }): number => (k.modelo ? PASSO_NOTA : PASSO); // claude---(j-ajustes)
export type Atributo = 'atk' | 'def' | 'sta';
export type AcaoAtributo = 'menos' | 'mais' | 'padrao';

export class AjusteDoDono {
  private ajuste: Record<string, AjusteBey> = {};
  private readonly fonte: Dados | (() => Dados); // claude---(atributos-v3) tuning aplicado pela janela J
  private chave = ''; // claude---(atributos-v3)
  private readonly porEscala = new Map<string, Record<string, AjusteBey>>(); // claude---(atributos-v3) alternar também funciona com Storage bloqueado
  private get dados(): Dados { return typeof this.fonte === 'function' ? this.fonte() : this.fonte; } // claude---(atributos-v3)
  private readonly guarda: Guarda | null;

  constructor(dados: Dados | (() => Dados), guarda: Guarda | null = guardaDoNavegador()) { // claude---(atributos-v3)
    this.fonte = dados; // claude---(atributos-v3)
    this.guarda = guarda;
    this.sincronizar(); // claude---(atributos-v3)
  }

  private sincronizar(): void { // claude---(atributos-v3) cada escala tem sua guarda; alternar restaura o ajuste anterior
    const dados = this.dados, k = compilarParamsAtributos(dados);
    const chave = k?.modelo ? CHAVE_AJUSTE_V3 : CHAVE_AJUSTE;
    if (this.chave === chave) return;
    this.porEscala.set(this.chave, this.ajuste); // claude---(atributos-v3)
    this.chave = chave; this.ajuste = this.porEscala.get(chave) ?? {}; // claude---(atributos-v3)
    if (this.porEscala.has(chave)) return; // claude---(atributos-v3)
    try {
      const texto = this.guarda?.getItem(chave); // claude---(atributos-v3)
      const r = texto && k ? importarAjuste(texto, k, new Set(dados.beys.keys())) : null;
      if (r?.ajuste) this.ajuste = { ...r.ajuste };
    } catch { /* guarda bloqueada: começa sem ajuste */ }
  }

  /** O ajuste em vigor (o que vai para a rodada); undefined sem nenhum, para o caminho de sempre. */
  atual(): AjusteAtributos | undefined { this.sincronizar(); return Object.keys(this.ajuste).length > 0 ? this.ajuste : undefined; } // claude---(atributos-v3)

  /**
   * − / + (±passoDe: 0,05 na escala de 0–2, 0,25 na nota 0–10, a partir do valor efetivo, no modo `modo`) ou padrão (volta ao das peças). Devolve se algo
   * mudou.
   */
  mudar(id: string, modo: string | undefined, chave: Atributo, acao: AcaoAtributo): boolean {
    this.sincronizar(); // claude---(atributos-v3)
    const k = compilarParamsAtributos(this.dados);
    if (!k) return false;
    const efetivo = atributosEfetivos(this.dados, id, modo, this.ajuste)[chave], medido = atributosEfetivos(this.dados, id, modo)[chave];
    const alvo = acao === 'padrao' ? medido : Math.round((efetivo + (acao === 'mais' ? passoDe(k) : -passoDe(k))) * 100) / 100;
    const novo = Math.min(k.limiteMax, Math.max(k.limiteMin, alvo));
    const bey = { ...this.ajuste[id] };
    if (acao === 'padrao' || Math.abs(novo - medido) < 1e-9) delete bey[chave];
    else if (novo === efetivo) return false;
    else bey[chave] = { valor: novo };
    if (Object.keys(bey).length === 0) delete this.ajuste[id]; else this.ajuste[id] = bey;
    try { this.guarda?.setItem(this.chave, exportarAjuste(this.ajuste)); } catch { /* claude---(atributos-v3) sem onde guardar: vale só nesta aba */ }
    return true;
  }
}
