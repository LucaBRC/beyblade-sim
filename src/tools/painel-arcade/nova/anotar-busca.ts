// claude---(janela-j)
// Marca para a busca única (busca-ui.ts) as linhas que as classes da J de hoje desenham (o Em teste e os Extras): o texto em que a busca olha
// (o que está na tela, a chave do hover e os sinônimos de busca.ts) e o texto de cada frase para o destaque. Só as linhas de cima: os números de
// uma novidade (sob o interruptor dela) entram no bloco dela.
import { SINONIMOS } from './busca.ts';

export function anotarBusca(raiz: HTMLElement): void {
  for (const linha of raiz.querySelectorAll<HTMLElement>('.teste-bloco, .av-linha')) {
    if (linha.classList.contains('av-linha') && linha.closest('.teste-bloco')) continue;
    const titulo = linha.dataset.titulo ?? linha.querySelector<HTMLElement>('[data-titulo]')?.dataset.titulo ?? '';
    const sinonimos = Object.entries(SINONIMOS).filter(([k]) => titulo.includes(k)).map(([, v]) => v).join(' ');
    linha.dataset.busca = `${linha.textContent ?? ''} ${titulo} ${sinonimos}`;
    for (const m of linha.querySelectorAll<HTMLElement>('.muda')) m.dataset.destaque = m.textContent ?? '';
  }
}
