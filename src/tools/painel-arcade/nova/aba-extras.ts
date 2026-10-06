// claude---(janela-j)
// A aba "Extras": os ajustes além do Ajuste fino e do Em teste, em grupos (a lista da J de hoje, `GRUPOS_AVANCADO`). O coice base do choque
// (pedido do dono para o ring-out) mora no Em teste, com o rearme e a velocidade mínima ao lado, e não repete aqui. Cada linha é a
// `LinhaSlider` da J de hoje (slider além da faixa medida, campo numérico livre, marca do padrão, ↺).
import { GRUPOS_AVANCADO } from '../categorias.ts';
import { el } from '../dom.ts';
import type { EstadoJanela } from '../estado-janela.ts';
import { LinhaSlider } from '../linha-slider.ts';
import type { Mensagem } from '../protocolo.ts';
import { curtaDe, textoDe } from '../textos.ts';

/** Quantos ajustes a aba mostra (o número no sub-título dela): as chaves da lista que o catálogo tem. */
export const quantosExtras = (e: Pick<EstadoJanela, 'sliders'>): number => (
  GRUPOS_AVANCADO.flatMap((g) => g.chaves).filter((k) => e.sliders.some((s) => s.chave === k)).length
);

export class AbaExtras {
  private readonly linhas: LinhaSlider[] = [];

  constructor(raiz: HTMLElement, e: EstadoJanela, enviar: (m: Mensagem[]) => void) {
    for (const g of GRUPOS_AVANCADO) {
      const sliders = g.chaves.flatMap((k) => e.sliders.filter((s) => s.chave === k));
      if (sliders.length === 0) continue;
      const secao = el('section', 'av-grupo');
      secao.dataset.grupo = g.titulo;
      secao.append(el('h4', '', g.titulo));
      for (const s of sliders) {
        const l = new LinhaSlider(s, e, enviar, textoDe(s.chave).nome, curtaDe(s.chave), textoDe(s.chave).descricao);
        this.linhas.push(l);
        secao.append(l.raiz);
      }
      raiz.append(secao);
    }
  }

  atualizar(e: EstadoJanela): void { for (const l of this.linhas) l.atualizar(e); }
}
