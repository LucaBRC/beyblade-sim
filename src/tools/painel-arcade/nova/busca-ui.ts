// claude---(janela-j)
// A busca única na tela (busca.ts): esconde o que não casa e põe o destaque `<mark>` no texto achado. Qualquer elemento com `data-busca` (o
// texto em que a busca olha) é filtrado; o texto com `data-destaque` (o original) é redesenhado com o trecho marcado. Só DOM, sem innerHTML.
import { casa, destacar } from './busca.ts';

function marcar(alvo: HTMLElement, busca: string): void {
  const original = alvo.dataset.destaque ?? '';
  alvo.replaceChildren(...destacar(original, busca).map((t) => {
    if (!t.achado) return document.createTextNode(t.texto);
    const m = document.createElement('mark');
    m.textContent = t.texto;
    return m;
  }));
}

/** Filtra tudo o que está sob `raiz` e devolve quantos itens casaram (busca vazia: todos, sem destaque). */
export function aplicarBusca(raiz: ParentNode, busca: string): number {
  let achados = 0;
  for (const x of raiz.querySelectorAll<HTMLElement>('[data-busca]')) {
    const ok = casa(busca, x.dataset.busca ?? '');
    x.hidden = !ok;
    if (ok) achados++;
  }
  for (const x of raiz.querySelectorAll<HTMLElement>('[data-destaque]')) marcar(x, busca);
  // título de seção sem nenhum item visível some junto
  for (const g of raiz.querySelectorAll<HTMLElement>('[data-grupo]')) {
    g.hidden = busca.trim() !== '' && g.querySelectorAll('[data-busca]:not([hidden])').length === 0;
  }
  return achados;
}
