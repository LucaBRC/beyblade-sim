// claude---(painel-b)
// O Avançado (recolhido por padrão): os ajustes extras que não estão no Ajuste fino nem no Em teste, em grupos com nome em português
// (categorias.ts). Cada linha mostra o nome, o valor, a faixa, a marca do padrão do preset e uma ou duas frases (textos.ts); o hover
// traz o texto inteiro e a chave técnica. claude---(painel-j-limpeza) a linha é a de linha-slider.ts, a mesma dos números do Em teste.
import { agruparPorCategoria } from './categorias.ts';
import { el } from './dom.ts';
import type { EstadoJanela } from './estado-janela.ts';
import { LinhaSlider } from './linha-slider.ts';
import type { Mensagem } from './protocolo.ts';

export class Avancado {
  private readonly linhas: LinhaSlider[] = [];

  constructor(raiz: HTMLElement, e: EstadoJanela, enviar: (m: Mensagem[]) => void) {
    const grupos = agruparPorCategoria(e.sliders);
    (raiz.querySelector('summary .quantos') as HTMLElement).textContent = `${grupos.reduce((n, g) => n + g.sliders.length, 0)} itens`;
    const corpo = el('div', 'av-corpo');
    for (const g of grupos) {
      const secao = el('section', 'av-grupo');
      secao.append(el('h4', '', g.categoria));
      for (const s of g.sliders) {
        const linha = new LinhaSlider(s, e, enviar, s.nome, s.curta, s.descricao);
        this.linhas.push(linha);
        secao.append(linha.raiz);
      }
      corpo.append(secao);
    }
    raiz.append(corpo);
  }

  atualizar(e: EstadoJanela): void { for (const l of this.linhas) l.atualizar(e); }
}
